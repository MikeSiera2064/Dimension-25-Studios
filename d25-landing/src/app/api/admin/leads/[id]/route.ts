import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canViewAllLeads, hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { leadPatchSchema } from "@/lib/validation";
import { dispatchLeadNotifications } from "@/lib/notifications";
import { convertLeadToClientIfWon } from "@/lib/client-sync";
import { LeadRecord } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "crm", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data: lead, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  if (!canViewAllLeads(staff.profile.system_role) && lead.assigned_to !== staff.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: activities } = await supabase
    .from("lead_activities")
    .select("*")
    .eq("lead_id", id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ lead, activities: activities ?? [] });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "crm", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = leadPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update" },
      { status: 400 }
    );
  }

  const { activity_note, activity_type, ...leadUpdates } = parsed.data;

  const { data: existing } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const { data: updated, error } = await supabase
    .from("leads")
    .update(leadUpdates)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Failed to update lead" },
      { status: 500 }
    );
  }

  if (activity_note) {
    await supabase.from("lead_activities").insert({
      lead_id: id,
      author_id: staff.userId,
      activity_type: activity_type ?? "note",
      content: activity_note,
    });
  } else if (leadUpdates.status && leadUpdates.status !== existing.status) {
    await supabase.from("lead_activities").insert({
      lead_id: id,
      author_id: staff.userId,
      activity_type: "status_change",
      content: `Status updated from ${existing.status} to ${leadUpdates.status}`,
    });
  }

  // Automatic Won -> Client conversion (preventing duplicate client records)
  let convertedClient = null;
  let clientCreated = false;
  if (leadUpdates.status === "Won") {
    const conv = await convertLeadToClientIfWon(updated as LeadRecord, staff.userId);
    convertedClient = conv.client;
    clientCreated = conv.created;
    if (conv.created && conv.client) {
      await supabase.from("lead_activities").insert({
        lead_id: id,
        author_id: staff.userId,
        activity_type: "status_change",
        content: `Automatically converted to Client ${conv.client.client_code}`,
      });
    }
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "update_lead",
    resourceType: "lead",
    resourceId: id,
    metadata: { ...leadUpdates, clientCreated },
  });

  return NextResponse.json({
    lead: updated,
    convertedClient,
    clientCreated,
  });
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "crm", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data: lead } = await admin.from("leads").select("*").eq("id", id).maybeSingle();
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const result = await dispatchLeadNotifications(lead as LeadRecord);
  await admin
    .from("leads")
    .update({
      notification_status: result.status,
      notification_error: result.error ?? null,
    })
    .eq("id", id);

  await admin.from("lead_activities").insert({
    lead_id: id,
    author_id: staff.userId,
    activity_type: "notification_retry",
    content: `Notification retry result: ${result.status}${result.error ? ` (${result.error})` : ""}`,
  });

  return NextResponse.json({ result });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "crm", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { error } = await supabase.from("leads").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "delete_lead",
    resourceType: "lead",
    resourceId: id,
  });

  return NextResponse.json({ ok: true });
}

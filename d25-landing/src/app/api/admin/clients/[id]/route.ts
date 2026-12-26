import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "clients", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data: client, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !client) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  const [
    { data: communications },
    { data: projects },
    { data: payments },
    { data: tasks },
    { data: originLead },
  ] = await Promise.all([
    supabase
      .from("client_communications")
      .select("*")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("operations_projects")
      .select("*")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("client_payments")
      .select("*")
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("operations_tasks")
      .select("*")
      .eq("client_id", id)
      .order("due_at", { ascending: true }),
    client.lead_id
      ? supabase.from("leads").select("*").eq("id", client.lead_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return NextResponse.json({
    client,
    communications: communications ?? [],
    projects: projects ?? [],
    payments: payments ?? [],
    tasks: tasks ?? [],
    originLead: originLead ?? null,
  });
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
  if (!hasModulePermission(staff.profile, "clients", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const allowedFields: Record<string, unknown> = {};
  const keys = [
    "contact_name",
    "company_name",
    "email",
    "phone",
    "location",
    "industry",
    "services_acquired",
    "relationship_manager",
    "assigned_team",
    "status",
    "swot",
    "sop_checklist",
    "documents",
    "notes",
  ];

  for (const k of keys) {
    if (k in body) allowedFields[k] = body[k];
  }

  const { data: updated, error } = await supabase
    .from("clients")
    .update(allowedFields)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Failed to update client" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "update_client",
    resourceType: "client",
    resourceId: id,
    metadata: { updatedKeys: Object.keys(allowedFields) },
  });

  return NextResponse.json({ client: updated });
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
  if (!hasModulePermission(staff.profile, "clients", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "delete_client",
    resourceType: "client",
    resourceId: id,
  });

  return NextResponse.json({ ok: true });
}

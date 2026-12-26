import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canCreateLeads, canViewAllLeads } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { manualLeadSchema } from "@/lib/validation";

function requireAdminReady(staff: Awaited<ReturnType<typeof getAuthenticatedStaff>>) {
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  return null;
}

export async function GET(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  const authErr = requireAdminReady(staff);
  if (authErr || !staff) return authErr!;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const city = searchParams.get("city");
  const service = searchParams.get("service");
  const assignedTo = searchParams.get("assigned_to");
  const search = searchParams.get("q")?.trim();

  let query = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (!canViewAllLeads(staff.profile.system_role)) {
    query = query.eq("assigned_to", staff.userId);
  }
  if (status && status !== "All") {
    query = query.eq("status", status);
  }
  if (city && city !== "All") {
    query = query.ilike("location", `%${city}%`);
  }
  if (service && service !== "All") {
    query = query.contains("services_interested", [service]);
  }
  if (assignedTo && assignedTo !== "All") {
    query = query.eq("assigned_to", assignedTo);
  }
  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,lead_code.ilike.%${search}%`
    );
  }

  const { data, error } = await query.limit(200);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  const authErr = requireAdminReady(staff);
  if (authErr || !staff) return authErr!;

  if (!canCreateLeads(staff.profile.system_role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const body = await request.json();

  // Support bulk CSV import array under { rows: [...] }
  if (Array.isArray(body?.rows)) {
    const validRows = [];
    for (const row of body.rows.slice(0, 250)) {
      const parsed = manualLeadSchema.safeParse(row);
      if (parsed.success) {
        validRows.push({
          ...parsed.data,
          email: parsed.data.email || null,
          phone: parsed.data.phone || null,
          source_type: "csv_import" as const,
          notification_status: "skipped" as const,
        });
      }
    }

    if (validRows.length === 0) {
      return NextResponse.json(
        { error: "No valid lead rows found in CSV import." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.from("leads").insert(validRows).select("id");
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await writeAuditLog({
      actorId: staff.userId,
      actorEmail: staff.email,
      action: "bulk_import_leads",
      resourceType: "leads",
      metadata: { importedCount: data?.length ?? validRows.length },
    });

    return NextResponse.json(
      { importedCount: data?.length ?? validRows.length },
      { status: 201 }
    );
  }

  const parsed = manualLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid lead data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: created, error } = await supabase
    .from("leads")
    .insert({
      full_name: d.full_name,
      company: d.company,
      email: d.email || null,
      phone: d.phone || null,
      location: d.location,
      services_interested: d.services_interested,
      industry: d.industry,
      website_url: d.website_url,
      project_description: d.project_description,
      budget_range: d.budget_range,
      timeline: d.timeline,
      contact_preference: d.contact_preference ?? null,
      status: d.status,
      assigned_to: d.assigned_to ?? null,
      notes: d.notes,
      source_type: "manual",
      notification_status: "skipped",
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Failed to create lead" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "create_lead",
    resourceType: "lead",
    resourceId: created.id,
  });

  return NextResponse.json({ lead: created }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { hasModulePermission, isCtoAdmin } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { clientCreateSchema } from "@/lib/validation";
import { createDefaultClientSop, DEFAULT_CLIENT_SWOT } from "@/lib/sop";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "clients", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  let query = supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (!isCtoAdmin(staff.profile.system_role) && staff.profile.system_role !== "ceo_oversight" && staff.profile.system_role !== "sales") {
    query = query.or(
      `relationship_manager.eq.${staff.userId},assigned_team.cs.{${staff.userId}}`
    );
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ clients: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "clients", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = clientCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid client data" },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Prevent duplicate client records by email or phone
  if (d.email) {
    const { data: dupEmail } = await admin
      .from("clients")
      .select("id, client_code, contact_name")
      .ilike("email", d.email.trim())
      .maybeSingle();
    if (dupEmail) {
      return NextResponse.json(
        {
          error: `Duplicate prevented: Client ${dupEmail.client_code} (${dupEmail.contact_name}) already uses this email.`,
        },
        { status: 409 }
      );
    }
  }
  if (d.phone) {
    const { data: dupPhone } = await admin
      .from("clients")
      .select("id, client_code, contact_name")
      .eq("phone", d.phone.trim())
      .maybeSingle();
    if (dupPhone) {
      return NextResponse.json(
        {
          error: `Duplicate prevented: Client ${dupPhone.client_code} (${dupPhone.contact_name}) already uses this phone.`,
        },
        { status: 409 }
      );
    }
  }

  const { data: created, error } = await admin
    .from("clients")
    .insert({
      contact_name: d.contact_name,
      company_name: d.company_name,
      email: d.email || null,
      phone: d.phone || null,
      location: d.location,
      industry: d.industry,
      services_acquired: d.services_acquired,
      acquisition_source: d.acquisition_source,
      relationship_manager: d.relationship_manager ?? staff.userId,
      assigned_team: d.assigned_team,
      status: d.status,
      swot: DEFAULT_CLIENT_SWOT,
      sop_checklist: createDefaultClientSop(false),
      documents: [],
      notes: d.notes,
      created_by: staff.userId,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Failed to create client" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "create_client",
    resourceType: "client",
    resourceId: created.id,
  });

  return NextResponse.json({ client: created }, { status: 201 });
}

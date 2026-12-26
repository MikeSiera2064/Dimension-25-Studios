import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canManageTeamProfiles } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { teamMemberCreateSchema } from "@/lib/validation";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ team: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canManageTeamProfiles(staff.profile.system_role)) {
    return NextResponse.json(
      { error: "Only the CTO system administrator can create team accounts." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Admin client unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = teamMemberCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid team member fields" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: authCreated, error: authErr } = await admin.auth.admin.createUser({
    email: d.email,
    password: d.password,
    email_confirm: true,
  });

  if (authErr || !authCreated.user) {
    return NextResponse.json(
      { error: authErr?.message || "Unable to create auth account" },
      { status: 400 }
    );
  }

  const { data: profile, error: profErr } = await admin
    .from("profiles")
    .insert({
      id: authCreated.user.id,
      email: d.email,
      full_name: d.full_name,
      role_title: d.role_title,
      system_role: d.system_role,
      is_active: true,
      show_on_website: d.show_on_website,
      display_order: 10,
      module_permissions: d.module_permissions ?? {},
    })
    .select("*")
    .single();

  if (profErr || !profile) {
    await admin.auth.admin.deleteUser(authCreated.user.id);
    return NextResponse.json(
      { error: profErr?.message || "Failed to create team profile" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "create_team_member",
    resourceType: "profile",
    resourceId: profile.id,
    metadata: { email: d.email, system_role: d.system_role },
  });

  return NextResponse.json({ profile }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canManageTeamProfiles(staff.profile.system_role)) {
    return NextResponse.json(
      { error: "Only the CTO system administrator can modify team access or roles." },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  if (!body?.id) {
    return NextResponse.json({ error: "Profile id is required" }, { status: 400 });
  }

  const { data: updated, error } = await supabase
    .from("profiles")
    .update({
      full_name: body.full_name,
      role_title: body.role_title,
      system_role: body.system_role,
      is_active: Boolean(body.is_active),
      show_on_website: Boolean(body.show_on_website),
      display_order: Number(body.display_order ?? 0),
      avatar_url: body.avatar_url || null,
      module_permissions: body.module_permissions ?? {},
    })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "update_team_profile",
    resourceType: "profile",
    resourceId: body.id,
    metadata: {
      system_role: body.system_role,
      is_active: body.is_active,
      module_permissions: body.module_permissions ?? {},
    },
  });

  return NextResponse.json({ profile: updated });
}

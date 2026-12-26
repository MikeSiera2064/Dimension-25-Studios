import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canManageSystemSettings } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { siteSettingsUpdateSchema } from "@/lib/validation";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ settings: data });
}

export async function PATCH(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canManageSystemSettings(staff.profile.system_role)) {
    return NextResponse.json(
      { error: "Only the CTO system administrator can update website settings." },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid site settings" },
      { status: 400 }
    );
  }

  const { data: updated, error } = await supabase
    .from("site_settings")
    .upsert({
      id: "default",
      ...parsed.data,
      updated_by: staff.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "update_site_settings",
    resourceType: "site_settings",
    resourceId: "default",
  });

  return NextResponse.json({ settings: updated });
}

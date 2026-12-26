import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canEditPortfolio, canPublishPortfolio, isCtoAdmin } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { projectUpsertSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canEditPortfolio(staff.profile.system_role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = projectUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid project fields" },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  if (
    payload.publication_status === "published" &&
    (!canPublishPortfolio(staff.profile.system_role) || !payload.rights_confirmed)
  ) {
    return NextResponse.json(
      {
        error:
          "Website publishing is restricted to the CTO and requires confirmed client/media usage rights.",
      },
      { status: 403 }
    );
  }

  const { data: updated, error } = await supabase
    .from("projects")
    .update({
      ...payload,
      published_at:
        payload.publication_status === "published" ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message || "Failed to update project" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "update_project",
    resourceType: "project",
    resourceId: id,
  });

  return NextResponse.json({ project: updated });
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
  if (!isCtoAdmin(staff.profile.system_role)) {
    return NextResponse.json({ error: "Only CTO can delete projects" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "delete_project",
    resourceType: "project",
    resourceId: id,
  });

  return NextResponse.json({ ok: true });
}

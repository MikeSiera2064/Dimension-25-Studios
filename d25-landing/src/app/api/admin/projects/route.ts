import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canEditPortfolio, canPublishPortfolio } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { projectUpsertSchema } from "@/lib/validation";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canEditPortfolio(staff.profile.system_role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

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

  const payload = { ...parsed.data };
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

  const { data: created, error } = await supabase
    .from("projects")
    .insert({
      ...payload,
      published_at:
        payload.publication_status === "published" ? new Date().toISOString() : null,
      created_by: staff.userId,
    })
    .select("*")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: error?.message || "Failed to create project" },
      { status: 500 }
    );
  }

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "create_project",
    resourceType: "project",
    resourceId: created.id,
  });

  return NextResponse.json({ project: created }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(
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
  if (!body?.summary?.trim()) {
    return NextResponse.json({ error: "Summary is required" }, { status: 400 });
  }

  const { data: created, error } = await supabase
    .from("client_communications")
    .insert({
      client_id: id,
      author_id: staff.userId,
      entry_type: body.entry_type || "note",
      summary: body.summary.trim(),
      scheduled_at: body.scheduled_at || null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ entry: created }, { status: 201 });
}

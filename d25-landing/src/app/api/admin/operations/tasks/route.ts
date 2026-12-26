import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { opsTaskCreateSchema } from "@/lib/validation";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!hasModulePermission(staff.profile, "operations", "view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data, error } = await supabase
    .from("operations_tasks")
    .select("*")
    .order("due_at", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ tasks: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasModulePermission(staff.profile, "operations", "create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = opsTaskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid task data" },
      { status: 400 }
    );
  }

  const { data: created, error } = await supabase
    .from("operations_tasks")
    .insert({
      ...parsed.data,
      created_by: staff.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ task: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasModulePermission(staff.profile, "operations", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const updateFields: Record<string, unknown> = {};
  for (const key of [
    "title",
    "department",
    "task_type",
    "priority",
    "status",
    "assigned_to",
    "due_at",
    "notes",
  ]) {
    if (key in body) updateFields[key] = body[key];
  }

  const { data: updated, error } = await supabase
    .from("operations_tasks")
    .update(updateFields)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ task: updated });
}

export async function DELETE(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasModulePermission(staff.profile, "operations", "delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { error } = await supabase.from("operations_tasks").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

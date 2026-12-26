import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { clientPaymentCreateSchema } from "@/lib/validation";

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
  const parsed = clientPaymentCreateSchema.safeParse({ ...body, client_id: id });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payment data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const { data: created, error } = await supabase
    .from("client_payments")
    .insert({
      client_id: id,
      project_id: d.project_id ?? null,
      amount: d.amount,
      payment_type: d.payment_type,
      status: d.status,
      paid_at:
        d.status === "received"
          ? d.paid_at || new Date().toISOString()
          : null,
      due_date: d.due_date,
      reference_note: d.reference_note,
      recorded_by: staff.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "record_client_payment",
    resourceType: "client_payment",
    resourceId: created.id,
    metadata: { client_id: id, amount: d.amount, status: d.status },
  });

  return NextResponse.json({ payment: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasModulePermission(staff.profile, "clients", "edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  if (!body?.payment_id) {
    return NextResponse.json({ error: "payment_id required" }, { status: 400 });
  }

  const { data: updated, error } = await supabase
    .from("client_payments")
    .update({
      status: body.status,
      paid_at: body.status === "received" ? new Date().toISOString() : null,
    })
    .eq("id", body.payment_id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ payment: updated });
}

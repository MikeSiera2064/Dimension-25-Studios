import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canManageTestimonials, canPublishPortfolio } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ testimonials: data ?? [] });
}

export async function POST(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canManageTestimonials(staff.profile.system_role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  const wantsPublish = Boolean(body.is_published);
  if (wantsPublish && (!canPublishPortfolio(staff.profile.system_role) || !body.is_approved)) {
    return NextResponse.json(
      { error: "Testimonials require client approval and CTO/CEO authorization to publish." },
      { status: 403 }
    );
  }

  const { data: created, error } = await supabase
    .from("testimonials")
    .insert({
      quote: String(body.quote || "").trim(),
      author_name: String(body.author_name || "").trim(),
      author_role: body.author_role || null,
      company_name: body.company_name || null,
      is_approved: Boolean(body.is_approved),
      is_published: wantsPublish,
      sort_order: Number(body.sort_order ?? 0),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "create_testimonial",
    resourceType: "testimonial",
    resourceId: created.id,
  });

  return NextResponse.json({ testimonial: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }
  if (!canManageTestimonials(staff.profile.system_role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const wantsPublish = Boolean(body.is_published);
  if (wantsPublish && (!canPublishPortfolio(staff.profile.system_role) || !body.is_approved)) {
    return NextResponse.json(
      { error: "Testimonials require client approval and CTO/CEO authorization to publish." },
      { status: 403 }
    );
  }

  const { data: updated, error } = await supabase
    .from("testimonials")
    .update({
      quote: String(body.quote || "").trim(),
      author_name: String(body.author_name || "").trim(),
      author_role: body.author_role || null,
      company_name: body.company_name || null,
      is_approved: Boolean(body.is_approved),
      is_published: wantsPublish,
    })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ testimonial: updated });
}

import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { publicInquirySchema } from "@/lib/validation";
import { checkRateLimit, hashIp } from "@/lib/rate-limit";
import { dispatchLeadNotifications } from "@/lib/notifications";
import { LeadRecord } from "@/lib/types";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const ipHashed = hashIp(ip);

  const admin = isSupabaseAdminConfigured() ? createSupabaseAdminClient() : null;

  const rate = checkRateLimit(`inquiry:${ipHashed}`, 6, 10 * 60 * 1000);
  if (!rate.allowed) {
    if (admin) {
      await admin.from("submission_logs").insert({
        endpoint: "/api/inquiries",
        status: "rate_limited",
        ip_hash: ipHashed,
        error_message: "Rate limit exceeded",
      });
    }
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const rawGotcha =
    typeof body === "object" && body !== null && "_gotcha" in body
      ? String((body as { _gotcha?: unknown })._gotcha ?? "")
      : "";

  if (rawGotcha.trim().length > 0) {
    if (admin) {
      await admin.from("submission_logs").insert({
        endpoint: "/api/inquiries",
        status: "spam_blocked",
        ip_hash: ipHashed,
        error_message: "Honeypot triggered",
      });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const parsed = publicInquirySchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    if (admin) {
      await admin.from("submission_logs").insert({
        endpoint: "/api/inquiries",
        status: "validation_error",
        ip_hash: ipHashed,
        error_message: firstIssue?.message || "Validation error",
      });
    }
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please check the required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!admin) {
    return NextResponse.json(
      {
        error:
          "Lead storage is not connected yet. Please email hello@d25.studio directly while Supabase credentials are being configured.",
      },
      { status: 503 }
    );
  }

  const data = parsed.data;

  const { data: insertedLead, error: insertError } = await admin
    .from("leads")
    .insert({
      full_name: data.full_name,
      company: data.company,
      email: data.email || null,
      phone: data.phone || null,
      location: data.location,
      services_interested: data.services_interested,
      industry: data.industry,
      website_url: data.website_url || null,
      project_description: data.project_description,
      budget_range: data.budget_range,
      timeline: data.timeline,
      contact_preference: data.contact_preference ?? null,
      source_type: data.source_type,
      source_page: data.source_page,
      utm_source: data.utm_source,
      utm_medium: data.utm_medium,
      utm_campaign: data.utm_campaign,
      status: "New",
      notification_status: "pending",
    })
    .select("*")
    .single();

  if (insertError || !insertedLead) {
    await admin.from("submission_logs").insert({
      endpoint: "/api/inquiries",
      source_type: data.source_type,
      status: "server_error",
      ip_hash: ipHashed,
      error_message: insertError?.message || "Insert failed",
    });

    return NextResponse.json(
      { error: "Unable to save your inquiry right now. Please try again." },
      { status: 500 }
    );
  }

  await admin.from("submission_logs").insert({
    endpoint: "/api/inquiries",
    source_type: data.source_type,
    status: "success",
    ip_hash: ipHashed,
    lead_id: insertedLead.id,
  });

  // Dispatch team notifications; never fail the user response if email/webhook fails
  const notifyResult = await dispatchLeadNotifications(insertedLead as LeadRecord);
  await admin
    .from("leads")
    .update({
      notification_status: notifyResult.status,
      notification_error: notifyResult.error ?? null,
    })
    .eq("id", insertedLead.id);

  return NextResponse.json(
    {
      ok: true,
      leadCode: insertedLead.lead_code,
      message: "Inquiry received. We will review your details and follow up.",
    },
    { status: 201 }
  );
}

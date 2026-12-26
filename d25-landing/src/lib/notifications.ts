import { Resend } from "resend";
import { LeadRecord } from "./types";

export interface NotificationResult {
  status: "sent" | "failed" | "skipped";
  error?: string;
}

export async function dispatchLeadNotifications(
  lead: LeadRecord
): Promise<NotificationResult> {
  const errors: string[] = [];
  let sentAny = false;

  const resendKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.INQUIRY_NOTIFY_TO;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "D25 Studio <notifications@d25.studio>";

  if (resendKey && notifyTo) {
    try {
      const resend = new Resend(resendKey);
      const recipients = notifyTo
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const { error } = await resend.emails.send({
        from: fromEmail,
        to: recipients,
        subject: `[${lead.lead_code}] New ${lead.source_type === "start_project_form" ? "Project Brief" : "Inquiry"}: ${lead.full_name}`,
        text: [
          `Lead Code: ${lead.lead_code}`,
          `Name: ${lead.full_name}`,
          lead.company ? `Company: ${lead.company}` : null,
          lead.email ? `Email: ${lead.email}` : null,
          lead.phone ? `Phone: ${lead.phone}` : null,
          lead.location ? `Location: ${lead.location}` : null,
          lead.services_interested.length > 0
            ? `Services: ${lead.services_interested.join(", ")}`
            : null,
          lead.industry ? `Industry: ${lead.industry}` : null,
          lead.budget_range ? `Budget: ${lead.budget_range}` : null,
          lead.timeline ? `Timeline: ${lead.timeline}` : null,
          lead.contact_preference
            ? `Preferred Contact: ${lead.contact_preference}`
            : null,
          `Source Page: ${lead.source_page || "N/A"}`,
          "",
          "Project Description:",
          lead.project_description,
        ]
          .filter(Boolean)
          .join("\n"),
      });

      if (error) {
        errors.push(`Resend: ${error.message}`);
      } else {
        sentAny = true;
      }
    } catch (err) {
      errors.push(
        `Resend exception: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    }
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_code: lead.lead_code,
          created_at: lead.created_at,
          full_name: lead.full_name,
          company: lead.company,
          email: lead.email,
          phone: lead.phone,
          location: lead.location,
          services_interested: lead.services_interested.join(", "),
          industry: lead.industry,
          budget_range: lead.budget_range,
          timeline: lead.timeline,
          contact_preference: lead.contact_preference,
          project_description: lead.project_description,
          source_type: lead.source_type,
          source_page: lead.source_page,
          utm_source: lead.utm_source,
          utm_medium: lead.utm_medium,
          utm_campaign: lead.utm_campaign,
          status: lead.status,
        }),
      });

      if (!res.ok) {
        errors.push(`Sheets Webhook HTTP ${res.status}`);
      } else {
        sentAny = true;
      }
    } catch (err) {
      errors.push(
        `Sheets Webhook exception: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    }
  }

  if (errors.length > 0) {
    return { status: "failed", error: errors.join("; ") };
  }

  if (!sentAny) {
    return { status: "skipped" };
  }

  return { status: "sent" };
}

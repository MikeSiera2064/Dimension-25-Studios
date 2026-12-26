import { createSupabaseAdminClient } from "./supabase/admin";
import { createDefaultClientSop, DEFAULT_CLIENT_SWOT } from "./sop";
import { ClientRecord, LeadRecord } from "./types";

export async function convertLeadToClientIfWon(
  lead: LeadRecord,
  actorId: string
): Promise<{ client: ClientRecord | null; created: boolean }> {
  const admin = createSupabaseAdminClient();
  if (!admin) return { client: null, created: false };

  // 1. Prevent duplicate client records: check lead_id first
  const { data: byLead } = await admin
    .from("clients")
    .select("*")
    .eq("lead_id", lead.id)
    .maybeSingle();

  if (byLead) {
    return { client: byLead as ClientRecord, created: false };
  }

  // 2. Check normalized email or phone match to avoid duplicate records
  if (lead.email) {
    const { data: byEmail } = await admin
      .from("clients")
      .select("*")
      .ilike("email", lead.email.trim())
      .maybeSingle();
    if (byEmail) {
      await admin
        .from("clients")
        .update({ lead_id: lead.id })
        .eq("id", byEmail.id)
        .is("lead_id", null);
      return { client: byEmail as ClientRecord, created: false };
    }
  }

  if (lead.phone) {
    const { data: byPhone } = await admin
      .from("clients")
      .select("*")
      .eq("phone", lead.phone.trim())
      .maybeSingle();
    if (byPhone) {
      await admin
        .from("clients")
        .update({ lead_id: lead.id })
        .eq("id", byPhone.id)
        .is("lead_id", null);
      return { client: byPhone as ClientRecord, created: false };
    }
  }

  // 3. Create new Client Profile retaining lead history + D25 Client SOP
  const { data: createdClient, error } = await admin
    .from("clients")
    .insert({
      lead_id: lead.id,
      contact_name: lead.full_name,
      company_name: lead.company,
      email: lead.email,
      phone: lead.phone,
      location: lead.location,
      industry: lead.industry,
      services_acquired: lead.services_interested ?? [],
      acquisition_source: "lead_conversion",
      relationship_manager: lead.assigned_to,
      assigned_team: lead.assigned_to ? [lead.assigned_to] : [],
      status: "Onboarding",
      swot: DEFAULT_CLIENT_SWOT,
      sop_checklist: createDefaultClientSop(true),
      documents: [],
      notes: lead.project_description,
      created_by: actorId,
    })
    .select("*")
    .single();

  if (error || !createdClient) {
    return { client: null, created: false };
  }

  await admin.from("client_communications").insert({
    client_id: createdClient.id,
    author_id: actorId,
    entry_type: "note",
    summary: `Automatically converted from CRM lead ${lead.lead_code}. Original requirements: ${lead.project_description}`,
  });

  return { client: createdClient as ClientRecord, created: true };
}

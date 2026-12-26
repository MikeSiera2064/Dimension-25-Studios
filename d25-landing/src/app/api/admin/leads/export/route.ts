import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff, writeAuditLog } from "@/lib/auth";
import { canViewAllLeads } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (staff.requiresMfaChallenge || staff.requiresMfaEnrollment) {
    return NextResponse.json({ error: "CTO MFA verification required" }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Unavailable" }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city");
  const status = searchParams.get("status");

  let query = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (!canViewAllLeads(staff.profile.system_role)) {
    query = query.eq("assigned_to", staff.userId);
  }
  if (city && city !== "All") {
    query = query.ilike("location", `%${city}%`);
  }
  if (status && status !== "All") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const headers = [
    "Lead Code",
    "Created At",
    "Name",
    "Company",
    "Email",
    "Phone",
    "Location",
    "Services",
    "Industry",
    "Budget",
    "Timeline",
    "Status",
    "Source",
    "Description",
    "Notes",
  ];

  const rows = (data ?? []).map((l) =>
    [
      l.lead_code,
      l.created_at,
      l.full_name,
      l.company,
      l.email,
      l.phone,
      l.location,
      Array.isArray(l.services_interested) ? l.services_interested.join("; ") : "",
      l.industry,
      l.budget_range,
      l.timeline,
      l.status,
      l.source_type,
      l.project_description,
      l.notes,
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [headers.map(csvCell).join(","), ...rows].join("\n");

  await writeAuditLog({
    actorId: staff.userId,
    actorEmail: staff.email,
    action: "export_leads_csv",
    resourceType: "leads",
    metadata: { count: data?.length ?? 0, city, status },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="d25-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

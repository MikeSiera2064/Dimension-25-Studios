"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LEAD_STATUSES,
  LeadActivity,
  LeadRecord,
  LeadStatus,
  SystemRole,
  TeamProfile,
} from "@/lib/types";
import {
  canCreateLeads,
  canDeleteLeads,
  canViewAllLeads,
} from "@/lib/rbac";
import {
  Download,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";

export default function LeadsManagerClient({
  initialLeads,
  teamMembers,
  currentRole,
}: {
  initialLeads: LeadRecord[];
  teamMembers: TeamProfile[];
  currentRole: SystemRole;
}) {
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");

  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState<"note" | "call" | "email" | "meeting">("note");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversionMsg, setConversionMsg] = useState<string | null>(null);

  // Manual Lead Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newService, setNewService] = useState("Technology");
  const [newDesc, setNewDesc] = useState("");

  // CSV Import Modal
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvText, setCsvText] = useState("");

  const filteredLeads = leads.filter((l) => {
    if (statusFilter !== "All" && l.status !== statusFilter) return false;
    if (
      cityFilter !== "All" &&
      !(l.location || "").toLowerCase().includes(cityFilter.toLowerCase())
    ) {
      return false;
    }
    if (
      serviceFilter !== "All" &&
      !l.services_interested.some((s) =>
        s.toLowerCase().includes(serviceFilter.toLowerCase())
      )
    ) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        l.lead_code,
        l.full_name,
        l.company,
        l.email,
        l.phone,
        l.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  async function openLead(lead: LeadRecord) {
    setSelectedLead(lead);
    setLoadingDetail(true);
    setError(null);
    setConversionMsg(null);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedLead(data.lead);
        setActivities(data.activities || []);
      }
    } finally {
      setLoadingDetail(false);
    }
  }

  async function updateLeadField(
    id: string,
    patch: Record<string, unknown>
  ) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed");
        return;
      }
      setLeads((prev) =>
        prev.map((item) => (item.id === id ? data.lead : item))
      );
      setSelectedLead(data.lead);
      if (data.convertedClient) {
        setConversionMsg(
          data.clientCreated
            ? `Converted to Client ${data.convertedClient.client_code} in Clients module.`
            : `Linked to existing Client ${data.convertedClient.client_code}.`
        );
      }
      if (patch.activity_note) {
        setNoteText("");
        openLead(data.lead);
      }
    } finally {
      setSaving(false);
    }
  }

  async function retryNotification(id: string) {
    setSaving(true);
    try {
      await fetch(`/api/admin/leads/${id}`, { method: "POST" });
      if (selectedLead) await openLead(selectedLead);
      const listRes = await fetch("/api/admin/leads");
      const listData = await listRes.json();
      if (listRes.ok && listData.leads) setLeads(listData.leads);
    } finally {
      setSaving(false);
    }
  }

  async function deleteLead(id: string) {
    if (!confirm("Permanently delete this lead?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      setSelectedLead(null);
    }
  }

  async function createManualLead(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: newName,
          company: newCompany,
          email: newEmail,
          phone: newPhone,
          location: newCity,
          services_interested: [newService],
          project_description: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create lead.");
        return;
      }
      setLeads((prev) => [data.lead, ...prev]);
      setShowNewModal(false);
      setNewName("");
      setNewCompany("");
      setNewEmail("");
      setNewPhone("");
      setNewCity("");
      setNewDesc("");
    } finally {
      setSaving(false);
    }
  }

  async function handleCsvImport(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const lines = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setError("Paste CSV with a header row and at least one data row.");
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(",").map((c) => c.trim());
        const get = (key: string) => {
          const idx = headers.findIndex((h) => h.includes(key));
          return idx >= 0 ? cols[idx] : "";
        };
        return {
          full_name: get("name") || "Imported Lead",
          company: get("company"),
          email: get("email"),
          phone: get("phone"),
          location: get("city") || get("location"),
          services_interested: get("service") ? [get("service")] : [],
          project_description:
            get("description") || get("notes") || "Imported from CSV outreach sheet",
        };
      });

      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Import failed.");
        return;
      }

      const refresh = await fetch("/api/admin/leads");
      const refreshData = await refresh.json();
      if (refresh.ok && refreshData.leads) setLeads(refreshData.leads);
      setShowCsvModal(false);
      setCsvText("");
      alert(`Imported ${data.importedCount} leads.`);
    } finally {
      setSaving(false);
    }
  }

  const teamName = (id: string | null) =>
    teamMembers.find((m) => m.id === id)?.full_name || "Unassigned";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#00563E]">
            Lead &amp; Inquiry CRM
          </h1>
          <p className="text-sm text-[#2B5949]">
            {canViewAllLeads(currentRole)
              ? "Unified pipeline for Contact, Start a Project, manual leads, and CSV imports."
              : "Leads assigned directly to you."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {canCreateLeads(currentRole) && (
            <>
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-4 py-2 text-xs font-semibold hover:bg-[#00563E]"
              >
                <Plus size={15} />
                New Lead
              </button>
              <button
                type="button"
                onClick={() => setShowCsvModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00563E]/25 px-4 py-2 text-xs font-semibold text-[#00563E] hover:bg-[#00563E]/5"
              >
                <Upload size={15} />
                Import CSV
              </button>
            </>
          )}

          <a
            href={`/api/admin/leads/export?city=${encodeURIComponent(cityFilter)}&status=${encodeURIComponent(statusFilter)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#00563E]/25 px-4 py-2 text-xs font-semibold text-[#00563E] hover:bg-[#00563E]/5"
          >
            <Download size={15} />
            Export CSV
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, company, code, phone..."
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        >
          <option value="All">All Cities</option>
          <option value="Nashik">Nashik</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Pune">Pune</option>
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        >
          <option value="All">All Disciplines</option>
          <option value="Technology">Technology</option>
          <option value="Design">Design</option>
          <option value="Media">Media</option>
        </select>
      </div>

      {/* Leads Table */}
      <div className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#00563E]/15 bg-[#EFE7D3]/80 text-xs uppercase tracking-wider text-[#2B5949]">
                <th className="py-3 px-4">Lead</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">City / Industry</th>
                <th className="py-3 px-4">Services</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Owner</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#2B5949]">
                    No leads match the current filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => openLead(lead)}
                    className="border-b border-[#00563E]/10 hover:bg-[#FAF3E3] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#00563E]">{lead.full_name}</p>
                      <p className="text-xs text-[#2B5949]">
                        {lead.lead_code}
                        {lead.company ? ` · ${lead.company}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#2B5949]">
                      <div>{lead.email || "—"}</div>
                      <div>{lead.phone || "—"}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#2B5949]">
                      <div>{lead.location || "—"}</div>
                      <div>{lead.industry || "—"}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {lead.services_interested.join(", ") || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-[#277F53]/12 text-[#00563E]">
                        {lead.status}
                      </span>
                      {lead.notification_status === "failed" && (
                        <span className="ml-1.5 text-[10px] text-red-700 font-semibold">
                          Alert Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#2B5949]">
                      {teamName(lead.assigned_to)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-full max-w-xl bg-[#FAF3E3] h-full overflow-y-auto p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#00563E]/15 pb-4">
              <div>
                <p className="font-mono text-xs text-[#277F53]">{selectedLead.lead_code}</p>
                <h2 className="font-heading text-2xl font-bold text-[#00563E]">
                  {selectedLead.full_name}
                </h2>
                <p className="text-xs text-[#2B5949]">
                  {[selectedLead.company, selectedLead.location, selectedLead.industry]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-2 rounded-lg hover:bg-[#00563E]/10"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {conversionMsg && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-700/25 bg-emerald-50 p-3 text-xs text-emerald-900">
                <span>{conversionMsg}</span>
                <Link
                  href="/admin/clients"
                  className="font-semibold underline shrink-0"
                >
                  View in Clients
                </Link>
              </div>
            )}

            {/* Contact + Meta */}
            <div className="grid grid-cols-2 gap-3 text-xs rounded-2xl bg-[#EFE7D3]/60 p-4 border border-[#00563E]/10">
              <div>
                <span className="text-[#2B5949] block">Email</span>
                <span className="font-medium">{selectedLead.email || "—"}</span>
              </div>
              <div>
                <span className="text-[#2B5949] block">Phone</span>
                <span className="font-medium">{selectedLead.phone || "—"}</span>
              </div>
              <div>
                <span className="text-[#2B5949] block">Budget (INR)</span>
                <span className="font-medium">{selectedLead.budget_range || "—"}</span>
              </div>
              <div>
                <span className="text-[#2B5949] block">Est. Pipeline Value (INR)</span>
                <input
                  type="number"
                  min="0"
                  defaultValue={selectedLead.estimated_value ?? 0}
                  onBlur={(e) => {
                    const val = Number(e.target.value || 0);
                    if (val !== Number(selectedLead.estimated_value ?? 0)) {
                      updateLeadField(selectedLead.id, { estimated_value: val });
                    }
                  }}
                  className="mt-0.5 w-full rounded-lg border border-[#00563E]/20 bg-white px-2 py-1 text-xs"
                />
              </div>
              <div>
                <span className="text-[#2B5949] block">Timeline</span>
                <span className="font-medium">{selectedLead.timeline || "—"}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[#2B5949] block">Project Requirements</span>
                <p className="mt-1 text-sm text-[#00563E] whitespace-pre-line">
                  {selectedLead.project_description}
                </p>
              </div>
            </div>

            {/* Pipeline Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Pipeline Stage</label>
                <select
                  disabled={saving}
                  value={selectedLead.status}
                  onChange={(e) =>
                    updateLeadField(selectedLead.id, {
                      status: e.target.value as LeadStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Assigned Owner</label>
                <select
                  disabled={saving}
                  value={selectedLead.assigned_to || ""}
                  onChange={(e) =>
                    updateLeadField(selectedLead.id, {
                      assigned_to: e.target.value || null,
                    })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Unassigned</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} ({m.role_title})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Next Follow-up</label>
                <input
                  type="date"
                  disabled={saving}
                  value={
                    selectedLead.next_follow_up_at
                      ? selectedLead.next_follow_up_at.slice(0, 10)
                      : ""
                  }
                  onChange={(e) =>
                    updateLeadField(selectedLead.id, {
                      next_follow_up_at: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Notification Status
                </label>
                <div className="flex items-center justify-between rounded-xl border border-[#00563E]/15 bg-[#EFE7D3]/50 px-3 py-2 text-xs">
                  <span>{selectedLead.notification_status}</span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => retryNotification(selectedLead.id)}
                    className="inline-flex items-center gap-1 text-[#277F53] font-semibold hover:text-[#00563E]"
                  >
                    <RefreshCw size={12} />
                    Retry Alert
                  </button>
                </div>
              </div>
            </div>

            {/* Add Communication / Note */}
            <div className="space-y-2 border-t border-[#00563E]/15 pt-4">
              <h3 className="font-heading text-lg font-bold">
                Add Follow-up / Note
              </h3>
              <div className="flex gap-2">
                <select
                  value={noteType}
                  onChange={(e) =>
                    setNoteType(
                      e.target.value as "note" | "call" | "email" | "meeting"
                    )
                  }
                  className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                >
                  <option value="note">Internal Note</option>
                  <option value="call">Phone Call</option>
                  <option value="email">Email Sent</option>
                  <option value="meeting">Discovery Meeting</option>
                </select>
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Log summary of discussion or next action..."
                  className="flex-1 rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={saving || !noteText.trim()}
                  onClick={() =>
                    updateLeadField(selectedLead.id, {
                      activity_note: noteText.trim(),
                      activity_type: noteType,
                      last_contacted_at:
                        noteType !== "note" ? new Date().toISOString() : undefined,
                    })
                  }
                  className="rounded-xl bg-[#277F53] text-white px-4 py-2 text-xs font-semibold hover:bg-[#00563E] disabled:opacity-50"
                >
                  Log
                </button>
              </div>
            </div>

            {/* Activity History */}
            <div className="space-y-2">
              <h3 className="font-heading text-lg font-bold">Activity History</h3>
              {loadingDetail ? (
                <p className="text-xs text-[#2B5949]">Loading history...</p>
              ) : activities.length === 0 ? (
                <p className="text-xs text-[#2B5949]">No activity logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-[#00563E]/10 bg-white/70 p-3 text-xs"
                    >
                      <div className="flex justify-between text-[#2B5949] mb-1">
                        <span className="uppercase font-semibold">{act.activity_type}</span>
                        <span>{new Date(act.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-[#00563E]">{act.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {canDeleteLeads(currentRole) && (
              <div className="pt-4 border-t border-[#00563E]/15">
                <button
                  type="button"
                  onClick={() => deleteLead(selectedLead.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900"
                >
                  <Trash2 size={14} />
                  Delete Lead (CTO Only)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Manual Lead Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={createManualLead}
            className="w-full max-w-lg rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">Add Manual Lead</h2>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X size={20} />
              </button>
            </div>
            <input
              required
              placeholder="Full Name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="City (e.g. Nashik)"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
              />
              <input
                placeholder="Phone"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <select
              value={newService}
              onChange={(e) => setNewService(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Technology">Technology</option>
              <option value="Design">Design</option>
              <option value="Media">Media</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="Requirements / Context *"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E]"
            >
              {saving ? "Saving..." : "Create Lead"}
            </button>
          </form>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCsvImport}
            className="w-full max-w-xl rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">Bulk CSV Lead Import</h2>
              <button type="button" onClick={() => setShowCsvModal(false)}>
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-[#2B5949]">
              Paste CSV rows with headers (e.g., <code>name,company,email,phone,city,service,description</code>).
            </p>
            <textarea
              required
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={"name,company,email,phone,city,service,description\nRahul Patil,Apex Infra,rahul@apex.in,+919800000000,Nashik,Technology,Corporate website redesign"}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white p-3 text-xs font-mono"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E]"
            >
              {saving ? "Importing..." : "Import Leads"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

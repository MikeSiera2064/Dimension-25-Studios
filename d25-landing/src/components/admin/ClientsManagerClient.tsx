"use client";

import { useState } from "react";
import {
  CLIENT_STATUSES,
  ClientCommunicationRecord,
  ClientPaymentRecord,
  ClientRecord,
  ClientSopItem,
  ClientStatus,
  LeadRecord,
  OperationsProjectRecord,
  TeamProfile,
} from "@/lib/types";
import { calculateSopProgress } from "@/lib/sop";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatInr } from "./DashboardCharts";
import { Plus, Upload, X, AlertCircle, CheckCircle2, Trash2 } from "lucide-react";

type TabId = "overview" | "sop" | "swot" | "finance" | "comms";

export default function ClientsManagerClient({
  initialClients,
  teamMembers,
  canCreate,
  canEdit,
  canDelete,
}: {
  initialClients: ClientRecord[];
  teamMembers: TeamProfile[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const [clients, setClients] = useState<ClientRecord[]>(initialClients);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Detail Drawer
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [comms, setComms] = useState<ClientCommunicationRecord[]>([]);
  const [projects, setProjects] = useState<OperationsProjectRecord[]>([]);
  const [payments, setPayments] = useState<ClientPaymentRecord[]>([]);
  const [originLead, setOriginLead] = useState<LeadRecord | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // New Client Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newIndustry, setNewIndustry] = useState("");
  const [newServices, setNewServices] = useState<string[]>(["Technology"]);
  const [newSource, setNewSource] = useState<"manual" | "referral" | "outreach" | "inbound">("manual");
  const [newRm, setNewRm] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // New Payment Form
  const [payAmount, setPayAmount] = useState("");
  const [payType, setPayType] = useState<"advance_50" | "milestone" | "final" | "other">("advance_50");
  const [payStatus, setPayStatus] = useState<"received" | "pending">("received");
  const [payNote, setPayNote] = useState("");

  // New Communication Form
  const [commType, setCommType] = useState<ClientCommunicationRecord["entry_type"]>("meeting");
  const [commSummary, setCommSummary] = useState("");
  const [commScheduledAt, setCommScheduledAt] = useState("");

  const filteredClients = clients.filter((c) => {
    if (statusFilter !== "All" && c.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        c.client_code,
        c.contact_name,
        c.company_name,
        c.email,
        c.phone,
        c.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  async function openClient(client: ClientRecord) {
    setSelectedClient(client);
    setActiveTab("overview");
    setLoadingDetail(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/clients/${client.id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedClient(data.client);
        setComms(data.communications || []);
        setProjects(data.projects || []);
        setPayments(data.payments || []);
        setOriginLead(data.originLead || null);
      }
    } finally {
      setLoadingDetail(false);
    }
  }

  async function patchClient(id: string, updates: Record<string, unknown>) {
    if (!canEdit) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/clients/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update client");
        return;
      }
      setClients((prev) => prev.map((c) => (c.id === id ? data.client : c)));
      setSelectedClient(data.client);
    } finally {
      setSaving(false);
    }
  }

  async function createClient(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact_name: newContactName,
          company_name: newCompanyName,
          email: newEmail,
          phone: newPhone,
          location: newLocation,
          industry: newIndustry,
          services_acquired: newServices,
          acquisition_source: newSource,
          relationship_manager: newRm || null,
          notes: newNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create client");
        return;
      }
      setClients((prev) => [data.client, ...prev]);
      setShowNewModal(false);
      setNewContactName("");
      setNewCompanyName("");
      setNewEmail("");
      setNewPhone("");
      setNewLocation("");
      setNewIndustry("");
      setNewNotes("");
    } finally {
      setSaving(false);
    }
  }

  async function toggleSopItem(item: ClientSopItem) {
    if (!selectedClient || !canEdit) return;
    const nextChecklist = selectedClient.sop_checklist.map((entry) =>
      entry.id === item.id
        ? {
            ...entry,
            completed: !entry.completed,
            completed_at: !entry.completed ? new Date().toISOString() : null,
          }
        : entry
    );
    await patchClient(selectedClient.id, { sop_checklist: nextChecklist });
  }

  async function updateSopItemField(
    itemId: string,
    field: "scheduled_date" | "reminder_date" | "notes",
    value: string
  ) {
    if (!selectedClient || !canEdit) return;
    const nextChecklist = selectedClient.sop_checklist.map((entry) =>
      entry.id === itemId ? { ...entry, [field]: value || null } : entry
    );
    setSelectedClient({ ...selectedClient, sop_checklist: nextChecklist });
  }

  async function saveSopChanges() {
    if (!selectedClient) return;
    await patchClient(selectedClient.id, {
      sop_checklist: selectedClient.sop_checklist,
    });
  }

  async function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selectedClient || !canEdit) return;
    setUploadingDoc(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `clients/${selectedClient.id}/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("d25-media")
        .upload(filePath, file);
      if (upErr) {
        setError(upErr.message);
        return;
      }
      const { data } = supabase.storage.from("d25-media").getPublicUrl(filePath);
      const nextDocs = [
        ...(selectedClient.documents || []),
        {
          id: `${Date.now()}`,
          name: file.name,
          url: data.publicUrl,
          uploaded_at: new Date().toISOString(),
        },
      ];
      await patchClient(selectedClient.id, { documents: nextDocs });
    } finally {
      setUploadingDoc(false);
    }
  }

  async function recordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClient || !canEdit) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/clients/${selectedClient.id}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(payAmount),
          payment_type: payType,
          status: payStatus,
          reference_note: payNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to record payment");
        return;
      }
      setPayments((prev) => [data.payment, ...prev]);
      setPayAmount("");
      setPayNote("");
    } finally {
      setSaving(false);
    }
  }

  async function addCommunication(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClient || !canEdit) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/clients/${selectedClient.id}/communications`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            entry_type: commType,
            summary: commSummary,
            scheduled_at: commScheduledAt
              ? new Date(commScheduledAt).toISOString()
              : null,
          }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        setComms((prev) => [data.entry, ...prev]);
        setCommSummary("");
        setCommScheduledAt("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteClient(id: string) {
    if (!canDelete || !confirm("Permanently delete this client profile?")) return;
    const res = await fetch(`/api/admin/clients/${id}`, { method: "DELETE" });
    if (res.ok) {
      setClients((prev) => prev.filter((c) => c.id !== id));
      setSelectedClient(null);
    }
  }

  const memberName = (id: string | null) =>
    teamMembers.find((m) => m.id === id)?.full_name || "Unassigned";

  const sopSections = [
    "A. Client Acquisition",
    "B. Client Analysis",
    "C. Client Onboarding",
    "D. Client Management & Execution",
    "E. Client Policies",
  ] as const;

  const clientTotalValue = projects.reduce(
    (sum, p) => sum + Number(p.project_value || 0),
    0
  );
  const clientPaid = payments
    .filter((p) => p.status === "received")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const clientOutstanding = Math.max(0, clientTotalValue - clientPaid);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#00563E]">
            Clients &amp; D25 SOP
          </h1>
          <p className="text-sm text-[#2B5949]">
            Converted automatically when CRM leads are marked Won, or created directly.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowNewModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#00563E]"
          >
            <Plus size={15} />
            Add Client Directly
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client code, contact, company, city..."
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3.5 py-2 text-sm"
        >
          <option value="All">All Client Statuses</option>
          {CLIENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredClients.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/40 p-10 text-center text-sm text-[#2B5949]">
            No clients yet. Mark a CRM lead as <strong>Won</strong> or add a client directly.
          </div>
        ) : (
          filteredClients.map((client) => {
            const sop = calculateSopProgress(client.sop_checklist);
            return (
              <div
                key={client.id}
                onClick={() => openClient(client)}
                className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 cursor-pointer hover:bg-[#FAF3E3] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs text-[#277F53]">
                      {client.client_code}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#277F53]/12 text-[#00563E]">
                      {client.status}
                    </span>
                  </div>
                  <h2 className="font-heading text-xl font-bold text-[#00563E]">
                    {client.company_name || client.contact_name}
                  </h2>
                  {client.company_name && (
                    <p className="text-xs text-[#2B5949]">{client.contact_name}</p>
                  )}
                  <p className="text-xs text-[#2B5949] mt-1">
                    {[client.location, client.industry].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#00563E]/10">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#2B5949]">D25 Client SOP</span>
                    <span className="font-semibold text-[#00563E]">
                      {sop.completed}/{sop.total} ({sop.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#00563E]/10 overflow-hidden">
                    <div
                      style={{ width: `${sop.percent}%` }}
                      className="h-full bg-[#277F53]"
                    />
                  </div>
                  <p className="text-[11px] text-[#2B5949]">
                    RM: {memberName(client.relationship_manager)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Client Profile Drawer */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
          <div className="w-full max-w-3xl bg-[#FAF3E3] h-full overflow-y-auto p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#00563E]/15 pb-4">
              <div>
                <p className="font-mono text-xs text-[#277F53]">
                  {selectedClient.client_code} · Source: {selectedClient.acquisition_source}
                </p>
                <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#00563E]">
                  {selectedClient.company_name || selectedClient.contact_name}
                </h2>
                <p className="text-xs text-[#2B5949]">
                  {selectedClient.contact_name} · {selectedClient.email || "No email"} · {selectedClient.phone || "No phone"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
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

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#00563E]/15 pb-3">
              {[
                { id: "overview", label: "Overview & Team" },
                { id: "sop", label: "D25 Client SOP" },
                { id: "swot", label: "SWOT & Docs" },
                { id: "finance", label: "Projects & Payments" },
                { id: "comms", label: "Meetings & History" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as TabId)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "bg-[#00563E] text-[#FAF3E3]"
                      : "bg-[#EFE7D3] text-[#00563E] hover:bg-[#EFE7D3]/80"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loadingDetail ? (
              <p className="text-sm text-[#2B5949]">Loading client workspace...</p>
            ) : activeTab === "overview" ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Client Status</label>
                    <select
                      disabled={!canEdit || saving}
                      value={selectedClient.status}
                      onChange={(e) =>
                        patchClient(selectedClient.id, {
                          status: e.target.value as ClientStatus,
                        })
                      }
                      className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                    >
                      {CLIENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Relationship Manager
                    </label>
                    <select
                      disabled={!canEdit || saving}
                      value={selectedClient.relationship_manager || ""}
                      onChange={(e) =>
                        patchClient(selectedClient.id, {
                          relationship_manager: e.target.value || null,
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
                </div>

                <div>
                  <p className="text-xs font-semibold mb-2">Assigned Execution Team</p>
                  <div className="flex flex-wrap gap-2">
                    {teamMembers.map((m) => {
                      const assigned = selectedClient.assigned_team.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          disabled={!canEdit || saving}
                          onClick={() => {
                            const nextTeam = assigned
                              ? selectedClient.assigned_team.filter((x) => x !== m.id)
                              : [...selectedClient.assigned_team, m.id];
                            patchClient(selectedClient.id, { assigned_team: nextTeam });
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                            assigned
                              ? "bg-[#277F53] text-white border-[#277F53]"
                              : "bg-white text-[#00563E] border-[#00563E]/20"
                          }`}
                        >
                          {m.full_name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {originLead && (
                  <div className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-4 text-xs space-y-1">
                    <p className="font-semibold text-[#00563E]">
                      Origin CRM Lead: {originLead.lead_code}
                    </p>
                    <p className="text-[#2B5949]">
                      Initial Brief: {originLead.project_description}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">Client Notes</label>
                  <textarea
                    rows={3}
                    disabled={!canEdit}
                    value={selectedClient.notes || ""}
                    onChange={(e) =>
                      setSelectedClient({ ...selectedClient, notes: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#00563E]/20 bg-white p-3 text-sm"
                  />
                  {canEdit && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        patchClient(selectedClient.id, { notes: selectedClient.notes })
                      }
                      className="mt-2 rounded-full bg-[#277F53] text-white px-4 py-1.5 text-xs font-semibold"
                    >
                      Save Notes
                    </button>
                  )}
                </div>

                {canDelete && (
                  <div className="pt-3 border-t border-[#00563E]/15">
                    <button
                      type="button"
                      onClick={() => deleteClient(selectedClient.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700"
                    >
                      <Trash2 size={14} /> Delete Client
                    </button>
                  </div>
                )}
              </div>
            ) : activeTab === "sop" ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[#2B5949]">
                    Interactive D25 Client SOP — track milestones, dates, and reminders.
                  </p>
                  {canEdit && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={saveSopChanges}
                      className="rounded-full bg-[#277F53] text-white px-4 py-1.5 text-xs font-semibold"
                    >
                      {saving ? "Saving..." : "Save SOP Dates & Notes"}
                    </button>
                  )}
                </div>

                {sopSections.map((sectionName) => {
                  const items = (selectedClient.sop_checklist || []).filter(
                    (i) => i.section === sectionName
                  );
                  return (
                    <div
                      key={sectionName}
                      className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-4 space-y-3"
                    >
                      <h3 className="font-heading text-lg font-bold text-[#00563E]">
                        {sectionName}
                      </h3>
                      <div className="space-y-2.5">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl bg-white/80 border border-[#00563E]/10 p-3 space-y-2"
                          >
                            <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={!canEdit || saving}
                                checked={item.completed}
                                onChange={() => toggleSopItem(item)}
                                className="h-4 w-4 accent-[#277F53]"
                              />
                              <span
                                className={
                                  item.completed
                                    ? "line-through text-[#2B5949]"
                                    : "text-[#00563E]"
                                }
                              >
                                {item.label}
                              </span>
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pl-6">
                              <input
                                type="date"
                                disabled={!canEdit}
                                title="Scheduled Date"
                                value={item.scheduled_date ? item.scheduled_date.slice(0, 10) : ""}
                                onChange={(e) =>
                                  updateSopItemField(item.id, "scheduled_date", e.target.value)
                                }
                                className="rounded-lg border border-[#00563E]/15 px-2 py-1 text-xs"
                              />
                              <input
                                type="date"
                                disabled={!canEdit}
                                title="Reminder Date"
                                value={item.reminder_date ? item.reminder_date.slice(0, 10) : ""}
                                onChange={(e) =>
                                  updateSopItemField(item.id, "reminder_date", e.target.value)
                                }
                                className="rounded-lg border border-[#00563E]/15 px-2 py-1 text-xs"
                              />
                              <input
                                type="text"
                                disabled={!canEdit}
                                placeholder="Documentation / notes..."
                                value={item.notes || ""}
                                onChange={(e) =>
                                  updateSopItemField(item.id, "notes", e.target.value)
                                }
                                className="rounded-lg border border-[#00563E]/15 px-2 py-1 text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : activeTab === "swot" ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ["strengths", "Strengths"],
                      ["weaknesses", "Weaknesses"],
                      ["opportunities", "Opportunities"],
                      ["threats", "Threats"],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold mb-1">{label}</label>
                      <textarea
                        rows={3}
                        disabled={!canEdit}
                        value={selectedClient.swot?.[key] || ""}
                        onChange={(e) =>
                          setSelectedClient({
                            ...selectedClient,
                            swot: { ...selectedClient.swot, [key]: e.target.value },
                          })
                        }
                        className="w-full rounded-xl border border-[#00563E]/20 bg-white p-2.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Requirement Analysis &amp; Documentation (DOC)
                  </label>
                  <textarea
                    rows={4}
                    disabled={!canEdit}
                    value={selectedClient.swot?.doc_notes || ""}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        swot: { ...selectedClient.swot, doc_notes: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-[#00563E]/20 bg-white p-3 text-sm"
                  />
                </div>

                {canEdit && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      patchClient(selectedClient.id, { swot: selectedClient.swot })
                    }
                    className="rounded-full bg-[#277F53] text-white px-5 py-2 text-xs font-semibold"
                  >
                    Save SWOT &amp; DOC Notes
                  </button>
                )}

                <div className="border-t border-[#00563E]/15 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg font-bold">
                      Documentation &amp; Attachments
                    </h3>
                    {canEdit && (
                      <label className="inline-flex items-center gap-1.5 rounded-full border border-[#00563E]/25 px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-white">
                        <Upload size={13} />
                        {uploadingDoc ? "Uploading..." : "Upload Document"}
                        <input
                          type="file"
                          onChange={handleDocumentUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  {(selectedClient.documents || []).length === 0 ? (
                    <p className="text-xs text-[#2B5949]">No attachments uploaded yet.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {selectedClient.documents.map((doc) => (
                        <li
                          key={doc.id}
                          className="flex items-center justify-between rounded-xl bg-white/80 border border-[#00563E]/10 px-3 py-2"
                        >
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium underline text-[#00563E]"
                          >
                            {doc.name}
                          </a>
                          <span className="text-[#2B5949]">
                            {new Date(doc.uploaded_at).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : activeTab === "finance" ? (
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#EFE7D3]/70 p-3.5 border border-[#00563E]/15">
                    <p className="text-[11px] uppercase text-[#2B5949]">Confirmed Value</p>
                    <p className="font-heading text-xl font-bold">{formatInr(clientTotalValue)}</p>
                  </div>
                  <div className="rounded-xl bg-[#00563E] text-white p-3.5">
                    <p className="text-[11px] uppercase text-[#FAF3E3]/75">Paid</p>
                    <p className="font-heading text-xl font-bold">{formatInr(clientPaid)}</p>
                  </div>
                  <div className="rounded-xl bg-[#EFE7D3]/70 p-3.5 border border-[#00563E]/15">
                    <p className="text-[11px] uppercase text-[#2B5949]">Outstanding</p>
                    <p className="font-heading text-xl font-bold">{formatInr(clientOutstanding)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading text-lg font-bold mb-2">Client Projects</h3>
                  {projects.length === 0 ? (
                    <p className="text-xs text-[#2B5949]">
                      No projects added yet—create them in the Operations module.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {projects.map((p) => (
                        <div
                          key={p.id}
                          className="rounded-xl bg-white/80 border border-[#00563E]/10 p-3 flex justify-between text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#00563E]">{p.title}</p>
                            <p className="text-[#2B5949]">
                              {p.department} · {p.status} · Revisions {p.revisions_used}/{p.max_revisions}
                            </p>
                          </div>
                          <span className="font-semibold">{formatInr(p.project_value)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {canEdit && (
                  <form
                    onSubmit={recordPayment}
                    className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-4 space-y-3"
                  >
                    <h3 className="font-heading text-base font-bold">Record Payment</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="number"
                        required
                        min="1"
                        placeholder="Amount (INR)"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={payType}
                        onChange={(e) =>
                          setPayType(e.target.value as ClientPaymentRecord["payment_type"])
                        }
                        className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      >
                        <option value="advance_50">50% Advance Payment</option>
                        <option value="milestone">Milestone Payment</option>
                        <option value="final">Final Payment</option>
                        <option value="other">Other</option>
                      </select>
                      <select
                        value={payStatus}
                        onChange={(e) =>
                          setPayStatus(e.target.value as "received" | "pending")
                        }
                        className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      >
                        <option value="received">Received</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        placeholder="Reference / UTR / Note"
                        value={payNote}
                        onChange={(e) => setPayNote(e.target.value)}
                        className="flex-1 rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-full bg-[#277F53] text-white px-4 py-2 text-xs font-semibold"
                      >
                        Add Payment
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  <h3 className="font-heading text-lg font-bold">Payment Ledger</h3>
                  {payments.length === 0 ? (
                    <p className="text-xs text-[#2B5949]">No payments recorded yet.</p>
                  ) : (
                    payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="rounded-xl bg-white/80 border border-[#00563E]/10 p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-semibold">{formatInr(pay.amount)}</span>{" "}
                          <span className="text-[#2B5949]">
                            · {pay.payment_type} · {pay.status}
                          </span>
                          {pay.reference_note && (
                            <p className="text-[#2B5949]">{pay.reference_note}</p>
                          )}
                        </div>
                        <span className="text-[#2B5949]">
                          {new Date(pay.paid_at || pay.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {canEdit && (
                  <form
                    onSubmit={addCommunication}
                    className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-4 space-y-3"
                  >
                    <h3 className="font-heading text-base font-bold">
                      Log Meeting / Two-Day Call / Shoot
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={commType}
                        onChange={(e) =>
                          setCommType(
                            e.target.value as ClientCommunicationRecord["entry_type"]
                          )
                        }
                        className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      >
                        <option value="meeting">Online / Offline Meeting</option>
                        <option value="internal_meeting">Internal Meeting</option>
                        <option value="two_day_call">Two-Day Call</option>
                        <option value="shoot">Shoot Schedule</option>
                        <option value="call">Phone Call</option>
                        <option value="email">Email</option>
                        <option value="note">General Note</option>
                      </select>
                      <input
                        type="datetime-local"
                        value={commScheduledAt}
                        onChange={(e) => setCommScheduledAt(e.target.value)}
                        className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        required
                        placeholder="Discussion summary, agenda, or next steps..."
                        value={commSummary}
                        onChange={(e) => setCommSummary(e.target.value)}
                        className="flex-1 rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-full bg-[#277F53] text-white px-4 py-2 text-xs font-semibold"
                      >
                        Log
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {comms.length === 0 ? (
                    <p className="text-xs text-[#2B5949]">No communication logs yet.</p>
                  ) : (
                    comms.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl bg-white/80 border border-[#00563E]/10 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between text-[#2B5949]">
                          <span className="uppercase font-semibold">{entry.entry_type}</span>
                          <span>{new Date(entry.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-[#00563E]">{entry.summary}</p>
                        {entry.scheduled_at && (
                          <p className="text-[#277F53] flex items-center gap-1">
                            <CheckCircle2 size={12} /> Scheduled:{" "}
                            {new Date(entry.scheduled_at).toLocaleString()}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manual Client Creation Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={createClient}
            className="w-full max-w-xl rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">Add Client Directly</h2>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Contact Name *"
                value={newContactName}
                onChange={(e) => setNewContactName(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                placeholder="Company / Organization"
                value={newCompanyName}
                onChange={(e) => setNewCompanyName(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                type="email"
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                placeholder="Phone"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                placeholder="City / Location"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                placeholder="Industry"
                value={newIndustry}
                onChange={(e) => setNewIndustry(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <select
                value={newSource}
                onChange={(e) =>
                  setNewSource(
                    e.target.value as "manual" | "referral" | "outreach" | "inbound"
                  )
                }
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="manual">Manual Entry</option>
                <option value="referral">Client Referral</option>
                <option value="outreach">Direct Outreach</option>
                <option value="inbound">Inbound</option>
              </select>
              <select
                value={newRm}
                onChange={(e) => setNewRm(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="">Relationship Manager (default: you)</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3 text-xs">
              <span className="font-semibold">Services Acquired:</span>
              {["Technology", "Design", "Media"].map((svc) => (
                <label key={svc} className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={newServices.includes(svc)}
                    onChange={() =>
                      setNewServices((prev) =>
                        prev.includes(svc)
                          ? prev.filter((s) => s !== svc)
                          : [...prev, svc]
                      )
                    }
                  />
                  {svc}
                </label>
              ))}
            </div>

            <textarea
              rows={2}
              placeholder="Notes / Onboarding Context"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white p-3 text-sm"
            />

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E]"
            >
              {saving ? "Creating Client..." : "Create Client Profile"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

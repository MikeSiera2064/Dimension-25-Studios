"use client";

import { useState } from "react";
import {
  ProjectRecord,
  ProjectStatus,
  PublicationStatus,
  SystemRole,
} from "@/lib/types";
import {
  canEditPortfolio,
  canPublishPortfolio,
  isCtoAdmin,
} from "@/lib/rbac";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Plus, Upload, X, AlertCircle, Trash2 } from "lucide-react";

const EMPTY_PROJECT = {
  title: "",
  slug: "",
  client_name: "",
  show_client_name: false,
  industry: "",
  year: "2026",
  divisions: ["Technology"],
  services: [] as string[],
  publication_status: "draft" as PublicationStatus,
  project_status: "completed" as ProjectStatus,
  summary: "",
  challenge: "",
  approach: "",
  deliverablesText: "",
  resultsText: "",
  cover_url: "",
  cover_alt: "",
  video_url: "",
  live_url: "",
  rights_confirmed: false,
  featured: false,
  sort_order: 10,
  seo_title: "",
  seo_description: "",
};

export default function PortfolioManagerClient({
  initialProjects,
  currentRole,
}: {
  initialProjects: ProjectRecord[];
  currentRole: SystemRole;
}) {
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canEdit = canEditPortfolio(currentRole);
  const canPublish = canPublishPortfolio(currentRole);
  const isCto = isCtoAdmin(currentRole);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setError(null);
    setShowModal(true);
  }

  function openEdit(p: ProjectRecord) {
    setEditingId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      client_name: p.client_name || "",
      show_client_name: p.show_client_name,
      industry: p.industry || "",
      year: p.year || "",
      divisions: p.divisions || [],
      services: p.services || [],
      publication_status: p.publication_status,
      project_status: p.project_status,
      summary: p.summary,
      challenge: p.challenge || "",
      approach: p.approach || "",
      deliverablesText: (p.deliverables || []).join("\n"),
      resultsText: (p.results || []).join("\n"),
      cover_url: p.cover_url || "",
      cover_alt: p.cover_alt || "",
      video_url: p.video_url || "",
      live_url: p.live_url || "",
      rights_confirmed: p.rights_confirmed,
      featured: p.featured,
      sort_order: p.sort_order ?? 10,
      seo_title: p.seo_title || "",
      seo_description: p.seo_description || "",
    });
    setError(null);
    setShowModal(true);
  }

  function toggleDivision(div: string) {
    setForm((prev) => ({
      ...prev,
      divisions: prev.divisions.includes(div)
        ? prev.divisions.filter((d) => d !== div)
        : [...prev.divisions, div],
    }));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `portfolio/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("d25-media")
        .upload(filePath, file, { upsert: false });
      if (upErr) {
        setError(upErr.message);
        return;
      }
      const { data } = supabase.storage.from("d25-media").getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, cover_url: data.publicUrl }));
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || saving) return;
    setSaving(true);
    setError(null);

    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        client_name: form.client_name,
        show_client_name: form.show_client_name,
        industry: form.industry,
        year: form.year,
        divisions: form.divisions,
        services: form.services,
        publication_status: form.publication_status,
        project_status: form.project_status,
        summary: form.summary,
        challenge: form.challenge,
        approach: form.approach,
        deliverables: form.deliverablesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        results: form.resultsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        cover_url: form.cover_url,
        cover_alt: form.cover_alt,
        video_url: form.video_url,
        live_url: form.live_url,
        rights_confirmed: form.rights_confirmed,
        featured: form.featured,
        sort_order: Number(form.sort_order),
        seo_title: form.seo_title,
        seo_description: form.seo_description,
      };

      const url = editingId
        ? `/api/admin/projects/${editingId}`
        : "/api/admin/projects";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save project");
        return;
      }

      if (editingId) {
        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? data.project : p))
        );
      } else {
        setProjects((prev) => [data.project, ...prev]);
      }
      setShowModal(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project permanently?")) return;
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setShowModal(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#00563E]">
            Portfolio &amp; Case Study CMS
          </h1>
          <p className="text-sm text-[#2B5949]">
            Projects appear publicly only when published by CTO/CEO and marked with confirmed client/media rights.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-5 py-2.5 text-xs font-semibold hover:bg-[#00563E]"
          >
            <Plus size={15} />
            New Case Study
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => openEdit(p)}
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 cursor-pointer hover:bg-[#FAF3E3] transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                <span
                  className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                    p.publication_status === "published" && p.rights_confirmed
                      ? "bg-[#277F53] text-white"
                      : "bg-[#00563E]/10 text-[#00563E]"
                  }`}
                >
                  {p.publication_status}
                </span>
                <span className="text-[11px] uppercase px-2.5 py-0.5 rounded-full border border-[#00563E]/20">
                  {p.project_status}
                </span>
                {p.featured && (
                  <span className="text-[11px] uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    Featured
                  </span>
                )}
              </div>

              <h2 className="font-heading text-xl font-bold text-[#00563E] mb-1">
                {p.title}
              </h2>
              <p className="text-xs text-[#2B5949] mb-3">
                {p.divisions.join(" · ") || "No division"}
                {p.rights_confirmed ? " · Rights Confirmed" : " · Rights Pending"}
              </p>
              <p className="text-xs text-[#2B5949] line-clamp-3">{p.summary}</p>
            </div>

            <p className="mt-4 pt-3 border-t border-[#00563E]/10 text-xs font-mono text-[#2B5949]">
              /work/{p.slug}
            </p>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-5 shadow-xl"
          >
            <div className="flex justify-between items-center border-b border-[#00563E]/15 pb-3">
              <h2 className="font-heading text-2xl font-bold">
                {editingId ? "Edit Case Study" : "New Case Study"}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Project Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title,
                      slug:
                        editingId || prev.slug
                          ? prev.slug
                          : title
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/^-|-$/g, ""),
                    }));
                  }}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">URL Slug *</label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Client Name</label>
                <input
                  value={form.client_name}
                  onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Industry</label>
                  <input
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Year</label>
                  <input
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <span className="text-xs font-semibold">Divisions:</span>
              {["Technology", "Design", "Media"].map((div) => (
                <label key={div} className="inline-flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={form.divisions.includes(div)}
                    onChange={() => toggleDivision(div)}
                  />
                  {div}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Publication Status
                </label>
                <select
                  value={form.publication_status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      publication_status: e.target.value as PublicationStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published" disabled={!canPublish}>
                    Published {canPublish ? "" : "(CTO/CEO only)"}
                  </option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Project Type</label>
                <select
                  value={form.project_status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      project_status: e.target.value as ProjectStatus,
                    })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="completed">Completed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="concept">Concept</option>
                  <option value="prototype">Prototype</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Sort Order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({ ...form, sort_order: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Summary *</label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Business Challenge
                </label>
                <textarea
                  rows={3}
                  value={form.challenge}
                  onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Approach &amp; Solution
                </label>
                <textarea
                  rows={3}
                  value={form.approach}
                  onChange={(e) => setForm({ ...form, approach: e.target.value })}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.deliverablesText}
                  onChange={(e) =>
                    setForm({ ...form, deliverablesText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Verified Results (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.resultsText}
                  onChange={(e) =>
                    setForm({ ...form, resultsText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Cover Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    value={form.cover_url}
                    onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
                    placeholder="/asset.jpeg or https://..."
                    className="flex-1 rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                  />
                  <label className="inline-flex items-center gap-1 rounded-xl border border-[#00563E]/25 px-3 py-2 text-xs font-semibold cursor-pointer hover:bg-white">
                    <Upload size={14} />
                    {uploading ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Cover Alt Text
                </label>
                <input
                  value={form.cover_alt}
                  onChange={(e) => setForm({ ...form, cover_alt: e.target.value })}
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs pt-1">
              <label className="inline-flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={form.rights_confirmed}
                  onChange={(e) =>
                    setForm({ ...form, rights_confirmed: e.target.checked })
                  }
                />
                Client &amp; media usage rights confirmed
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.show_client_name}
                  onChange={(e) =>
                    setForm({ ...form, show_client_name: e.target.checked })
                  }
                />
                Display client name publicly
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Feature on Homepage
              </label>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#00563E]/15">
              {editingId && isCto ? (
                <button
                  type="button"
                  onClick={() => handleDelete(editingId)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900"
                >
                  <Trash2 size={14} />
                  Delete (CTO Only)
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                disabled={!canEdit || saving}
                className="rounded-full bg-[#277F53] text-white px-6 py-2.5 text-sm font-semibold hover:bg-[#00563E] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Case Study"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  ServiceCmsRecord,
  SystemRole,
  TestimonialRecord,
} from "@/lib/types";
import {
  canManageServices,
  canManageTestimonials,
  canPublishPortfolio,
} from "@/lib/rbac";
import { Plus, AlertCircle } from "lucide-react";

export default function ContentManagerClient({
  initialServices,
  initialTestimonials,
  currentRole,
}: {
  initialServices: ServiceCmsRecord[];
  initialTestimonials: TestimonialRecord[];
  currentRole: SystemRole;
}) {
  const [services, setServices] = useState<ServiceCmsRecord[]>(initialServices);
  const [testimonials, setTestimonials] =
    useState<TestimonialRecord[]>(initialTestimonials);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New testimonial
  const [quote, setQuote] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isApproved, setIsApproved] = useState(false);

  const allowServices = canManageServices(currentRole);
  const allowTestimonials = canManageTestimonials(currentRole);
  const allowPublish = canPublishPortfolio(currentRole);

  async function saveService(svc: ServiceCmsRecord) {
    setSavingId(svc.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svc),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update service");
        return;
      }
      setServices((prev) =>
        prev.map((item) => (item.id === svc.id ? data.service : item))
      );
    } finally {
      setSavingId(null);
    }
  }

  async function createTestimonial(e: React.FormEvent) {
    e.preventDefault();
    setSavingId("new-testimonial");
    setError(null);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote,
          author_name: authorName,
          author_role: authorRole,
          company_name: companyName,
          is_approved: isApproved,
          is_published: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add testimonial");
        return;
      }
      setTestimonials((prev) => [...prev, data.testimonial]);
      setQuote("");
      setAuthorName("");
      setAuthorRole("");
      setCompanyName("");
      setIsApproved(false);
    } finally {
      setSavingId(null);
    }
  }

  async function toggleTestimonialPublish(t: TestimonialRecord) {
    setSavingId(t.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...t,
          is_published: !t.is_published,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update testimonial");
        return;
      }
      setTestimonials((prev) =>
        prev.map((item) => (item.id === t.id ? data.testimonial : item))
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-10 max-w-5xl">
      <header>
        <h1 className="font-heading text-3xl font-bold text-[#00563E]">
          Services &amp; Verified Testimonials
        </h1>
        <p className="text-sm text-[#2B5949]">
          Manage D25 division copy and client-approved testimonials.
        </p>
      </header>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Services CMS */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-[#00563E]">
          Core Divisions
        </h2>
        {services.map((svc) => (
          <div
            key={svc.id}
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-heading text-xl font-bold text-[#00563E]">
                {svc.title}
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  disabled={!allowServices}
                  checked={svc.is_enabled}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((item) =>
                        item.id === svc.id
                          ? { ...item, is_enabled: e.target.checked }
                          : item
                      )
                    )
                  }
                />
                Enabled on Public Website
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Positioning Line
                </label>
                <input
                  disabled={!allowServices}
                  value={svc.positioning}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((item) =>
                        item.id === svc.id
                          ? { ...item, positioning: e.target.value }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Short Description
                </label>
                <input
                  disabled={!allowServices}
                  value={svc.short_description}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((item) =>
                        item.id === svc.id
                          ? { ...item, short_description: e.target.value }
                          : item
                      )
                    )
                  }
                  className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Full Overview
              </label>
              <textarea
                rows={2}
                disabled={!allowServices}
                value={svc.full_description}
                onChange={(e) =>
                  setServices((prev) =>
                    prev.map((item) =>
                      item.id === svc.id
                        ? { ...item, full_description: e.target.value }
                        : item
                    )
                  )
                }
                className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
            </div>

            {allowServices && (
              <button
                type="button"
                disabled={savingId === svc.id}
                onClick={() => saveService(svc)}
                className="rounded-full bg-[#277F53] text-white px-5 py-2 text-xs font-semibold hover:bg-[#00563E]"
              >
                {savingId === svc.id ? "Saving..." : `Save ${svc.title}`}
              </button>
            )}
          </div>
        ))}
      </section>

      {/* Testimonials */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-bold text-[#00563E]">
          Client Testimonials
        </h2>

        {allowTestimonials && (
          <form
            onSubmit={createTestimonial}
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 space-y-4"
          >
            <h3 className="font-heading text-lg font-bold">Add Verified Testimonial</h3>
            <textarea
              required
              rows={2}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Client quote..."
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Client Name *"
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="Role / Designation"
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company"
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={isApproved}
                onChange={(e) => setIsApproved(e.target.checked)}
              />
              Client permission explicitly verified
            </label>
            <div>
              <button
                type="submit"
                disabled={savingId === "new-testimonial"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-5 py-2 text-xs font-semibold hover:bg-[#00563E]"
              >
                <Plus size={14} />
                Add Testimonial
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-sm text-[#00563E] mb-2">&ldquo;{t.quote}&rdquo;</p>
                <p className="text-xs font-semibold text-[#00563E]">
                  {t.author_name}{" "}
                  <span className="font-normal text-[#2B5949]">
                    {[t.author_role, t.company_name].filter(Boolean).join(" · ")}
                  </span>
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#00563E]/10 text-xs">
                <span>
                  {t.is_approved ? "Client Approved" : "Approval Pending"} ·{" "}
                  <strong>{t.is_published ? "Published" : "Hidden"}</strong>
                </span>
                {allowPublish && (
                  <button
                    type="button"
                    disabled={savingId === t.id}
                    onClick={() => toggleTestimonialPublish(t)}
                    className="font-semibold text-[#277F53] hover:text-[#00563E]"
                  >
                    {t.is_published ? "Unpublish" : "Publish"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

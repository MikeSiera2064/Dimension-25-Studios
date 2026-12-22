"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/data/site";
import { industriesData } from "@/data/industries";

const SERVICE_OPTIONS = [
  { id: "Technology", label: "D25 Technology", desc: "Websites, portals, apps, scoped AI" },
  { id: "Design", label: "D25 Design", desc: "Brand identity, UI/UX, collaterals" },
  { id: "Media", label: "D25 Media", desc: "Photography, films, reels, 3D" },
  { id: "Not Sure", label: "Not Sure Yet", desc: "Help us recommend the right mix" },
];

function mapServiceQueryToOption(param: string | null): string[] {
  if (!param) return [];
  const lower = param.toLowerCase();
  if (lower.includes("tech") || lower.includes("web")) return ["Technology"];
  if (lower.includes("design") || lower.includes("brand")) return ["Design"];
  if (lower.includes("media") || lower.includes("concept")) return ["Media"];
  return [];
}

export default function StartProjectForm() {
  const searchParams = useSearchParams();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [services, setServices] = useState<string[]>(() =>
    mapServiceQueryToOption(searchParams.get("service"))
  );
  const [industry, setIndustry] = useState(() => searchParams.get("industry") || "");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [projectDetails, setProjectDetails] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [contactPreference, setContactPreference] = useState("Email");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  const toggleService = (id: string) => {
    setServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMsg("Please provide at least an email address or a phone number.");
      return;
    }
    if (projectDetails.trim().length < 10) {
      setErrorMsg("Please share at least a brief overview of your project goals.");
      return;
    }
    if (!privacyAccepted) {
      setErrorMsg("Please acknowledge the Privacy Policy before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          company,
          location,
          services,
          industry,
          referenceUrl,
          projectDetails,
          budget,
          timeline,
          contactPreference,
          websiteTrap,
          sourcePage: "/start-a-project",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Unable to submit your project brief. Please try again.");
      } else {
        setSubmittedLeadId(data.leadId || "Received");
      }
    } catch {
      setErrorMsg(
        `Network error while sending your brief. You can email us directly at ${siteConfig.contact.email}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedLeadId) {
    return (
      <div
        role="status"
        className="max-w-2xl mx-auto bg-secondary/45 border border-primary/40 p-8 md:p-12 rounded-3xl text-center"
      >
        <div className="w-16 h-16 bg-primary/15 rounded-full flex items-center justify-center mx-auto mb-5 text-primary">
          <CheckCircle2 size={32} />
        </div>
        <h2 className="font-heading text-3xl font-bold text-foreground mb-3">
          Project Brief Received
        </h2>
        <p className="text-muted text-base md:text-lg mb-4 leading-relaxed">
          Thank you, {fullName}. Your inquiry has been logged under reference{" "}
          <span className="font-semibold text-foreground">{submittedLeadId}</span>.
        </p>
        <p className="text-sm text-muted mb-8">
          Need to share files or speak sooner? Email{" "}
          <a href={`mailto:${siteConfig.contact.email}`} className="text-primary font-semibold underline">
            {siteConfig.contact.email}
          </a>{" "}
          or call{" "}
          <a href={siteConfig.contact.phoneHref} className="text-primary font-semibold underline">
            {siteConfig.contact.phoneDisplay}
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedLeadId(null);
            setFullName("");
            setEmail("");
            setPhone("");
            setCompany("");
            setLocation("");
            setServices([]);
            setIndustry("");
            setReferenceUrl("");
            setProjectDetails("");
            setBudget("");
            setTimeline("");
            setPrivacyAccepted(false);
          }}
          className="text-sm font-semibold text-primary hover:text-foreground transition-colors"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-secondary/40 border border-foreground/15 p-6 sm:p-8 md:p-12 rounded-3xl">
      <form onSubmit={handleSubmit} className="space-y-10" noValidate>
        {/* Honeypot */}
        <input
          type="text"
          name="websiteTrap"
          value={websiteTrap}
          onChange={(e) => setWebsiteTrap(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {errorMsg}
          </div>
        )}

        {/* 1. Contact Details */}
        <fieldset className="space-y-5">
          <legend className="font-heading text-2xl font-bold text-foreground pb-2 border-b border-foreground/15 w-full">
            1. Contact Information
          </legend>
          <p className="text-xs text-muted">
            Provide your name and at least one contact method (email or phone/WhatsApp).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="brief-name" className="text-sm font-medium text-foreground block">
                Full Name *
              </label>
              <input
                id="brief-name"
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-company" className="text-sm font-medium text-foreground block">
                Company / Organization
              </label>
              <input
                id="brief-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="Optional"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-email" className="text-sm font-medium text-foreground block">
                Email Address
              </label>
              <input
                id="brief-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="name@company.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-phone" className="text-sm font-medium text-foreground block">
                Phone / WhatsApp
              </label>
              <input
                id="brief-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="+91 98XXX XXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-location" className="text-sm font-medium text-foreground block">
                City / Location
              </label>
              <input
                id="brief-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="e.g. Nashik, Mumbai, Pune"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-pref" className="text-sm font-medium text-foreground block">
                Preferred Contact Channel
              </label>
              <select
                id="brief-pref"
                value={contactPreference}
                onChange={(e) => setContactPreference(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground focus:border-primary focus:outline-none"
              >
                <option value="Email">Email</option>
                <option value="Phone">Phone Call</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>
          </div>
        </fieldset>

        {/* 2. Services Required */}
        <fieldset className="space-y-4">
          <legend className="font-heading text-2xl font-bold text-foreground pb-2 border-b border-foreground/15 w-full">
            2. Disciplines Needed
          </legend>
          <p className="text-sm text-muted">Select all that apply.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICE_OPTIONS.map((option) => {
              const checked = services.includes(option.id);
              return (
                <label
                  key={option.id}
                  className={`cursor-pointer rounded-2xl border p-5 flex items-start gap-3.5 transition-colors ${
                    checked
                      ? "bg-primary/10 border-primary"
                      : "bg-background border-foreground/15 hover:border-foreground/35"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleService(option.id)}
                    className="mt-1 h-4 w-4 accent-primary rounded"
                  />
                  <span>
                    <span className="font-heading text-lg font-bold text-foreground block">
                      {option.label}
                    </span>
                    <span className="text-xs text-muted">{option.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* 3. Project Scope */}
        <fieldset className="space-y-5">
          <legend className="font-heading text-2xl font-bold text-foreground pb-2 border-b border-foreground/15 w-full">
            3. Project Scope &amp; Goals
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="brief-industry" className="text-sm font-medium text-foreground block">
                Industry
              </label>
              <select
                id="brief-industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">Select an industry (optional)</option>
                {industriesData.map((ind) => (
                  <option key={ind.slug} value={ind.name}>
                    {ind.name}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-url" className="text-sm font-medium text-foreground block">
                Existing Website or Reference Link
              </label>
              <input
                id="brief-url"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                placeholder="https://example.com (optional)"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-budget" className="text-sm font-medium text-foreground block">
                Estimated Budget (INR)
              </label>
              <select
                id="brief-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">Prefer to discuss / Not sure</option>
                {siteConfig.budgetOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-timeline" className="text-sm font-medium text-foreground block">
                Target Timeline
              </label>
              <select
                id="brief-timeline"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground focus:border-primary focus:outline-none"
              >
                <option value="">Select timeline (optional)</option>
                {siteConfig.timelineOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brief-details" className="text-sm font-medium text-foreground block">
              Project Goals &amp; Requirements *
            </label>
            <textarea
              id="brief-details"
              required
              rows={5}
              value={projectDetails}
              onChange={(e) => setProjectDetails(e.target.value)}
              className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none resize-y"
              placeholder="Describe what you need to build, key challenges, and any deadlines or deliverables..."
            />
          </div>
        </fieldset>

        {/* Privacy & Submit */}
        <div className="space-y-5 pt-2 border-t border-foreground/15">
          <label className="flex items-start gap-3 cursor-pointer text-sm text-muted">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary rounded shrink-0"
            />
            <span>
              I acknowledge that my inquiry details will be used by Dimension TwentyFive Studios to respond to this request, in line with the{" "}
              <Link href="/privacy-policy" className="text-primary font-semibold underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto bg-primary text-white px-9 py-4 rounded-full font-semibold inline-flex items-center justify-center gap-2 hover:bg-foreground transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting Brief..." : "Submit Project Brief"}
            {!isSubmitting && <ArrowRight size={18} />}
          </button>
        </div>
      </form>
    </div>
  );
}

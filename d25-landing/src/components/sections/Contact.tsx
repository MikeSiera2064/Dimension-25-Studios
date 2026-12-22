"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/data/site";

export default function Contact() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [projectDetails, setProjectDetails] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMsg("Please provide an email address or phone number.");
      return;
    }
    if (projectDetails.trim().length < 10) {
      setErrorMsg("Please share a short summary of what you are looking to build.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          services: service ? [service] : [],
          projectDetails,
          websiteTrap,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Unable to send your message. Please try again.");
      } else {
        setLeadId(data.leadId || "Received");
        setFullName("");
        setEmail("");
        setPhone("");
        setService("");
        setProjectDetails("");
      }
    } catch {
      setErrorMsg(
        `Network error while sending your message. You can email us directly at ${siteConfig.contact.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28 bg-background border-t border-foreground/10">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Closing CTA & Verified Contact Info */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Start a Conversation
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-5 leading-[1.1]">
              Let&apos;s build something that matters.
            </h2>
            <p className="text-base md:text-lg text-muted mb-8 leading-relaxed">
              Tell us what you&apos;re working on. We&apos;ll discuss the right approach for your business.
            </p>

            <div className="mb-10">
              <Link
                href="/start-a-project"
                className="inline-flex items-center gap-2 bg-primary text-white px-7 py-3.5 rounded-full font-semibold hover:bg-foreground transition-colors"
              >
                Open Full Project Brief
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="space-y-5 pt-6 border-t border-foreground/10">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary shrink-0">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted font-semibold">Email</p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-foreground font-medium hover:text-primary transition-colors"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary shrink-0">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                    Phone / WhatsApp
                  </p>
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="text-foreground font-medium hover:text-primary transition-colors"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted font-semibold">
                    Coverage
                  </p>
                  <p className="text-foreground font-medium">{siteConfig.contact.serviceRegions}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Compact Quick Inquiry */}
          <div className="lg:col-span-7 bg-secondary/45 border border-foreground/15 p-6 sm:p-8 md:p-10 rounded-3xl">
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Quick Inquiry
            </h3>
            <p className="text-sm text-muted mb-7">
              Prefer a structured brief with budget and timeline options?{" "}
              <Link href="/start-a-project" className="text-primary font-semibold underline">
                Use the Start a Project form
              </Link>
              .
            </p>

            {leadId ? (
              <div
                role="status"
                className="rounded-2xl bg-background border border-primary/40 p-8 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-primary/15 text-primary flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={28} />
                </div>
                <h4 className="font-heading text-2xl font-bold text-foreground mb-2">
                  Inquiry Received
                </h4>
                <p className="text-sm text-muted mb-4">
                  Reference ID: <span className="font-semibold text-foreground">{leadId}</span>. Our team will review your details and follow up soon.
                </p>
                <button
                  type="button"
                  onClick={() => setLeadId(null)}
                  className="text-sm font-semibold text-primary hover:text-foreground transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="quick-name" className="text-sm font-medium text-foreground block">
                      Full Name *
                    </label>
                    <input
                      id="quick-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                      placeholder="Aarav Kulkarni"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="quick-service" className="text-sm font-medium text-foreground block">
                      Discipline
                    </label>
                    <select
                      id="quick-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground focus:border-primary focus:outline-none"
                    >
                      <option value="">Not sure yet</option>
                      <option value="Technology">D25 Technology (Web / AI / Systems)</option>
                      <option value="Design">D25 Design (Brand / UI / Collateral)</option>
                      <option value="Media">D25 Media (Video / Photo / 3D)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="quick-email" className="text-sm font-medium text-foreground block">
                      Email Address
                    </label>
                    <input
                      id="quick-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                      placeholder="name@company.com"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="quick-phone" className="text-sm font-medium text-foreground block">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="quick-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none"
                      placeholder="+91 98XXX XXXXX"
                    />
                  </div>
                </div>

                <p className="text-xs text-muted">
                  Please provide at least an email address or phone number.
                </p>

                <div className="space-y-1.5">
                  <label htmlFor="quick-details" className="text-sm font-medium text-foreground block">
                    Project Summary *
                  </label>
                  <textarea
                    id="quick-details"
                    rows={4}
                    required
                    value={projectDetails}
                    onChange={(e) => setProjectDetails(e.target.value)}
                    className="w-full bg-background border border-foreground/20 rounded-xl px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-primary focus:outline-none resize-y"
                    placeholder="What are you building, and what outcome would you like to achieve?"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary text-white px-8 py-3.5 rounded-full font-semibold inline-flex items-center justify-center gap-2 hover:bg-foreground transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Sending..." : "Send Inquiry"}
                    {!submitting && <ArrowRight size={18} />}
                  </button>
                  <p className="text-xs text-muted">
                    By submitting, you acknowledge our{" "}
                    <Link href="/privacy-policy" className="underline hover:text-foreground">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

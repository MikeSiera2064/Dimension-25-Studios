import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { ServiceData } from "@/data/services";

export default function ServiceClientPage({ service }: { service: ServiceData }) {
  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-6 md:px-12">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          All Services
        </Link>

        {/* Header */}
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            {service.shortLabel}
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-5 leading-[1.08]">
            {service.title}
          </h1>
          <p className="text-lg md:text-xl text-muted leading-relaxed mb-8">
            {service.overview}
          </p>
          <Link
            href={`/start-a-project?service=${service.slug}`}
            className="bg-primary text-white px-7 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-foreground transition-colors"
          >
            Start a {service.shortLabel} Project
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Outcomes */}
        <div className="rounded-3xl bg-dark-section text-dark-foreground p-7 md:p-10 mb-14">
          <h2 className="font-heading text-2xl font-bold text-white mb-5">
            What this delivers for your business
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {service.outcomes.map((outcome) => (
              <div key={outcome} className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary shrink-0 mt-0.5" />
                <p className="text-sm md:text-base text-dark-foreground/90 leading-relaxed">
                  {outcome}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Offerings & Deliverables */}
        <div className="mb-14">
          <h2 className="font-heading text-3xl font-bold text-foreground mb-8">
            Offerings &amp; Deliverables
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {service.offerings.map((offering) => (
              <div
                key={offering.title}
                className="rounded-2xl border border-foreground/15 bg-secondary/40 p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                    {offering.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {offering.deliverables}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scope & Feasibility Note */}
        <div className="rounded-2xl border border-foreground/15 bg-secondary/50 p-6 md:p-8 mb-14">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Scope &amp; Delivery Approach
          </h2>
          <p className="text-sm md:text-base text-muted leading-relaxed">
            {service.scopeNote}
          </p>
        </div>

        {/* FAQs */}
        <div className="mb-14">
          <h2 className="font-heading text-3xl font-bold text-foreground mb-6">
            Common Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {service.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-foreground/15 bg-background p-6"
              >
                <h3 className="font-heading text-lg font-bold text-foreground mb-2">
                  {faq.question}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="rounded-3xl border border-foreground/15 bg-secondary/45 p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-2">
              Ready to scope your project?
            </h2>
            <p className="text-muted">
              Share your goals and we will propose a clear approach for {service.shortLabel}.
            </p>
          </div>
          <Link
            href={`/start-a-project?service=${service.slug}`}
            className="bg-primary text-white px-7 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-foreground transition-colors self-start md:self-auto shrink-0"
          >
            Start a Project
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}

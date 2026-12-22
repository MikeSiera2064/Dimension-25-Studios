import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { industriesData } from "@/data/industries";

export default function IndustriesPreview() {
  const highlighted = industriesData.slice(0, 4);

  return (
    <section id="industries" className="py-20 md:py-28 bg-secondary/40 border-y border-foreground/10">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Industries We Serve
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              Practical solutions built for real business workflows.
            </h2>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              We partner with ambitious businesses across Nashik, Mumbai, Pune, and beyond—translating technology, design, and media into measurable operational clarity.
            </p>
          </div>
          <Link
            href="/industries"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-foreground/25 text-foreground font-semibold text-sm hover:bg-foreground hover:text-background transition-colors self-start md:self-auto shrink-0"
          >
            Explore All Industries
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highlighted.map((industry) => (
            <div
              key={industry.slug}
              className="rounded-2xl bg-background border border-foreground/15 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {industry.divisions.map((div) => (
                    <span
                      key={div}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-secondary text-foreground"
                    >
                      {div}
                    </span>
                  ))}
                </div>
                <h3 className="font-heading text-2xl font-bold text-foreground mb-2">
                  {industry.name}
                </h3>
                <p className="text-sm md:text-base text-muted leading-relaxed mb-5">
                  {industry.summary}
                </p>
              </div>

              <Link
                href={`/start-a-project?industry=${encodeURIComponent(industry.name)}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-foreground transition-colors"
              >
                Discuss a {industry.name.toLowerCase()} solution
                <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/site";

const studioPillars = [
  {
    title: "Aligned under one roof",
    desc: "Developers, designers, and visual storytellers collaborate from day one—no fragmented handoffs between separate vendors.",
  },
  {
    title: "Honest technical scoping",
    desc: "We recommend practical architectures and scope AI, automation, or 3D only where they create clear business value.",
  },
  {
    title: "Built to maintain",
    desc: "Clean codebases, structured brand systems, and documentation your team can actually rely on after launch.",
  },
];

export default function About() {
  return (
    <section id="about" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              The Studio
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-6 leading-[1.12]">
              Creative thinking and practical engineering in the same conversation.
            </h2>
            <p className="text-base md:text-lg text-muted leading-relaxed mb-8">
              {siteConfig.studioIntro}
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-semibold text-sm hover:bg-primary transition-colors"
            >
              Meet the Studio
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {studioPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-foreground/15 bg-secondary/45 p-6"
              >
                <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                  {pillar.title}
                </h3>
                <p className="text-sm md:text-base text-muted leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

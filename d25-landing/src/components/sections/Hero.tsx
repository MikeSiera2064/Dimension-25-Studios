import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Code2, Film, PenTool } from "lucide-react";
import { siteConfig } from "@/data/site";

const disciplineHighlights = [
  {
    label: "D25 Technology",
    summary: "Websites, portals & scoped AI systems",
    href: "/services/technology",
    icon: Code2,
  },
  {
    label: "D25 Design",
    summary: "Brand identity, UI/UX & collaterals",
    href: "/services/design",
    icon: PenTool,
  },
  {
    label: "D25 Media",
    summary: "Photography, films & 3D visuals",
    href: "/services/media",
    icon: Film,
  },
];

export default function Hero() {
  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden d25-grid-pattern border-b border-foreground/10">
      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* Left Content */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <p className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-foreground/20 bg-secondary/70 text-foreground text-xs sm:text-sm font-medium tracking-wide mb-6">
            <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            {siteConfig.positioning}
          </p>

          <h1 className="font-heading text-[clamp(2.75rem,5.5vw,5.25rem)] font-bold leading-[1.06] tracking-[-0.015em] text-foreground mb-6">
            {siteConfig.tagline}
          </h1>

          <p className="text-lg md:text-xl text-muted max-w-xl mb-9 leading-relaxed">
            {siteConfig.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              href="/start-a-project"
              className="bg-primary text-white px-7 py-3.5 rounded-full text-center font-semibold hover:bg-foreground transition-colors duration-200 inline-flex items-center justify-center gap-2"
            >
              Start a Project
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/work"
              className="px-7 py-3.5 rounded-full text-center font-semibold border border-foreground/25 text-foreground hover:bg-foreground hover:text-background transition-colors duration-200"
            >
              Explore Work
            </Link>
          </div>

          <p className="mt-8 text-xs sm:text-sm text-muted">
            Serving businesses in {siteConfig.contact.serviceRegions}
          </p>
        </div>

        {/* Right Content: D25 Brand & Discipline Composition */}
        <div className="lg:col-span-5">
          <div className="bg-dark-section text-dark-foreground rounded-3xl p-6 sm:p-8 border border-foreground/15 shadow-sm relative overflow-hidden">
            <div className="absolute inset-0 d25-wave-divider pointer-events-none" aria-hidden="true" />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-dark-foreground/15">
                <div className="bg-background px-3.5 py-2 rounded-xl inline-flex items-center">
                  <Image
                    src="/logo.png"
                    alt="Dimension TwentyFive mark"
                    width={72}
                    height={38}
                    className="object-contain h-8 w-auto"
                    priority
                  />
                </div>
                <span className="text-xs uppercase tracking-widest text-dark-foreground/75 font-medium">
                  One Studio · Three Disciplines
                </span>
              </div>

              <div className="space-y-3">
                {disciplineHighlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-dark-foreground/15 hover:bg-white/10 hover:border-dark-foreground/35 transition-colors group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-primary/90 text-white flex items-center justify-center shrink-0">
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-heading text-lg font-semibold text-white">
                            {item.label}
                          </p>
                          <p className="text-xs sm:text-sm text-dark-foreground/80 truncate">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        size={18}
                        className="text-dark-foreground/70 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

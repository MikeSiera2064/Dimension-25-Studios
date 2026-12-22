import Link from "next/link";
import { ArrowRight, Code2, Film, PenTool } from "lucide-react";
import { servicesData, type DivisionSlug } from "@/data/services";

const divisionIcons: Record<DivisionSlug, typeof Code2> = {
  technology: Code2,
  design: PenTool,
  media: Film,
};

export default function Services() {
  return (
    <section
      id="services"
      className="py-20 md:py-28 bg-dark-section text-dark-foreground relative overflow-hidden"
    >
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-dark-foreground/75 mb-3">
            Capabilities
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            One studio. Three disciplines.
          </h2>
          <p className="text-base md:text-lg text-dark-foreground/80 leading-relaxed">
            Technology, design, and media work as one integrated system—so brand strategy, product engineering, and storytelling reinforce each other.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {servicesData.map((service) => {
            const Icon = divisionIcons[service.slug];
            return (
              <article
                key={service.id}
                className="rounded-2xl border border-dark-foreground/15 bg-white/[0.04] p-7 flex flex-col justify-between hover:border-dark-foreground/35 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center">
                      <Icon size={24} />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-dark-foreground/75">
                      {service.shortLabel}
                    </span>
                  </div>

                  <h3 className="font-heading text-2xl font-bold text-white mb-3">
                    {service.title}
                  </h3>
                  <p className="text-sm md:text-base text-dark-foreground/80 leading-relaxed mb-6">
                    {service.shortDescription}
                  </p>

                  <ul className="space-y-2.5 mb-8 border-t border-dark-foreground/15 pt-5">
                    {service.offerings.slice(0, 4).map((offering) => (
                      <li
                        key={offering.title}
                        className="text-sm text-dark-foreground/90 flex items-start gap-2.5"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{offering.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center justify-between gap-2 pt-4 border-t border-dark-foreground/15 text-sm font-semibold text-white hover:text-dark-foreground transition-colors group"
                >
                  <span>Explore {service.shortLabel}</span>
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

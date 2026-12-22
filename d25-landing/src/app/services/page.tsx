import Link from "next/link";
import { ArrowRight, Code2, Film, PenTool } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { servicesData, type DivisionSlug } from "@/data/services";

const icons: Record<DivisionSlug, typeof Code2> = {
  technology: Code2,
  design: PenTool,
  media: Film,
};

export const metadata = {
  title: "Services",
  description:
    "Explore D25 Technology, D25 Design, and D25 Media—integrated capabilities built around business outcomes.",
};

export default function ServicesOverviewPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Services
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-5 leading-[1.08]">
              One studio. Three disciplines.
            </h1>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              Every project is scoped around clear goals, practical deliverables, and maintainable execution—not one-size-fits-all templates.
            </p>
          </div>

          <div className="space-y-8">
            {servicesData.map((service) => {
              const Icon = icons[service.slug];
              return (
                <section
                  key={service.id}
                  className="rounded-3xl border border-foreground/15 bg-secondary/40 p-7 md:p-10"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-5">
                      <div className="inline-flex items-center gap-3 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center">
                          <Icon size={22} />
                        </div>
                        <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                          {service.shortLabel}
                        </span>
                      </div>
                      <h2 className="font-heading text-3xl font-bold text-foreground mb-3">
                        {service.title}
                      </h2>
                      <p className="text-muted leading-relaxed mb-6">{service.overview}</p>
                      <div className="flex flex-wrap gap-3">
                        <Link
                          href={`/services/${service.slug}`}
                          className="bg-foreground text-background px-6 py-3 rounded-full text-sm font-semibold hover:bg-primary transition-colors inline-flex items-center gap-2"
                        >
                          View Division Details
                          <ArrowRight size={16} />
                        </Link>
                        <Link
                          href={`/start-a-project?service=${service.slug}`}
                          className="border border-foreground/25 text-foreground px-6 py-3 rounded-full text-sm font-semibold hover:bg-foreground hover:text-background transition-colors"
                        >
                          Inquire
                        </Link>
                      </div>
                    </div>

                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {service.offerings.slice(0, 6).map((item) => (
                        <div
                          key={item.title}
                          className="rounded-2xl bg-background border border-foreground/10 p-4"
                        >
                          <h3 className="font-heading text-lg font-bold text-foreground mb-1">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted leading-relaxed">
                            {item.deliverables}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

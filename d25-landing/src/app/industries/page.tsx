import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { industriesData } from "@/data/industries";

export const metadata = {
  title: "Industries",
  description:
    "How Dimension TwentyFive helps real estate, manufacturing, education, retail, hospitality, and sports businesses.",
};

export default function IndustriesPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Industries We Serve
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-5 leading-[1.08]">
              Solutions built around sector-specific realities.
            </h1>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              We focus on practical business problems—visibility, qualified leads, clear presentation, and reliable workflows—across Nashik, Mumbai, Pune, and remote engagements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {industriesData.map((industry) => (
              <article
                key={industry.slug}
                id={industry.slug}
                className="rounded-3xl border border-foreground/15 bg-secondary/40 p-7 md:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {industry.divisions.map((div) => (
                      <span
                        key={div}
                        className="text-xs font-semibold px-3 py-1 rounded-full bg-background border border-foreground/15 text-foreground"
                      >
                        {div}
                      </span>
                    ))}
                  </div>

                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-3">
                    {industry.name}
                  </h2>
                  <p className="text-sm md:text-base text-muted leading-relaxed mb-5">
                    {industry.challenges}
                  </p>

                  <h3 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">
                    Where D25 Helps
                  </h3>
                  <ul className="space-y-2.5 mb-7">
                    {industry.solutions.map((solution) => (
                      <li
                        key={solution}
                        className="text-sm text-foreground/90 flex items-start gap-2.5"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{solution}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/start-a-project?industry=${encodeURIComponent(industry.name)}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-foreground transition-colors pt-4 border-t border-foreground/10"
                >
                  Discuss a {industry.name.toLowerCase()} project
                  <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

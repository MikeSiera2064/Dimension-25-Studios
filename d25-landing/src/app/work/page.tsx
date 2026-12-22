import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WorkGalleryClient from "@/components/portfolio/WorkGalleryClient";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Work & Visual Showcase",
  description:
    "Explore selected design, media, and studio concept work from Dimension TwentyFive Studios.",
};

export default function WorkPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Work &amp; Showcase
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-5 leading-[1.08]">
              Selected visuals, campaigns, and studio concepts.
            </h1>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              We publish authorized visual work alongside clearly labeled studio R&amp;D concepts—without fabricated metrics or filler placeholders.
            </p>
          </div>

          <WorkGalleryClient />

          <div className="mt-16 rounded-3xl bg-dark-section text-dark-foreground p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-3xl font-bold text-white mb-2">
                Have a project in mind?
              </h2>
              <p className="text-dark-foreground/80 max-w-xl">
                Tell us what you are building and we will share relevant examples and a scoped approach.
              </p>
            </div>
            <Link
              href="/start-a-project"
              className="bg-primary text-white px-7 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-white hover:text-foreground transition-colors self-start md:self-auto shrink-0"
            >
              Start a Project
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import StartProjectForm from "@/components/forms/StartProjectForm";

export const metadata = {
  title: "Start a Project",
  description:
    "Share your project goals with Dimension TwentyFive Studios to book a discovery call and receive a tailored scope.",
};

export default function StartAProjectPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Project Inquiry
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-5 leading-[1.08]">
              Tell us what you&apos;re building.
            </h1>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              Share your goals, timeline, and context below. We&apos;ll review your brief and follow up to schedule a discovery conversation.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="max-w-4xl mx-auto rounded-3xl border border-foreground/15 bg-secondary/40 p-12 text-center text-muted">
                Loading project brief...
              </div>
            }
          >
            <StartProjectForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}

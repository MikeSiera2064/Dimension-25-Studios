import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HireUsForm from "./HireUsForm";

export const metadata = {
  title: "Hire Us | D25 Studios",
  description: "Start a project with Dimension 25 Studios.",
};

export default function HireUsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <div className="pt-32 pb-20">
          <div className="container mx-auto px-6 md:px-12">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-foreground/10 bg-foreground/5 backdrop-blur-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-sm font-medium tracking-wide">Let's work together</span>
              </div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Tell us about your project.
              </h1>
              <p className="text-xl text-muted leading-relaxed">
                Fill out the form below and our team will get back to you within 24 hours to discuss how we can bring your vision to life.
              </p>
            </div>
            
            <HireUsForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

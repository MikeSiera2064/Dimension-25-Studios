import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { siteConfig } from "@/data/site";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How Dimension TwentyFive Studios collects and handles project inquiry information.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            Legal &amp; Privacy
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-foreground mb-6">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted mb-10">
            Applies to inquiries submitted through {siteConfig.legalName} ({siteConfig.contact.email}).
          </p>

          <div className="space-y-8 text-base text-muted leading-relaxed">
            <section>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
                1. Information we collect
              </h2>
              <p>
                When you submit our Quick Inquiry or Start a Project form, we collect only the contact and project details you choose to share—such as your name, email address, phone number, company name, location, and project requirements.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
                2. How we use your information
              </h2>
              <p>
                We use inquiry details solely to review your request, prepare a scope or proposal, and communicate with you regarding your project. We do not sell or rent your contact details to third parties.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
                3. Data retention and requests
              </h2>
              <p>
                We retain inquiry records only as long as needed for project communication and studio record-keeping. To update or request deletion of your inquiry data, email{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="text-primary font-semibold underline"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Contact from "@/components/sections/Contact";

export const metadata = {
  title: "Contact",
  description:
    "Reach Dimension TwentyFive Studios for web, branding, media, or custom business solutions.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-16">
        <Contact />
      </main>
      <Footer />
    </>
  );
}

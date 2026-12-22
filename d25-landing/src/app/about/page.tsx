import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutUsClient from "@/app/about-us/AboutUsClient";

export const metadata = {
  title: "Studio",
  description:
    "Learn about Dimension TwentyFive Studios—an independent studio uniting technology, design, and media.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <AboutUsClient />
      </main>
      <Footer />
    </>
  );
}

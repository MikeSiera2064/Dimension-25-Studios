import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FeaturedWork from "@/components/sections/FeaturedWork";

export const metadata = {
  title: "Portfolio | D25 Studios",
  description: "View our recent projects and creative works.",
};

export default function PortfolioPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <FeaturedWork />
      </main>
      <Footer />
    </>
  );
}

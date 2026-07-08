import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutUsClient from "./AboutUsClient";

export const metadata = {
  title: "About Us | D25 Studios",
  description: "Learn more about Dimension TwentyFive and our creative technology studio.",
};

export default function AboutUsPage() {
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

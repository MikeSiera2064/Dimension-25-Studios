import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import SelectedWork from "@/components/sections/SelectedWork";
import Services from "@/components/sections/Services";
import IndustriesPreview from "@/components/sections/IndustriesPreview";
import About from "@/components/sections/About";
import Process from "@/components/sections/Process";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full overflow-x-clip">
        <Hero />
        <SelectedWork />
        <Services />
        <IndustriesPreview />
        <About />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

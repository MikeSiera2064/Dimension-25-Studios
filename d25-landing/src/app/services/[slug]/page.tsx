import { getServiceBySlug, servicesData } from "@/data/services";
import { notFound } from "next/navigation";
import ServiceClientPage from "./ServiceClientPage";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Generate static params for the services
export function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background">
        <ServiceClientPage service={service} />
      </main>
      <Footer />
    </>
  );
}

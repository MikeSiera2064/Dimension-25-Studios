import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Concept3DViewer from "@/components/portfolio/Concept3DViewer";
import { getWorkBySlug, workItems } from "@/data/work";

export function generateStaticParams() {
  return workItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getWorkBySlug(slug);
  if (!item) return { title: "Work Not Found" };
  return {
    title: item.title,
    description: item.summary,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getWorkBySlug(slug);
  if (!item) notFound();

  const currentIndex = workItems.findIndex((w) => w.slug === item.slug);
  const nextItem = workItems[(currentIndex + 1) % workItems.length];
  const primaryDivision = item.divisions[0] ?? "design";

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-32 pb-20">
        <div className="container mx-auto px-6 md:px-12 max-w-5xl">
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Back to Work
          </Link>

          <div className="mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                {item.category}
              </span>
              <span className="text-xs font-medium text-muted border border-foreground/15 px-3 py-1 rounded-full">
                {item.status}
              </span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4">
              {item.title}
            </h1>
            <p className="text-lg text-muted leading-relaxed max-w-3xl">
              {item.summary}
            </p>
          </div>

          {/* Primary Showcase */}
          <div className="mb-12">
            {item.has3DModel ? (
              <Concept3DViewer />
            ) : (
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-foreground/15 bg-secondary">
                <Image
                  src={item.cover}
                  alt={item.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-contain bg-secondary/70"
                  priority
                />
              </div>
            )}
          </div>

          {/* Context & Scope Notes */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-14">
            <div className="md:col-span-5 rounded-2xl border border-foreground/15 bg-secondary/45 p-6">
              <h2 className="font-heading text-xl font-bold text-foreground mb-3">
                Context
              </h2>
              <p className="text-sm text-muted mb-4">{item.clientOrContext}</p>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Disciplines
              </h3>
              <div className="flex flex-wrap gap-2">
                {item.divisions.map((div) => (
                  <Link
                    key={div}
                    href={`/services/${div}`}
                    className="text-xs font-semibold px-3 py-1 rounded-full bg-background border border-foreground/15 hover:border-primary transition-colors capitalize"
                  >
                    D25 {div}
                  </Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-7 rounded-2xl border border-foreground/15 bg-background p-6">
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Scope &amp; Presentation Notes
              </h2>
              <ul className="space-y-3">
                {item.scopeNotes.map((note) => (
                  <li key={note} className="text-sm md:text-base text-muted flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Additional Gallery */}
          {item.gallery.length > 1 && (
            <div className="mb-14">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
                Project Assets
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {item.gallery.slice(1).map((imgSrc, idx) => (
                  <div
                    key={imgSrc}
                    className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-foreground/15 bg-secondary"
                  >
                    <Image
                      src={imgSrc}
                      alt={`${item.title} asset ${idx + 2}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next & CTA */}
          <div className="pt-8 border-t border-foreground/15 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <Link
              href={`/start-a-project?service=${primaryDivision}`}
              className="bg-primary text-white px-7 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-foreground transition-colors self-start"
            >
              Start a Similar Project
              <ArrowRight size={18} />
            </Link>

            {nextItem && nextItem.slug !== item.slug && (
              <Link
                href={`/work/${nextItem.slug}`}
                className="text-sm font-semibold text-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
              >
                Next: {nextItem.title}
                <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

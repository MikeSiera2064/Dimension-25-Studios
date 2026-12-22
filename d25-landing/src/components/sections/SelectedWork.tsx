import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { workItems } from "@/data/work";

export default function SelectedWork() {
  const featured = workItems.filter((item) => item.featured && !item.has3DModel).slice(0, 4);

  return (
    <section id="work" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
              Selected Work
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              Crafted across identity, media, and web.
            </h2>
            <p className="text-base md:text-lg text-muted leading-relaxed">
              Explore how we bring strategy, design, and technology together.
            </p>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-foreground/25 text-foreground font-semibold text-sm hover:bg-foreground hover:text-background transition-colors self-start md:self-auto shrink-0"
          >
            View All Work
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {featured.map((item) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              className="group block rounded-2xl border border-foreground/15 bg-secondary/45 overflow-hidden hover:border-primary/60 transition-colors"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                <Image
                  src={item.cover}
                  alt={`${item.title} — ${item.clientOrContext}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-6 flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {item.category}
                    </span>
                    <span className="text-xs text-muted">· {item.status}</span>
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted line-clamp-2">{item.summary}</p>
                </div>

                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full border border-foreground/20 flex items-center justify-center text-foreground group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-colors shrink-0 mt-1"
                >
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

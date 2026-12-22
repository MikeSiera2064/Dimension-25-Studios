"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Box } from "lucide-react";
import { workCategories, workItems, type WorkCategory } from "@/data/work";

export default function WorkGalleryClient() {
  const [activeCategory, setActiveCategory] = useState<WorkCategory>("All");

  const filtered =
    activeCategory === "All"
      ? workItems
      : workItems.filter((item) => item.category === activeCategory);

  return (
    <div>
      {/* Accessible Category Filters */}
      <div
        role="group"
        aria-label="Filter work by category"
        className="flex flex-wrap gap-2.5 mb-12"
      >
        {workCategories.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-colors border ${
                active
                  ? "bg-foreground text-background border-foreground"
                  : "bg-transparent text-muted border-foreground/20 hover:border-foreground/50 hover:text-foreground"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-foreground/15 bg-secondary/40 p-12 text-center">
          <p className="font-heading text-2xl font-bold text-foreground mb-2">
            Case studies in {activeCategory} are being prepared.
          </p>
          <p className="text-sm text-muted max-w-lg mx-auto mb-6">
            We publish client deliverables only after scope verification and project authorization. Explore our {activeCategory} services or discuss your project directly.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              className="px-5 py-2.5 rounded-full border border-foreground/25 text-sm font-semibold text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              Show All Work
            </button>
            <Link
              href={`/start-a-project?service=${activeCategory.toLowerCase()}`}
              className="px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-foreground transition-colors"
            >
              Discuss a {activeCategory} Project
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((item) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              className="group rounded-2xl border border-foreground/15 bg-secondary/40 overflow-hidden flex flex-col hover:border-primary/60 transition-colors"
            >
              <div className="relative aspect-[4/3] w-full bg-secondary overflow-hidden">
                {item.has3DModel ? (
                  <div className="w-full h-full bg-dark-section text-dark-foreground flex flex-col items-center justify-center p-6 text-center">
                    <Box size={40} className="text-primary mb-3" />
                    <span className="text-xs uppercase tracking-widest text-dark-foreground/75 mb-1">
                      Interactive WebGL
                    </span>
                    <span className="font-heading text-xl font-bold text-white">
                      3D Product Concept
                    </span>
                  </div>
                ) : (
                  <Image
                    src={item.cover}
                    alt={`${item.title} — ${item.clientOrContext}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <span className="text-xs text-muted">{item.status}</span>
                  </div>
                  <h2 className="font-heading text-2xl font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                    {item.title}
                  </h2>
                  <p className="text-sm text-muted leading-relaxed">{item.summary}</p>
                </div>

                <div className="pt-4 border-t border-foreground/10 flex items-center justify-between text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  <span>View Details</span>
                  <ArrowUpRight size={17} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

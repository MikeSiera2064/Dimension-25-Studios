"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const categories = ["All", "Websites", "AI", "Branding", "Media"];

const projects = [
  { id: 1, title: "Fintech Dashboard", category: "Websites", desc: "A modern, high-performance web app for financial tracking.", color: "from-blue-500/20 to-purple-500/20" },
  { id: 2, title: "Agentic Support Bot", category: "AI", desc: "An intelligent voice and text agent resolving 80% of L1 tickets.", color: "from-accent/20 to-orange-500/20" },
  { id: 3, title: "Lumina Rebrand", category: "Branding", desc: "Complete visual identity for a sustainable energy company.", color: "from-emerald-500/20 to-teal-500/20" },
  { id: 4, title: "E-Commerce Experience", category: "Websites", desc: "Headless Shopify integration with Next.js 15.", color: "from-pink-500/20 to-rose-500/20" },
  { id: 5, title: "Tech Conf 2026", category: "Media", desc: "Cinematic promotional video and reel shoots.", color: "from-yellow-500/20 to-amber-500/20" },
  { id: 6, title: "DataViz AI", category: "AI", desc: "Generative AI platform for automated data visualization.", color: "from-indigo-500/20 to-cyan-500/20" }
];

export default function FeaturedWork() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredProjects = activeFilter === "All" 
    ? projects 
    : projects.filter(p => p.category === activeFilter);

  return (
    <section id="portfolio" className="py-32 bg-background border-t border-foreground/5 relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4">Featured Work</h2>
            <p className="text-muted max-w-lg text-lg">
              A selection of our most recent and impactful projects.
            </p>
          </motion.div>

          {/* Filter */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveFilter(category)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                  activeFilter === category 
                    ? "bg-foreground text-background border-foreground" 
                    : "bg-transparent text-muted border-foreground/10 hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {category}
              </button>
            ))}
          </motion.div>
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="group cursor-pointer"
              >
                <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-6 bg-secondary/30">
                  {/* Image Placeholder */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-50 group-hover:opacity-80 transition-opacity duration-500`} />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem]" />
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center backdrop-blur-sm">
                    <div className="w-16 h-16 rounded-full bg-accent text-white flex items-center justify-center translate-y-8 group-hover:translate-y-0 transition-all duration-500 shadow-[0_0_15px_rgba(39,127,83,0.5)]">
                      <ArrowUpRight size={28} />
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-3 py-1 rounded-full">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-semibold mb-2 group-hover:text-accent transition-colors">{project.title}</h3>
                  <p className="text-muted">{project.desc}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

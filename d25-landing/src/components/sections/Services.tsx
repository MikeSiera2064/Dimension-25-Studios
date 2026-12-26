"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Code, PenTool, Video } from "lucide-react";

import Link from "next/link";

const services = [
  {
    title: "Web & AI Development",
    slug: "web-development",
    icon: <Code size={32} className="text-accent" />,
    description: "Building scalable web applications, agentic AI systems, and landing pages that drive growth.",
    items: ["Custom Website Development", "Full Stack Applications", "AI Agents & Voice Agents", "Workflow Automation"]
  },
  {
    title: "Branding & Design",
    slug: "branding-and-design",
    icon: <PenTool size={32} className="text-accent" />,
    description: "Creating premium brand identities, UI/UX designs, and modern corporate assets.",
    items: ["Logo Design", "Brand Identity", "Corporate Branding", "UI/UX Design"]
  },
  {
    title: "Media Production",
    slug: "media-production",
    icon: <Video size={32} className="text-accent" />,
    description: "Producing high-quality cinematic content, promotional videos, and short-form reels.",
    items: ["Reels Editing", "Promotional Videos", "Cinematography", "Photography"]
  }
];

export default function Services() {
  return (
    <section id="services" className="py-32 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-20 text-center"
        >
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">Our Services</h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            We provide end-to-end digital solutions that help modern brands scale effortlessly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="group relative bg-secondary/50 border border-foreground/10 rounded-2xl hover:bg-white transition-all duration-500 overflow-hidden h-full flex flex-col shadow-sm hover:shadow-md"
            >
              <Link 
                href={`/services/${service.slug}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-8 w-full h-full flex flex-col"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent/0 via-accent to-accent/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="mb-8 p-4 bg-foreground/5 inline-block self-start rounded-xl border border-foreground/10 group-hover:scale-110 transition-transform duration-500">
                  {service.icon}
                </div>
                
                <h3 className="font-heading text-2xl font-semibold mb-4">{service.title}</h3>
                <p className="text-muted mb-8 flex-grow">{service.description}</p>
                
                {/* Expandable items section */}
                <div className="space-y-3 mb-8 h-0 opacity-0 overflow-hidden group-hover:h-auto group-hover:opacity-100 transition-all duration-500 origin-top">
                  {service.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-foreground/80">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent/60" />
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-4 border-t border-foreground/10 flex items-center justify-between group-hover:text-accent transition-colors cursor-pointer">
                  <span className="font-medium text-sm">Explore Service</span>
                  <ArrowUpRight size={18} className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(232,226,210,0.45)_0%,transparent_70%)] rounded-full -z-10 pointer-events-none" />
    </section>
  );
}

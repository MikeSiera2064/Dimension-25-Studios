"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const steps = [
  { num: "01", title: "Discovery", desc: "Understanding your goals, audience, and market." },
  { num: "02", title: "Strategy", desc: "Crafting a scalable architecture and creative direction." },
  { num: "03", title: "Design", desc: "Prototyping premium UI/UX that aligns with the brand." },
  { num: "04", title: "Development", desc: "Engineering with modern, high-performance tech stacks." },
  { num: "05", title: "Launch", desc: "Deploying, testing, and scaling for global impact." },
];

export default function Process() {
  return (
    <section id="process" className="py-32 bg-secondary/10 relative border-t border-foreground/5 overflow-hidden">
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-20 md:mb-32 text-center"
        >
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">Our Process</h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            A proven methodology for delivering award-worthy digital experiences.
          </p>
        </motion.div>

        <div className="relative">
          {/* Animated Line connecting steps */}
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-foreground/10 hidden md:block -translate-y-1/2" />
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute top-1/2 left-0 w-full h-[1px] bg-accent hidden md:block origin-left -translate-y-1/2"
          />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-4 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="flex flex-col items-center md:text-center group"
              >
                <div className="flex items-center gap-4 md:flex-col md:gap-6 w-full">
                  
                  {/* Circle Number Node */}
                  <div className="w-16 h-16 rounded-full bg-background border-2 border-foreground/10 flex items-center justify-center text-xl font-heading font-bold text-foreground group-hover:border-accent group-hover:text-accent transition-colors shrink-0 z-10 shadow-sm">
                    {step.num}
                  </div>
                  
                  <div className="flex-1 md:flex-none">
                    <h3 className="font-heading text-xl font-semibold mb-2 group-hover:text-accent transition-colors">{step.title}</h3>
                    <p className="text-sm text-muted">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

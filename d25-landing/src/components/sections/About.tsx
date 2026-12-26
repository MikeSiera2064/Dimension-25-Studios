"use client";

import { useRef } from "react";
import { useEffect, useState } from "react";
import { motion, useInView, useSpring, useTransform } from "framer-motion";

function AnimatedCounter({ value }: { value: number }) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const springValue = useSpring(0, { duration: 2500, bounce: 0 });
  const displayValue = useTransform(springValue, (current) => Math.round(current));
  
  useEffect(() => {
    if (value > 0 && !hasAnimated) {
      springValue.set(value);
      setHasAnimated(true);
    }
  }, [value, springValue, hasAnimated]);
  
  return <motion.span>{displayValue}</motion.span>;
}

export default function About() {
  const statsRef = useRef(null);
  const isInView = useInView(statsRef, { once: true, margin: "-100px" });

  const stats = [
    { value: 500, suffix: "+", label: "Projects Completed" },
    { value: 98, suffix: "%", label: "Client Satisfaction" },
    { value: 14, suffix: "+", label: "Years Experience" },
    { value: 24, suffix: "/7", label: "Global Support" },
  ];

  return (
    <section id="about" className="py-32 relative bg-secondary/20 border-t border-foreground/5 overflow-hidden">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">
              Where Creativity Meets <span className="text-accent">Scalable Technology.</span>
            </h2>
            <p className="text-lg text-muted mb-6 leading-relaxed">
              D25 (Dimension TwentyFive) is a premium Creative Technology Studio dedicated to helping businesses build, scale, and modernize their digital presence. 
            </p>
            <p className="text-lg text-muted mb-8 leading-relaxed">
              We bridge the gap between stunning aesthetic design and robust, high-performance engineering. Our approach is rooted in four core pillars: <span className="text-foreground font-semibold">Creativity, Technology, Performance, and Innovation.</span>
            </p>
            
            <div className="flex gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  </div>
                  <span className="font-medium">Future-focused Design</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-foreground/5 flex items-center justify-center border border-foreground/10">
                    <div className="w-2 h-2 rounded-full bg-foreground" />
                  </div>
                  <span className="font-medium">Agentic AI Workflows</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Content - Stats Grid */}
          <div ref={statsRef} className="grid grid-cols-2 gap-6 relative">
            {/* Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle,rgba(39,127,83,0.12)_0%,transparent_70%)] -z-10 rounded-full pointer-events-none" />
            
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                className="bg-secondary/50 backdrop-blur-sm border border-foreground/10 p-8 rounded-2xl flex flex-col items-center justify-center text-center hover:bg-white transition-colors shadow-sm"
              >
                <div className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-2 flex items-baseline">
                  {isInView ? (
                    <AnimatedCounter value={stat.value} />
                  ) : (
                    "0"
                  )}
                  <span className="text-accent">{stat.suffix}</span>
                </div>
                <p className="text-sm text-muted font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </div>
          
        </div>
      </div>
    </section>
  );
}

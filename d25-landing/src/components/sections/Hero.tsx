"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";

const CoffeeCanModel = dynamic(() => import("../3d/CoffeeCan"), { ssr: false });

export default function Hero() {
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!headlineRef.current) return;

    // Simple text reveal with GSAP
    const chars = headlineRef.current.innerText.split("");
    headlineRef.current.innerText = "";

    chars.forEach((char) => {
      if (char === "\n") {
        headlineRef.current?.appendChild(document.createElement("br"));
        return;
      }
      
      const span = document.createElement("span");
      if (char === " ") {
        span.innerHTML = "&nbsp;";
      } else {
        span.innerText = char;
      }
      span.style.opacity = "0";
      span.style.transform = "translateY(20px)";
      span.style.display = "inline-block";
      headlineRef.current?.appendChild(span);
    });

    gsap.to(headlineRef.current.children, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.02,
      ease: "power3.out",
      delay: 0.2
    });
  }, []);

  return (
    <section className="relative min-h-screen pt-32 pb-20 flex items-center overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[55%] h-[55%] rounded-full bg-[radial-gradient(circle,rgba(39,127,83,0.22)_0%,transparent_70%)]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] rounded-full bg-[radial-gradient(circle,rgba(232,226,210,0.85)_0%,transparent_70%)]" />
      </div>

      <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <div className="flex flex-col items-start z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-foreground/10 bg-foreground/5 backdrop-blur-sm mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm font-medium tracking-wide">Creative Technology Studio</span>
          </motion.div>

          <h1
            ref={headlineRef}
            className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-[-0.02em] mb-6"
          >
            Building Digital Experiences That<br />Scale.
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
            className="text-lg md:text-xl text-muted max-w-lg mb-10 leading-relaxed"
          >
            We craft websites, AI solutions, brands, and digital experiences designed for growth.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <Link
              href="/hire-us"
              className="bg-accent text-white px-8 py-4 rounded-full text-center font-medium hover:bg-foreground transition-all duration-300 shadow-[0_0_20px_rgba(39,127,83,0.3)] hover:shadow-[0_0_30px_rgba(39,127,83,0.5)] transform hover:scale-105"
            >
              Hire Us
            </Link>
            <a
              href="#portfolio"
              className="px-8 py-4 rounded-full text-center font-medium border border-foreground/20 hover:bg-foreground/10 transition-colors duration-300"
            >
              View Portfolio
            </a>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="mt-16 pt-8 border-t border-foreground/10 grid grid-cols-3 gap-8 w-full max-w-md"
          >
            <div>
              <h4 className="font-heading text-3xl font-bold text-foreground mb-1">500+</h4>
              <p className="text-sm text-muted">Projects</p>
            </div>
            <div>
              <h4 className="font-heading text-3xl font-bold text-foreground mb-1">498</h4>
              <p className="text-sm text-muted">Clients</p>
            </div>
            <div>
              <h4 className="font-heading text-3xl font-bold text-foreground mb-1">14+</h4>
              <p className="text-sm text-muted">Years Exp.</p>
            </div>
          </motion.div>
        </div>

        {/* Right Content - 3D Model */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="relative z-10 w-full h-[500px] lg:h-[700px] flex items-center justify-center"
        >
          <CoffeeCanModel />
        </motion.div>
      </div>
    </section>
  );
}

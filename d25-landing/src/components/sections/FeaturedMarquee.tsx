"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Image from "next/image";

const featuredImages = [
  "/b orbit 2.jpeg",
  "/bananza.jpeg",
  "/bella  3.jpeg",
  "/bella1.jpeg",
  "/bella2.jpeg",
  "/borbit.jpeg",
  "/chadda ji.jpeg",
  "/credai.jpeg",
  "/menvad.jpeg"
];

export default function FeaturedMarquee() {
  // Duplicate items to ensure smooth infinite scrolling
  const marqueeItems = [...featuredImages, ...featuredImages];

  return (
    <section className="py-24 bg-foreground text-background overflow-hidden relative flex flex-col items-center">
      
      {/* Header section above marquee */}
      <div className="container mx-auto px-6 md:px-12 mb-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="font-heading text-4xl md:text-5xl font-bold">Featured Work</h2>
          <p className="text-background/70 mt-2 text-lg">A glimpse into our recent impactful projects.</p>
        </div>
        <Link 
          href="/portfolio" 
          className="group flex items-center gap-2 px-6 py-3 rounded-full border border-background/20 hover:border-accent hover:text-accent transition-colors duration-300"
        >
          <span className="font-medium">View Portfolio</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Marquee Container */}
      <div className="w-full relative flex whitespace-nowrap overflow-hidden">
        
        {/* Left & Right Gradients for smooth fade out */}
        <div className="absolute top-0 left-0 w-24 md:w-64 h-full bg-gradient-to-r from-foreground to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-24 md:w-64 h-full bg-gradient-to-l from-foreground to-transparent z-10 pointer-events-none" />

        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            repeat: Infinity,
            ease: "linear",
            duration: 45, // Adjusted speed for images
          }}
          className="flex items-center gap-6 md:gap-8 px-4"
        >
          {marqueeItems.map((imgSrc, index) => (
            <div key={index} className="relative w-64 md:w-96 aspect-[4/3] flex-shrink-0 rounded-2xl overflow-hidden shadow-lg border border-background/10 group cursor-pointer">
              <Image 
                src={imgSrc} 
                alt={`Featured work ${index}`} 
                fill 
                sizes="(max-width: 768px) 256px, 384px"
                className="object-cover transition-transform duration-700 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-background/20 group-hover:bg-transparent transition-colors duration-500" />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

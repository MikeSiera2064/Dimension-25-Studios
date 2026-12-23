"use client";

import { ServiceData } from "@/data/services";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function ServiceClientPage({ service }: { service: ServiceData }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: "spring", stiffness: 100, damping: 20 }
    },
  };

  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-6 md:px-12">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center mb-24"
        >
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-foreground/10 bg-foreground/5 backdrop-blur-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm font-medium tracking-wide">D25 Services</span>
          </div>
          <h1 className="font-heading text-5xl md:text-6xl font-bold mb-8">
            {service.title}
          </h1>
          <p className="text-xl text-muted leading-relaxed">
            {service.fullDescription}
          </p>
        </motion.div>

        {/* Sub-Services Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {service.subServices.map((sub, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-secondary/30 border border-foreground/10 p-8 rounded-2xl shadow-sm hover:shadow-md hover:bg-secondary/50 transition-all duration-300 flex flex-col h-full group"
            >
              <h3 className="font-heading text-2xl font-semibold mb-4 text-foreground group-hover:text-accent transition-colors">
                {sub.title}
              </h3>
              <p className="text-muted mb-8 flex-grow">
                {sub.description}
              </p>
              
              <Link 
                href="/#contact" 
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-accent transition-colors mt-auto"
              >
                Book service now
                <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          ))}
          
          {service.subServices.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted">
              More information about these services will be added soon.
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
}

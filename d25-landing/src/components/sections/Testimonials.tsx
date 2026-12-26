"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    quote: "D25 transformed our digital presence completely. The level of detail and the sheer performance of the final product exceeded all our expectations.",
    name: "Sarah Jenkins",
    role: "CMO, TechFlow",
  },
  {
    id: 2,
    quote: "Their grasp on agentic AI workflows and how to integrate them seamlessly into a premium web experience is unmatched in the industry.",
    name: "Michael Chen",
    role: "Founder, NexaAI",
  },
  {
    id: 3,
    quote: "A true partner in scaling our brand. From the initial discovery phase to launch, the D25 team was exceptional in every aspect.",
    name: "Elena Rodriguez",
    role: "Director of Product, Lumina",
  }
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentIndex((prevIndex) => {
      let nextIndex = prevIndex + newDirection;
      if (nextIndex < 0) nextIndex = testimonials.length - 1;
      if (nextIndex >= testimonials.length) nextIndex = 0;
      return nextIndex;
    });
  };

  return (
    <section className="py-32 bg-secondary/10 relative overflow-hidden border-t border-foreground/5">
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        
        <div className="flex flex-col items-center mb-16">
          <Quote size={48} className="text-accent/20 mb-6" />
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-center">Client Success</h2>
        </div>

        <div className="relative h-[350px] md:h-[250px] w-full max-w-4xl mx-auto flex items-center justify-center">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 }
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = swipePower(offset.x, velocity.x);
                if (swipe < -swipeConfidenceThreshold) {
                  paginate(1);
                } else if (swipe > swipeConfidenceThreshold) {
                  paginate(-1);
                }
              }}
              className="absolute w-full text-center px-4 md:px-12 cursor-grab active:cursor-grabbing"
            >
              <p className="text-2xl md:text-3xl lg:text-4xl font-medium leading-relaxed text-foreground mb-8">
                "{testimonials[currentIndex].quote}"
              </p>
              <div>
                <h4 className="text-lg font-heading font-bold text-accent">{testimonials[currentIndex].name}</h4>
                <p className="text-muted">{testimonials[currentIndex].role}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between z-10 pointer-events-none px-2 md:px-0">
            <button 
              className="w-12 h-12 rounded-full bg-foreground/5 backdrop-blur-md border border-foreground/10 flex items-center justify-center text-foreground hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 pointer-events-auto"
              onClick={() => paginate(-1)}
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              className="w-12 h-12 rounded-full bg-foreground/5 backdrop-blur-md border border-foreground/10 flex items-center justify-center text-foreground hover:bg-accent hover:text-white hover:border-accent transition-all duration-300 pointer-events-auto"
              onClick={() => paginate(1)}
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
        
        {/* Indicators */}
        <div className="flex justify-center gap-3 mt-12">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1);
                setCurrentIndex(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-8 bg-accent" : "w-2 bg-foreground/20 hover:bg-foreground/40"
              }`}
            />
          ))}
        </div>
      </div>
      
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(39,127,83,0.08)_0%,transparent_70%)] rounded-full -z-10 pointer-events-none" />
    </section>
  );
}

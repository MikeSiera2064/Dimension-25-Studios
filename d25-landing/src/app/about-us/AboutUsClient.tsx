"use client";

import { motion } from "framer-motion";
import { Monitor, Cpu, Palette, Video, Camera, Lightbulb, Terminal, TrendingUp, Layout, Zap, Rocket } from "lucide-react";

export default function AboutUsClient() {
  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const whatWeDo = [
    { title: "Web Development", desc: "High-performance websites and platforms for modern businesses.", icon: Monitor },
    { title: "AI Solutions", desc: "Intelligent automation and AI-driven products.", icon: Cpu },
    { title: "Branding", desc: "Memorable brand identities and strategic design.", icon: Palette },
    { title: "Media Production", desc: "Engaging video content and digital media.", icon: Video },
    { title: "Photography", desc: "Professional visual storytelling and cinematography.", icon: Camera }
  ];

  const whyD25 = [
    { title: "Creative-First", desc: "Innovation-led approach to every project.", icon: Lightbulb },
    { title: "Tech-Driven", desc: "Advanced solutions powered by latest technology.", icon: Terminal },
    { title: "Scalable", desc: "Products built to grow with your business.", icon: TrendingUp },
    { title: "Modern Standards", desc: "Sleek, accessible, and beautiful design.", icon: Layout },
    { title: "Performance", desc: "Optimized for speed and efficiency.", icon: Zap },
    { title: "Future-Ready", desc: "Staying ahead of digital trends.", icon: Rocket }
  ];

  const team = [
    "Developer",
    "Designer",
    "Operations Manager",
    "Media Specialist"
  ];

  return (
    <div className="pt-32 pb-20 overflow-hidden">
      <div className="container mx-auto px-6 md:px-12">
        
        {/* Intro Section */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="max-w-4xl mx-auto text-center mb-24"
        >
          <motion.div variants={fadeInUp} className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-foreground/10 bg-foreground/5 backdrop-blur-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-sm font-medium tracking-wide">Dimension TwentyFive</span>
          </motion.div>
          
          <motion.h1 variants={fadeInUp} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-8 leading-[1.1]">
            Building the Future, One Digital Experience at a Time.
          </motion.h1>
          
          <motion.p variants={fadeInUp} className="text-lg md:text-xl text-muted leading-relaxed">
            At D25 (Dimension TwentyFive), creativity and technology intersect. As a multidisciplinary studio, we transform ideas into impactful digital ecosystems—specializing in web development, AI solutions, branding, and media production. We don’t just build projects; we craft experiences driven by innovation and designed for scalable growth.
          </motion.p>
        </motion.div>

        {/* Vision & Mission */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24 max-w-5xl mx-auto"
        >
          <div className="bg-secondary/30 border border-foreground/5 p-10 md:p-12 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-[80px] -mr-20 -mt-20 group-hover:bg-accent/10 transition-colors duration-500" />
            <h3 className="font-heading text-3xl font-bold mb-6">Our Vision</h3>
            <p className="text-muted text-lg leading-relaxed relative z-10">
              To become a leading creative technology studio that empowers businesses through innovative digital solutions, intelligent automation, and impactful storytelling.
            </p>
          </div>
          
          <div className="bg-foreground/5 border border-foreground/10 p-10 md:p-12 rounded-3xl relative overflow-hidden group">
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-[80px] -ml-20 -mb-20 group-hover:bg-accent/10 transition-colors duration-500" />
            <h3 className="font-heading text-3xl font-bold mb-6">Our Mission</h3>
            <p className="text-muted text-lg leading-relaxed relative z-10">
              To deliver high-quality digital experiences that combine design excellence, technical expertise, and scalable innovation.
            </p>
          </div>
        </motion.div>

        {/* What We Do & Why D25 */}
        <div className="mb-24 space-y-32">
          
          {/* What We Do */}
          <div>
            <div className="text-center mb-16">
              <h3 className="font-heading text-4xl font-bold mb-4">What We Do</h3>
              <p className="text-muted text-lg max-w-2xl mx-auto">Core pillars of our creative technology studio.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-y-12 md:gap-y-16 divide-y md:divide-y-0 md:divide-x divide-foreground/10">
              {whatWeDo.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                    className="flex flex-col items-center text-center px-6 pt-8 md:pt-0 group"
                  >
                    <div className="relative mb-6">
                      <div className="absolute -inset-2 bg-accent/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center relative border border-foreground/5 group-hover:border-accent/30 transition-colors duration-300 shadow-sm">
                        <Icon className="w-8 h-8 text-foreground group-hover:text-accent transition-colors duration-300" strokeWidth={1.5} />
                      </div>
                    </div>
                    <h4 className="font-heading text-xl font-bold mb-3">{item.title}</h4>
                    <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Why D25 */}
          <div>
            <div className="text-center mb-16">
              <h3 className="font-heading text-4xl font-bold mb-4">Why D25?</h3>
              <p className="text-muted text-lg max-w-2xl mx-auto">The values that drive every project we touch.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-12 md:gap-y-16 lg:divide-x divide-foreground/10">
              {whyD25.map((item, index) => {
                const Icon = item.icon;
                // Only apply horizontal borders within the same row visually
                const noRightBorder = (index + 1) % 3 === 0;
                
                return (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.6 }}
                    className={`flex flex-col items-center text-center px-8 relative group ${noRightBorder ? 'lg:border-r-0' : ''}`}
                  >
                    <div className="relative mb-6">
                      <div className="absolute -inset-2 bg-accent/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="w-20 h-20 bg-white/50 rounded-full flex items-center justify-center relative border border-foreground/5 group-hover:border-accent/30 transition-colors duration-300 shadow-sm">
                        <Icon className="w-8 h-8 text-foreground group-hover:text-accent transition-colors duration-300" strokeWidth={1.5} />
                      </div>
                    </div>
                    <h4 className="font-heading text-xl font-bold mb-3">{item.title}</h4>
                    <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent my-20" />

        {/* Meet Our Team */}
        <div className="max-w-6xl mx-auto mb-20">
          <div className="text-center mb-16">
            <h3 className="font-heading text-4xl font-bold mb-4">Meet Our Team</h3>
            <p className="text-muted text-lg">The minds behind the magic.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {team.map((role, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                className="flex flex-col items-center text-center group"
              >
                <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden mb-6 border border-foreground/10 bg-secondary/80 flex items-center justify-center group-hover:border-accent transition-colors duration-300 relative shadow-md">
                  {/* Placeholder gradient and icon */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <svg className="w-12 h-12 text-foreground/20 group-hover:text-accent/50 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h4 className="font-heading text-xl font-bold mb-1 group-hover:text-accent transition-colors">Team Member</h4>
                <p className="text-sm text-muted font-medium">{role}</p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

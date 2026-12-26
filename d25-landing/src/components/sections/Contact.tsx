"use client";

import { motion } from "framer-motion";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
  return (
    <section id="contact" className="py-32 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Left: Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-5xl md:text-6xl font-bold mb-6">
              Let's Build Something <span className="text-accent">Exceptional.</span>
            </h2>
            <p className="text-xl text-muted mb-12 max-w-md leading-relaxed">
              Ready to scale your digital presence? Get in touch with our team of experts and let's discuss your next big project.
            </p>
            
            <div className="space-y-8">
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-foreground/5 border border-foreground/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">Email Us</h4>
                  <a href="mailto:hello@d25.studio" className="text-muted hover:text-accent transition-colors">hello@d25.studio</a>
                </div>
              </div>
              
              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-foreground/5 border border-foreground/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">Call Us</h4>
                  <a href="tel:+918888400068" className="text-muted hover:text-accent transition-colors">+91 8888 4000 68</a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="w-12 h-12 rounded-full bg-foreground/5 border border-foreground/10 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors duration-300">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">Visit Studio</h4>
                  <p className="text-muted">Dimension 25 Studios<br/>Global Remote Team</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-secondary/30 border border-foreground/10 p-8 md:p-10 rounded-3xl shadow-sm"
          >
            <h3 className="font-heading text-3xl font-bold mb-8">Project Inquiry</h3>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-foreground/80">Full Name</label>
                  <input 
                    type="text" 
                    id="name"
                    className="w-full bg-background border border-foreground/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground/80">Email Address</label>
                  <input 
                    type="email" 
                    id="email"
                    className="w-full bg-background border border-foreground/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="service" className="text-sm font-medium text-foreground/80">Interested Service</label>
                <select 
                  id="service"
                  className="w-full bg-background border border-foreground/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors appearance-none"
                >
                  <option value="">Select a service</option>
                  <option value="web">Web & AI Development</option>
                  <option value="branding">Branding & Design</option>
                  <option value="media">Media Production</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium text-foreground/80">Project Details</label>
                <textarea 
                  id="message"
                  rows={4}
                  className="w-full bg-background border border-foreground/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors resize-none"
                  placeholder="Tell us about your project goals, timeline, and budget..."
                />
              </div>

              <button 
                type="button"
                className="w-full bg-accent text-white py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 hover:bg-foreground hover:text-white transition-colors duration-300 shadow-[0_0_15px_rgba(39,127,83,0.3)] group"
              >
                Send Inquiry 
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </motion.div>
        </div>
      </div>
      
      {/* Bg elements */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-[300px] bg-[radial-gradient(ellipse_at_bottom,rgba(39,127,83,0.12)_0%,transparent_70%)] pointer-events-none" />
    </section>
  );
}

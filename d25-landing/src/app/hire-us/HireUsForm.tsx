"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function HireUsForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    services: {
      webDev: false,
      branding: false,
      media: false,
    },
    projectDetails: "",
    budget: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (service: "webDev" | "branding" | "media") => {
    setFormData((prev) => ({
      ...prev,
      services: { ...prev.services, [service]: !prev.services[service] },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-secondary/50 border border-foreground/10 p-12 rounded-3xl text-center shadow-lg"
      >
        <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-accent" />
        </div>
        <h3 className="font-heading text-3xl font-bold mb-4">Request Received!</h3>
        <p className="text-muted text-lg mb-8">
          Thank you for reaching out, {formData.firstName}. We've successfully received your project details and one of our experts will be in touch with you shortly.
        </p>
        <button 
          onClick={() => setIsSuccess(false)}
          className="text-accent font-medium hover:text-foreground transition-colors"
        >
          Submit another request
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="max-w-4xl mx-auto bg-secondary/30 border border-foreground/5 p-8 md:p-12 rounded-3xl shadow-sm"
    >
      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* Personal Info */}
        <div>
          <h3 className="font-heading text-2xl font-semibold mb-6 pb-2 border-b border-foreground/10">1. Your Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">First Name *</label>
              <input 
                required
                type="text" 
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                placeholder="John"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Last Name *</label>
              <input 
                required
                type="text" 
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                placeholder="Doe"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email Address *</label>
              <input 
                required
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                placeholder="john@company.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Phone Number</label>
              <input 
                type="tel" 
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-foreground">Company / Organization</label>
              <input 
                type="text" 
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                placeholder="Your Company Name"
              />
            </div>
          </div>
        </div>

        {/* Services Needed */}
        <div>
          <h3 className="font-heading text-2xl font-semibold mb-6 pb-2 border-b border-foreground/10">2. Services Required</h3>
          <p className="text-sm text-muted mb-4">Select all that apply to your project.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div 
              onClick={() => handleCheckboxChange("webDev")}
              className={`cursor-pointer border rounded-xl p-6 transition-all duration-300 ${
                formData.services.webDev ? "bg-accent/10 border-accent shadow-[0_0_15px_rgba(39,127,83,0.1)]" : "bg-white/50 border-foreground/10 hover:border-foreground/30"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                  formData.services.webDev ? "bg-accent border-accent" : "border-foreground/30"
                }`}>
                  {formData.services.webDev && <CheckCircle2 size={12} className="text-white" />}
                </div>
                <h4 className="font-medium">Web & Dev</h4>
              </div>
              <p className="text-xs text-muted pl-8">Websites, Apps, AI Agents</p>
            </div>

            <div 
              onClick={() => handleCheckboxChange("branding")}
              className={`cursor-pointer border rounded-xl p-6 transition-all duration-300 ${
                formData.services.branding ? "bg-accent/10 border-accent shadow-[0_0_15px_rgba(39,127,83,0.1)]" : "bg-white/50 border-foreground/10 hover:border-foreground/30"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                  formData.services.branding ? "bg-accent border-accent" : "border-foreground/30"
                }`}>
                  {formData.services.branding && <CheckCircle2 size={12} className="text-white" />}
                </div>
                <h4 className="font-medium">Branding</h4>
              </div>
              <p className="text-xs text-muted pl-8">UI/UX, Logos, Strategy</p>
            </div>

            <div 
              onClick={() => handleCheckboxChange("media")}
              className={`cursor-pointer border rounded-xl p-6 transition-all duration-300 ${
                formData.services.media ? "bg-accent/10 border-accent shadow-[0_0_15px_rgba(39,127,83,0.1)]" : "bg-white/50 border-foreground/10 hover:border-foreground/30"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                  formData.services.media ? "bg-accent border-accent" : "border-foreground/30"
                }`}>
                  {formData.services.media && <CheckCircle2 size={12} className="text-white" />}
                </div>
                <h4 className="font-medium">Media</h4>
              </div>
              <p className="text-xs text-muted pl-8">Video, 3D, Production</p>
            </div>

          </div>
        </div>

        {/* Project Details */}
        <div>
          <h3 className="font-heading text-2xl font-semibold mb-6 pb-2 border-b border-foreground/10">3. Project Details</h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Estimated Budget</label>
              <input 
                type="text"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                placeholder="e.g. $5,000 - $10,000"
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Tell us about your project *</label>
              <textarea 
                required
                name="projectDetails"
                value={formData.projectDetails}
                onChange={handleInputChange}
                rows={5}
                className="w-full bg-white/50 border border-foreground/20 rounded-xl px-4 py-3 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none"
                placeholder="What are your goals, timeline, and requirements?"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full md:w-auto bg-accent text-white px-10 py-4 rounded-full font-medium hover:bg-foreground transition-all duration-300 shadow-[0_0_20px_rgba(39,127,83,0.3)] hover:shadow-[0_0_30px_rgba(39,127,83,0.5)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
          >
            {isSubmitting ? (
              <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                Submit Request
                <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
          <p className="text-xs text-muted mt-4">
            By submitting this form, you agree to our privacy policy. Your information is kept strictly confidential.
          </p>
        </div>

      </form>
    </motion.div>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary/30 border-t border-foreground/5 pt-20 pb-10">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          {/* Brand */}
          <div className="col-span-1 lg:col-span-1">
            <Link href="/" className="font-heading font-bold text-3xl tracking-tighter flex items-center gap-1 mb-6">
              <span className="text-foreground">D25</span>
              <span className="text-accent leading-none">.</span>
            </Link>
            <p className="text-muted text-sm max-w-xs mb-8">
              Where Creativity Meets Scalable Technology. We craft websites, AI solutions, brands, and digital experiences designed for growth.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-foreground font-medium mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm text-muted">
              <li><Link href="/" className="hover:text-accent transition-colors">Home</Link></li>
              <li><Link href="#about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link href="#portfolio" className="hover:text-accent transition-colors">Featured Work</Link></li>
              <li><Link href="#process" className="hover:text-accent transition-colors">Our Process</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-foreground font-medium mb-6">Services</h4>
            <ul className="space-y-4 text-sm text-muted">
              <li><Link href="#services" className="hover:text-accent transition-colors">Web & AI Development</Link></li>
              <li><Link href="#services" className="hover:text-accent transition-colors">Branding & Design</Link></li>
              <li><Link href="#services" className="hover:text-accent transition-colors">Media Production</Link></li>
              <li><Link href="#services" className="hover:text-accent transition-colors">Agentic AI Systems</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-foreground font-medium mb-6">Contact</h4>
            <ul className="space-y-4 text-sm text-muted">
              <li>
                <a href="mailto:hello@d25.studio" className="hover:text-accent transition-colors flex items-center gap-2 group">
                  hello@d25.studio <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li>
                <a href="tel:+910000000000" className="hover:text-accent transition-colors flex items-center gap-2 group">
                  +91 0000 0000 00 <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
              <li className="pt-4 flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center hover:bg-accent hover:text-white transition-all text-foreground">X</a>
                <a href="#" className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center hover:bg-accent hover:text-white transition-all text-foreground">In</a>
                <a href="#" className="w-10 h-10 rounded-full bg-foreground/5 flex items-center justify-center hover:bg-accent hover:text-white transition-all text-foreground">IG</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-foreground/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted">
          <p>&copy; {currentYear} Dimension TwentyFive Studios. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

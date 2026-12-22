import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/site";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-section text-dark-foreground border-t border-foreground/15 pt-16 pb-10 relative overflow-hidden">
      <div className="absolute inset-0 d25-wave-divider pointer-events-none" aria-hidden="true" />
      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-14">
          {/* Brand */}
          <div className="col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 mb-5 bg-background px-3 py-1.5 rounded-lg">
              <Image
                src="/logo.png"
                alt="D25 Logo"
                width={56}
                height={30}
                className="object-contain h-7 w-auto"
              />
            </Link>
            <p className="text-dark-foreground/85 text-sm leading-relaxed max-w-xs mb-4">
              {siteConfig.legalName} — {siteConfig.positioning.toLowerCase()} uniting technology, design, and media.
            </p>
            <p className="text-xs text-dark-foreground/70">{siteConfig.contact.serviceRegions}</p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-dark-foreground font-semibold text-sm uppercase tracking-wider mb-5">
              Studio
            </h3>
            <ul className="space-y-3 text-sm text-dark-foreground/80">
              <li>
                <Link href="/work" className="hover:text-white transition-colors">
                  Work
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/industries" className="hover:text-white transition-colors">
                  Industries
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Divisions */}
          <div>
            <h3 className="text-dark-foreground font-semibold text-sm uppercase tracking-wider mb-5">
              Disciplines
            </h3>
            <ul className="space-y-3 text-sm text-dark-foreground/80">
              <li>
                <Link href="/services/technology" className="hover:text-white transition-colors">
                  D25 Technology
                </Link>
              </li>
              <li>
                <Link href="/services/design" className="hover:text-white transition-colors">
                  D25 Design
                </Link>
              </li>
              <li>
                <Link href="/services/media" className="hover:text-white transition-colors">
                  D25 Media
                </Link>
              </li>
              <li>
                <Link href="/start-a-project" className="hover:text-white transition-colors font-medium text-white inline-flex items-center gap-1">
                  Start a Project <ArrowUpRight size={14} />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-dark-foreground font-semibold text-sm uppercase tracking-wider mb-5">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-dark-foreground/80">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  {siteConfig.contact.email}
                  <ArrowUpRight size={14} />
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  {siteConfig.contact.phoneDisplay}
                  <ArrowUpRight size={14} />
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  WhatsApp Inquiry
                  <ArrowUpRight size={14} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-foreground/15 pt-7 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-dark-foreground/75">
          <p>&copy; {currentYear} {siteConfig.legalName}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/start-a-project" className="hover:text-white transition-colors">
              Start a Project
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

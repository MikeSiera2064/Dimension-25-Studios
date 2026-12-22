"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/data/site";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-300 ${
          scrolled
            ? "bg-background/95 backdrop-blur-md border-b border-foreground/15 py-3 shadow-xs"
            : "bg-background/85 backdrop-blur-sm border-b border-foreground/5 py-4"
        }`}
      >
        <div className="container mx-auto px-6 md:px-12 flex justify-between items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 z-50 shrink-0 rounded-md"
            aria-label="Dimension TwentyFive Studios — Home"
          >
            <Image
              src="/logo.png"
              alt="D25 Logo"
              width={64}
              height={34}
              className="object-contain h-8 w-auto"
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            <ul className="flex items-center gap-7 text-[15px] font-medium">
              {siteConfig.navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`py-1 transition-colors duration-200 border-b-2 ${
                        active
                          ? "text-foreground border-primary font-semibold"
                          : "text-muted border-transparent hover:text-foreground"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/start-a-project"
              className="bg-primary text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-foreground transition-colors duration-200 shrink-0"
            >
              Start a Project
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden text-foreground z-50 p-2 rounded-lg border border-foreground/15 bg-background/80"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Overlay */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 bg-background z-40 flex flex-col justify-center items-center px-6 md:hidden"
        >
          <nav aria-label="Mobile navigation links" className="w-full max-w-xs flex flex-col items-center gap-6">
            {siteConfig.navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`font-heading text-2xl transition-colors ${
                    active ? "text-primary font-bold" : "text-foreground hover:text-primary"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <Link
              href="/start-a-project"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-4 w-full text-center bg-primary text-white px-8 py-3.5 rounded-full text-base font-semibold hover:bg-foreground transition-colors"
            >
              Start a Project
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  ClipboardList,
  BarChart3,
  Globe,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminModule, TeamProfile } from "@/lib/types";
import { hasModulePermission, SYSTEM_ROLE_LABELS } from "@/lib/rbac";

export default function AdminShell({
  profile,
  children,
}: {
  profile: TeamProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const allNavItems: Array<{
    module: AdminModule;
    href: string;
    matchPrefixes: string[];
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    {
      module: "dashboard",
      href: "/admin",
      matchPrefixes: ["/admin"],
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      module: "crm",
      href: "/admin/leads",
      matchPrefixes: ["/admin/leads"],
      label: "CRM",
      icon: Users,
    },
    {
      module: "clients",
      href: "/admin/clients",
      matchPrefixes: ["/admin/clients"],
      label: "Clients",
      icon: Briefcase,
    },
    {
      module: "operations",
      href: "/admin/operations",
      matchPrefixes: ["/admin/operations"],
      label: "Operations",
      icon: ClipboardList,
    },
    {
      module: "analytics",
      href: "/admin/analytics",
      matchPrefixes: ["/admin/analytics"],
      label: "Analytics",
      icon: BarChart3,
    },
    {
      module: "website",
      href: "/admin/website",
      matchPrefixes: ["/admin/website", "/admin/portfolio", "/admin/content"],
      label: "Website",
      icon: Globe,
    },
    {
      module: "administration",
      href: "/admin/settings",
      matchPrefixes: ["/admin/settings", "/admin/security"],
      label: "Administration",
      icon: ShieldCheck,
    },
  ];

  const navItems = allNavItems.filter((item) =>
    hasModulePermission(profile, item.module, "view")
  );

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF3E3] text-[#00563E] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#00563E] text-[#FAF3E3] px-5 py-3.5 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="rounded-lg bg-[#FAF3E3] px-2 py-1 inline-flex">
            <Image
              src="/logo.png"
              alt="D25"
              width={40}
              height={22}
              className="h-5 w-auto object-contain"
            />
          </span>
          <span className="font-heading text-lg font-bold text-white">
            D25 Workspace
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label="Toggle workspace menu"
          className="p-2 rounded-lg hover:bg-white/10"
        >
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? "flex" : "hidden"
        } lg:flex w-full lg:w-64 bg-[#00563E] text-[#FAF3E3] flex-col justify-between shrink-0 p-5`}
      >
        <div>
          <div className="hidden lg:flex items-center justify-between mb-8">
            <Link href="/admin" className="flex items-center gap-3">
              <span className="rounded-lg bg-[#FAF3E3] px-2.5 py-1.5 inline-flex">
                <Image
                  src="/logo.png"
                  alt="D25"
                  width={44}
                  height={24}
                  className="h-5 w-auto object-contain"
                />
              </span>
              <span className="font-heading text-lg font-bold text-white">
                Workspace
              </span>
            </Link>
            <Link
              href="/"
              target="_blank"
              title="View public website"
              className="text-[#FAF3E3]/70 hover:text-white"
            >
              <ExternalLink size={16} />
            </Link>
          </div>

          <nav aria-label="Admin Navigation" className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : item.matchPrefixes.some((p) => pathname.startsWith(p));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#277F53] text-white shadow-xs"
                      : "text-[#FAF3E3]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 space-y-3">
          <div>
            <p className="text-sm font-semibold text-white">{profile.full_name}</p>
            <p className="text-xs text-[#FAF3E3]/75">
              {SYSTEM_ROLE_LABELS[profile.system_role]}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 py-2 text-xs font-medium text-[#FAF3E3] hover:bg-white/10 transition-colors"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">{children}</div>
    </div>
  );
}

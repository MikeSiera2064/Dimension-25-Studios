"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CLIENT_STATUSES,
  ClientPaymentRecord,
  ClientRecord,
  LeadRecord,
  OPS_PROJECT_STATUSES,
  OperationsProjectRecord,
  OperationsTaskRecord,
  TeamProfile,
} from "@/lib/types";
import {
  ConversionFunnelChart,
  DepartmentStackedBarChart,
  MonthlyActivityBarChart,
  MonthlyTrendLineChart,
  RingBreakdownChart,
  formatInr,
} from "./DashboardCharts";
import { ArrowRight } from "lucide-react";

function getLast6MonthsKeys() {
  const result: Array<{ key: string; label: string }> = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-US", { month: "short" });
    result.push({ key, label });
  }
  return result;
}

function isWithinDateRange(
  iso: string | null | undefined,
  dateRange: "all" | "30d" | "90d" | "year",
  nowMs: number
): boolean {
  if (dateRange === "all" || !iso) return true;
  const t = new Date(iso).getTime();
  if (dateRange === "30d") return nowMs - t <= 30 * 86400000;
  if (dateRange === "90d") return nowMs - t <= 90 * 86400000;
  if (dateRange === "year") {
    return new Date(iso).getFullYear() === new Date(nowMs).getFullYear();
  }
  return true;
}

export default function DashboardOverviewClient({
  userName,
  leads,
  clients,
  projects,
  payments,
  tasks,
  team,
  mode = "dashboard",
}: {
  userName: string;
  leads: LeadRecord[];
  clients: ClientRecord[];
  projects: OperationsProjectRecord[];
  payments: ClientPaymentRecord[];
  tasks: OperationsTaskRecord[];
  team: TeamProfile[];
  mode?: "dashboard" | "analytics";
}) {
  const [nowMs] = useState(() => Date.now());
  const [dateRange, setDateRange] = useState<"all" | "30d" | "90d" | "year">("all");
  const [cityFilter, setCityFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [clientStatusFilter, setClientStatusFilter] = useState("All");
  const [projectStatusFilter, setProjectStatusFilter] = useState("All");
  const [memberFilter, setMemberFilter] = useState("All");

  const cities = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => l.location && set.add(l.location));
    clients.forEach((c) => c.location && set.add(c.location));
    return Array.from(set).sort();
  }, [leads, clients]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (!isWithinDateRange(l.created_at, dateRange, nowMs)) return false;
      if (cityFilter !== "All" && !(l.location || "").toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (serviceFilter !== "All" && !l.services_interested.some((s) => s.toLowerCase().includes(serviceFilter.toLowerCase()))) return false;
      if (memberFilter !== "All" && l.assigned_to !== memberFilter) return false;
      return true;
    });
  }, [leads, dateRange, nowMs, cityFilter, serviceFilter, memberFilter]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      if (!isWithinDateRange(c.created_at, dateRange, nowMs)) return false;
      if (cityFilter !== "All" && !(c.location || "").toLowerCase().includes(cityFilter.toLowerCase())) return false;
      if (serviceFilter !== "All" && !c.services_acquired.some((s) => s.toLowerCase().includes(serviceFilter.toLowerCase()))) return false;
      if (clientStatusFilter !== "All" && c.status !== clientStatusFilter) return false;
      if (memberFilter !== "All" && c.relationship_manager !== memberFilter && !c.assigned_team.includes(memberFilter)) return false;
      return true;
    });
  }, [clients, dateRange, nowMs, cityFilter, serviceFilter, clientStatusFilter, memberFilter]);

  const clientIdsSet = useMemo(() => new Set(filteredClients.map((c) => c.id)), [filteredClients]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (!isWithinDateRange(p.created_at, dateRange, nowMs)) return false;
      if (!clientIdsSet.has(p.client_id) && (cityFilter !== "All" || clientStatusFilter !== "All")) return false;
      if (serviceFilter !== "All" && p.department !== serviceFilter) return false;
      if (projectStatusFilter !== "All" && p.status !== projectStatusFilter) return false;
      if (memberFilter !== "All" && !p.assigned_team.includes(memberFilter)) return false;
      return true;
    });
  }, [projects, clientIdsSet, dateRange, nowMs, cityFilter, clientStatusFilter, serviceFilter, projectStatusFilter, memberFilter]);

  const filteredPayments = useMemo(() => {
    return payments.filter((pay) => {
      if (!isWithinDateRange(pay.paid_at || pay.created_at, dateRange, nowMs)) return false;
      if (!clientIdsSet.has(pay.client_id)) return false;
      return true;
    });
  }, [payments, clientIdsSet, dateRange, nowMs]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (!isWithinDateRange(t.created_at, dateRange, nowMs)) return false;
      if (serviceFilter !== "All" && t.department !== serviceFilter) return false;
      if (memberFilter !== "All" && t.assigned_to !== memberFilter) return false;
      return true;
    });
  }, [tasks, dateRange, nowMs, serviceFilter, memberFilter]);

  // 14 KPIs (strictly separating pipeline estimate, confirmed project revenue, actual collections, and outstanding)
  const confirmedRevenue = filteredProjects.reduce((sum, p) => sum + Number(p.project_value || 0), 0);
  const paymentsReceived = filteredPayments
    .filter((p) => p.status === "received")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const outstandingPayments = Math.max(0, confirmedRevenue - paymentsReceived);

  const openPipelineValue = filteredLeads
    .filter((l) => !["Won", "Lost", "Not Qualified"].includes(l.status))
    .reduce((sum, l) => sum + Number(l.estimated_value || 0), 0);

  const totalLeadsCount = filteredLeads.length;
  const wonLeadsCount = filteredLeads.filter((l) => l.status === "Won").length;
  const conversionRate = totalLeadsCount > 0 ? Math.round((wonLeadsCount / totalLeadsCount) * 100) : 0;

  const totalClientsCount = filteredClients.length;
  const activeClientsCount = filteredClients.filter((c) => ["Onboarding", "Active"].includes(c.status)).length;
  const totalProjectsCount = filteredProjects.length;
  const ongoingProjectsCount = filteredProjects.filter((p) => ["Planned", "In Progress", "In Review"].includes(p.status)).length;
  const completedProjectsCount = filteredProjects.filter((p) => p.status === "Completed").length;

  const pendingTasksCount = filteredTasks.filter((t) => t.status !== "Done").length;
  const upcomingMeetingsShoots = filteredTasks.filter(
    (t) =>
      (t.task_type === "meeting" || t.task_type === "shoot") &&
      t.status !== "Done" &&
      (!t.due_at || new Date(t.due_at).getTime() >= nowMs - 86400000)
  ).length;

  // Chart Datasets
  const months = getLast6MonthsKeys();

  const monthlyFinancialTrend = months.map((m) => ({
    label: m.label,
    revenue: filteredProjects
      .filter((p) => (p.created_at || "").startsWith(m.key))
      .reduce((s, p) => s + Number(p.project_value || 0), 0),
    payments: filteredPayments
      .filter((p) => p.status === "received" && (p.paid_at || p.created_at || "").startsWith(m.key))
      .reduce((s, p) => s + Number(p.amount || 0), 0),
  }));

  const monthlyActivity = months.map((m) => ({
    label: m.label,
    leads: filteredLeads.filter((l) => (l.created_at || "").startsWith(m.key)).length,
    clients: filteredClients.filter((c) => (c.created_at || "").startsWith(m.key)).length,
    completed: filteredProjects.filter(
      (p) => p.status === "Completed" && (p.completed_at || p.updated_at || "").startsWith(m.key)
    ).length,
  }));

  const clientServicePie = (["Technology", "Design", "Media"] as const).map((svc) => ({
    label: svc,
    value: filteredClients.filter((c) => c.services_acquired.includes(svc)).length,
  }));

  const projectStatusDoughnut = OPS_PROJECT_STATUSES.map((st) => ({
    label: st,
    value: filteredProjects.filter((p) => p.status === st).length,
  })).filter((i) => i.value > 0);

  const funnelStages = [
    { label: "Total Leads", count: filteredLeads.length },
    {
      label: "Contacted / Discovery",
      count: filteredLeads.filter((l) =>
        ["Contacted", "Discovery", "Proposal Sent", "Won"].includes(l.status)
      ).length,
    },
    {
      label: "Proposal Sent",
      count: filteredLeads.filter((l) =>
        ["Proposal Sent", "Won"].includes(l.status)
      ).length,
    },
    { label: "Won Leads", count: wonLeadsCount },
    { label: "Converted Clients", count: filteredClients.filter((c) => c.lead_id !== null).length },
  ];

  const deptStacked = (["Technology", "Design", "Media"] as const).map((dept) => {
    const dp = filteredProjects.filter((p) => p.department === dept);
    return {
      department: dept,
      planned: dp.filter((p) => p.status === "Planned").length,
      inProgress: dp.filter((p) => p.status === "In Progress").length,
      inReview: dp.filter((p) => p.status === "In Review").length,
      completed: dp.filter((p) => p.status === "Completed").length,
      onHold: dp.filter((p) => p.status === "On Hold").length,
    };
  });

  return (
    <div className="space-y-8 max-w-7xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#277F53] font-semibold mb-1">
            {mode === "analytics" ? "Business Intelligence" : "Executive Overview"}
          </p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#00563E]">
            {mode === "analytics" ? "Sales, Marketing, Finance & Operations Analytics" : `Welcome, ${userName}`}
          </h1>
          <p className="text-sm text-[#2B5949] mt-1">
            Live metrics calculated from database records. Pipeline estimates, confirmed revenue, collections, and outstanding balances are tracked separately.
          </p>
        </div>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-4">
        <select
          aria-label="Date range"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as "all" | "30d" | "90d" | "year")}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="all">All Dates</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="year">This Year</option>
        </select>

        <select
          aria-label="City filter"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="All">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          aria-label="Service category filter"
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="All">All Services</option>
          <option value="Technology">Technology</option>
          <option value="Design">Design</option>
          <option value="Media">Media</option>
        </select>

        <select
          aria-label="Client status filter"
          value={clientStatusFilter}
          onChange={(e) => setClientStatusFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="All">All Client Statuses</option>
          {CLIENT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Project status filter"
          value={projectStatusFilter}
          onChange={(e) => setProjectStatusFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="All">All Project Statuses</option>
          {OPS_PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Assigned member filter"
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-3 py-2 text-xs"
        >
          <option value="All">All Team Members</option>
          {team.map((m) => (
            <option key={m.id} value={m.id}>{m.full_name}</option>
          ))}
        </select>
      </div>

      {/* 14 KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Revenue (Confirmed)", value: formatInr(confirmedRevenue), accent: true },
          { label: "Payments Received", value: formatInr(paymentsReceived), accent: true },
          { label: "Outstanding Payments", value: formatInr(outstandingPayments), accent: false },
          { label: "Open Pipeline Value (Est.)", value: formatInr(openPipelineValue), accent: false },
          { label: "Lead Conversion Rate", value: `${conversionRate}%`, accent: false },
          { label: "Total Leads", value: String(totalLeadsCount), accent: false },
          { label: "Clients Closed (Won)", value: String(wonLeadsCount), accent: false },
          { label: "Total Clients", value: String(totalClientsCount), accent: false },
          { label: "Active Clients", value: String(activeClientsCount), accent: false },
          { label: "Total Projects", value: String(totalProjectsCount), accent: false },
          { label: "Ongoing Projects", value: String(ongoingProjectsCount), accent: false },
          { label: "Completed Projects", value: String(completedProjectsCount), accent: false },
          { label: "Pending Tasks", value: String(pendingTasksCount), accent: false },
          { label: "Upcoming Meetings & Shoots", value: String(upcomingMeetingsShoots), accent: false },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-2xl border p-4 ${
              kpi.accent
                ? "bg-[#00563E] text-[#FAF3E3] border-[#00563E]"
                : "bg-[#EFE7D3]/50 text-[#00563E] border-[#00563E]/15"
            }`}
          >
            <p className={`text-[11px] uppercase tracking-wider mb-1.5 ${kpi.accent ? "text-[#FAF3E3]/75" : "text-[#2B5949]"}`}>
              {kpi.label}
            </p>
            <p className="font-heading text-2xl font-bold">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* 6 Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Monthly Revenue &amp; Payment Trends
          </h2>
          <MonthlyTrendLineChart data={monthlyFinancialTrend} />
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Monthly Leads, Conversions &amp; Completions
          </h2>
          <MonthlyActivityBarChart data={monthlyActivity} />
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Client Distribution by Service Category
          </h2>
          <RingBreakdownChart items={clientServicePie} variant="pie" />
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Project Status Distribution
          </h2>
          <RingBreakdownChart items={projectStatusDoughnut} variant="doughnut" />
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Lead-to-Client Conversion Pipeline
          </h2>
          <ConversionFunnelChart stages={funnelStages} />
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Department-wise Project Distribution
          </h2>
          <DepartmentStackedBarChart rows={deptStacked} />
        </section>
      </div>

      {mode === "dashboard" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/leads"
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 flex items-center justify-between hover:bg-white/70 transition-colors"
          >
            <div>
              <p className="font-heading text-lg font-bold">CRM Pipeline</p>
              <p className="text-xs text-[#2B5949]">Follow-ups &amp; Won conversion</p>
            </div>
            <ArrowRight size={17} />
          </Link>
          <Link
            href="/admin/clients"
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 flex items-center justify-between hover:bg-white/70 transition-colors"
          >
            <div>
              <p className="font-heading text-lg font-bold">Clients &amp; SOP</p>
              <p className="text-xs text-[#2B5949]">Onboarding, SWOT &amp; payments</p>
            </div>
            <ArrowRight size={17} />
          </Link>
          <Link
            href="/admin/operations"
            className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 flex items-center justify-between hover:bg-white/70 transition-colors"
          >
            <div>
              <p className="font-heading text-lg font-bold">Operations</p>
              <p className="text-xs text-[#2B5949]">Projects, revisions &amp; shoots</p>
            </div>
            <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  ClientRecord,
  DivisionName,
  OPS_PROJECT_STATUSES,
  OperationsProjectRecord,
  OperationsTaskRecord,
  OpsProjectStatus,
  TeamProfile,
} from "@/lib/types";
import { formatInr } from "./DashboardCharts";
import { Plus, X, AlertCircle } from "lucide-react";

export default function OperationsManagerClient({
  initialProjects,
  initialTasks,
  clients,
  teamMembers,
  canCreate,
  canEdit,
}: {
  initialProjects: OperationsProjectRecord[];
  initialTasks: OperationsTaskRecord[];
  clients: ClientRecord[];
  teamMembers: TeamProfile[];
  canCreate: boolean;
  canEdit: boolean;
}) {
  const [tab, setTab] = useState<"projects" | "tasks">("projects");
  const [projects, setProjects] = useState<OperationsProjectRecord[]>(initialProjects);
  const [tasks, setTasks] = useState<OperationsTaskRecord[]>(initialTasks);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Project Modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [pClientId, setPClientId] = useState(clients[0]?.id || "");
  const [pTitle, setPTitle] = useState("");
  const [pDept, setPDept] = useState<DivisionName>("Technology");
  const [pValue, setPValue] = useState("");
  const [pDeadline, setPDeadline] = useState("");
  const [pTeam, setPTeam] = useState<string[]>([]);

  // Task Modal
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [tTitle, setTTitle] = useState("");
  const [tClientId, setTClientId] = useState("");
  const [tDept, setTDept] = useState<OperationsTaskRecord["department"]>("General");
  const [tType, setTType] = useState<OperationsTaskRecord["task_type"]>("task");
  const [tPriority, setTPriority] = useState<OperationsTaskRecord["priority"]>("Medium");
  const [tAssigned, setTAssigned] = useState("");
  const [tDue, setTDue] = useState("");

  const clientName = (id: string | null) => {
    const c = clients.find((x) => x.id === id);
    return c ? c.company_name || c.contact_name : "Internal / General";
  };

  const memberName = (id: string | null) =>
    teamMembers.find((m) => m.id === id)?.full_name || "Unassigned";

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/operations/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: pClientId,
          title: pTitle,
          department: pDept,
          project_value: Number(pValue || 0),
          deadline: pDeadline || null,
          assigned_team: pTeam,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create project");
        return;
      }
      setProjects((prev) => [data.project, ...prev]);
      setShowProjectModal(false);
      setPTitle("");
      setPValue("");
      setPDeadline("");
      setPTeam([]);
    } finally {
      setSaving(false);
    }
  }

  async function updateProject(id: string, patch: Record<string, unknown>) {
    if (!canEdit) return;
    const res = await fetch("/api/admin/operations/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (res.ok && data.project) {
      setProjects((prev) => prev.map((p) => (p.id === id ? data.project : p)));
    }
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/operations/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tTitle,
          client_id: tClientId || null,
          department: tDept,
          task_type: tType,
          priority: tPriority,
          assigned_to: tAssigned || null,
          due_at: tDue ? new Date(tDue).toISOString() : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create task");
        return;
      }
      setTasks((prev) => [data.task, ...prev]);
      setShowTaskModal(false);
      setTTitle("");
      setTDue("");
    } finally {
      setSaving(false);
    }
  }

  async function updateTask(id: string, patch: Record<string, unknown>) {
    if (!canEdit) return;
    const res = await fetch("/api/admin/operations/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (res.ok && data.task) {
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#00563E]">
            Operations &amp; Production
          </h1>
          <p className="text-sm text-[#2B5949]">
            Client projects, design revision limits, tasks, content workflows, and media shoot schedules.
          </p>
        </div>

        <div className="flex gap-2">
          {canCreate && (
            <>
              <button
                type="button"
                disabled={clients.length === 0}
                onClick={() => {
                  setError(null);
                  setPClientId(clients[0]?.id || "");
                  setShowProjectModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-4 py-2 text-xs font-semibold hover:bg-[#00563E] disabled:opacity-50"
              >
                <Plus size={14} /> New Project
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setShowTaskModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00563E]/25 px-4 py-2 text-xs font-semibold text-[#00563E] hover:bg-white"
              >
                <Plus size={14} /> New Task / Shoot
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#00563E]/15 pb-3">
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === "projects"
              ? "bg-[#00563E] text-[#FAF3E3]"
              : "bg-[#EFE7D3] text-[#00563E]"
          }`}
        >
          Client Projects ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("tasks")}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === "tasks"
              ? "bg-[#00563E] text-[#FAF3E3]"
              : "bg-[#EFE7D3] text-[#00563E]"
          }`}
        >
          Tasks, Content &amp; Shoots ({tasks.length})
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {tab === "projects" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/40 p-10 text-center text-sm text-[#2B5949]">
              No operations projects yet. Add a client first, then create a project.
            </div>
          ) : (
            projects.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#277F53]/15 text-[#00563E] font-semibold">
                    {p.department}
                  </span>
                  <span className="font-semibold text-[#00563E]">
                    {formatInr(p.project_value)}
                  </span>
                </div>

                <div>
                  <h2 className="font-heading text-xl font-bold text-[#00563E]">
                    {p.title}
                  </h2>
                  <p className="text-xs text-[#2B5949]">{clientName(p.client_id)}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[11px] text-[#2B5949] mb-1">Status</label>
                    <select
                      disabled={!canEdit}
                      value={p.status}
                      onChange={(e) =>
                        updateProject(p.id, { status: e.target.value as OpsProjectStatus })
                      }
                      className="w-full rounded-lg border border-[#00563E]/20 bg-white px-2 py-1.5 text-xs"
                    >
                      {OPS_PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#2B5949] mb-1">
                      Revisions (max {p.max_revisions})
                    </label>
                    <div className="flex items-center gap-2 bg-white rounded-lg border border-[#00563E]/20 px-2.5 py-1.5">
                      <span className="font-semibold">{p.revisions_used}</span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(p.id, {
                              revisions_used: p.revisions_used + 1,
                            })
                          }
                          className="ml-auto text-[11px] font-semibold text-[#277F53]"
                        >
                          +1
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#2B5949]">
                  Deadline: {p.deadline ? new Date(p.deadline).toLocaleDateString() : "Not set"}
                </p>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#00563E]/15 bg-[#EFE7D3]/80 text-xs uppercase tracking-wider text-[#2B5949]">
                  <th className="py-3 px-4">Task / Event</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Type / Dept</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Assigned</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#2B5949]">
                      No tasks, content workflows, or shoots scheduled yet.
                    </td>
                  </tr>
                ) : (
                  tasks.map((t) => (
                    <tr key={t.id} className="border-b border-[#00563E]/10">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#00563E]">{t.title}</p>
                        {t.due_at && (
                          <p className="text-xs text-[#2B5949]">
                            Due: {new Date(t.due_at).toLocaleString()}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">{clientName(t.client_id)}</td>
                      <td className="py-3 px-4 text-xs">
                        <span className="uppercase font-semibold">{t.task_type}</span> · {t.department}
                      </td>
                      <td className="py-3 px-4 text-xs">{t.priority}</td>
                      <td className="py-3 px-4 text-xs">{memberName(t.assigned_to)}</td>
                      <td className="py-3 px-4">
                        <select
                          disabled={!canEdit}
                          value={t.status}
                          onChange={(e) => updateTask(t.id, { status: e.target.value })}
                          className="rounded-lg border border-[#00563E]/20 bg-white px-2.5 py-1 text-xs"
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Review">Review</option>
                          <option value="Done">Done</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={createProject}
            className="w-full max-w-lg rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">New Client Project</h2>
              <button type="button" onClick={() => setShowProjectModal(false)}>
                <X size={20} />
              </button>
            </div>
            <select
              required
              value={pClientId}
              onChange={(e) => setPClientId(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name || c.contact_name} ({c.client_code})
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Project Title *"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={pDept}
                onChange={(e) => setPDept(e.target.value as DivisionName)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Media">Media</option>
              </select>
              <input
                type="number"
                min="0"
                placeholder="Value (INR)"
                value={pValue}
                onChange={(e) => setPValue(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={pDeadline}
                onChange={(e) => setPDeadline(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <p className="text-xs font-semibold mb-1.5">Assign Team</p>
              <div className="flex flex-wrap gap-2">
                {teamMembers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setPTeam((prev) =>
                        prev.includes(m.id)
                          ? prev.filter((x) => x !== m.id)
                          : [...prev, m.id]
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs border ${
                      pTeam.includes(m.id)
                        ? "bg-[#277F53] text-white border-[#277F53]"
                        : "bg-white text-[#00563E] border-[#00563E]/20"
                    }`}
                  >
                    {m.full_name}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold"
            >
              {saving ? "Creating..." : "Create Project"}
            </button>
          </form>
        </div>
      )}

      {/* New Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={createTask}
            className="w-full max-w-lg rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">New Task / Meeting / Shoot</h2>
              <button type="button" onClick={() => setShowTaskModal(false)}>
                <X size={20} />
              </button>
            </div>
            <input
              required
              placeholder="Title *"
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={tType}
                onChange={(e) => setTType(e.target.value as OperationsTaskRecord["task_type"])}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="task">Task</option>
                <option value="meeting">Meeting</option>
                <option value="shoot">Media Shoot</option>
                <option value="content">Content Creation</option>
                <option value="follow_up">Follow-up</option>
              </select>
              <select
                value={tDept}
                onChange={(e) => setTDept(e.target.value as OperationsTaskRecord["department"])}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="General">General</option>
                <option value="Technology">Technology</option>
                <option value="Design">Design</option>
                <option value="Media">Media</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
              </select>
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as OperationsTaskRecord["priority"])}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
              <select
                value={tAssigned}
                onChange={(e) => setTAssigned(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="">Assign Member</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.full_name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={tClientId}
                onChange={(e) => setTClientId(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              >
                <option value="">No Client (Internal)</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company_name || c.contact_name}
                  </option>
                ))}
              </select>
              <input
                type="datetime-local"
                value={tDue}
                onChange={(e) => setTDue(e.target.value)}
                className="rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold"
            >
              {saving ? "Saving..." : "Save Task"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

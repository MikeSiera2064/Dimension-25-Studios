"use client";

import { useState } from "react";
import {
  AdminModule,
  AuditLogRecord,
  PermissionAction,
  SiteSettingsRecord,
  SubmissionLogRecord,
  SystemRole,
  TeamProfile,
} from "@/lib/types";
import {
  ADMIN_MODULES,
  resolveEffectivePermissions,
  SYSTEM_ROLE_LABELS,
} from "@/lib/rbac";
import { AlertCircle, CheckCircle2, Plus, Shield, X } from "lucide-react";

const PERMISSION_ACTIONS: PermissionAction[] = ["view", "create", "edit", "delete"];

export default function SettingsTeamMonitoringClient({
  initialSettings,
  initialTeam,
  submissionLogs,
  auditLogs,
}: {
  initialSettings: SiteSettingsRecord;
  initialTeam: TeamProfile[];
  submissionLogs: SubmissionLogRecord[];
  auditLogs: AuditLogRecord[];
}) {
  const [settings, setSettings] = useState<SiteSettingsRecord>(initialSettings);
  const [locationsText, setLocationsText] = useState(
    initialSettings.locations.join(", ")
  );
  const [team, setTeam] = useState<TeamProfile[]>(initialTeam);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Permission Editor Modal
  const [permMember, setPermMember] = useState<TeamProfile | null>(null);

  // New Team Member Modal
  const [showNewMember, setShowNewMember] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRoleTitle, setNewRoleTitle] = useState("");
  const [newSystemRole, setNewSystemRole] = useState<SystemRole>("sales");

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const payload = {
        ...settings,
        locations: locationsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save settings");
        return;
      }
      setSettings(data.settings);
      setMsg("Website settings updated.");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(member: TeamProfile) {
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(member),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update team profile");
        return;
      }
      setTeam((prev) =>
        prev.map((m) => (m.id === member.id ? data.profile : m))
      );
      setMsg(`Updated ${member.full_name}.`);
      setPermMember(null);
    } finally {
      setSaving(false);
    }
  }

  async function createMember(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail,
          password: newPassword,
          full_name: newName,
          role_title: newRoleTitle,
          system_role: newSystemRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create team member");
        return;
      }
      setTeam((prev) => [...prev, data.profile]);
      setMsg(`Created account for ${data.profile.full_name}.`);
      setShowNewMember(false);
      setNewEmail("");
      setNewPassword("");
      setNewName("");
      setNewRoleTitle("");
    } finally {
      setSaving(false);
    }
  }

  function togglePerm(mod: AdminModule, action: PermissionAction) {
    if (!permMember || permMember.system_role === "cto_admin" || mod === "administration") {
      return;
    }
    const resolved = resolveEffectivePermissions(permMember);
    const nextVal = !resolved[mod][action];
    const nextPerms = {
      ...(permMember.module_permissions || {}),
      [mod]: {
        ...resolved[mod],
        [action]: nextVal,
      },
    };
    setPermMember({ ...permMember, module_permissions: nextPerms });
  }

  return (
    <div className="space-y-10 max-w-6xl">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[#277F53] font-semibold mb-1">
          CTO Administration Console
        </p>
        <h1 className="font-heading text-3xl font-bold text-[#00563E]">
          Team &amp; Access Management, Website Settings &amp; Logs
        </h1>
        <p className="text-sm text-[#2B5949] mt-1">
          Mayur remains sole CTO system administrator. Grant or revoke module-wise permissions, manage accounts, and monitor audit logs.
        </p>
      </header>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-700/25 bg-emerald-50 p-3 text-xs text-emerald-900">
          <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
          <span>{msg}</span>
        </div>
      )}

      {/* Team & Module-wise RBAC */}
      <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#00563E]">
              Team Accounts &amp; Module Permissions
            </h2>
            <p className="text-xs text-[#2B5949]">
              Create team accounts, assign roles, toggle account status, and configure view/create/edit/delete permissions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowNewMember(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#277F53] text-white px-4 py-2 text-xs font-semibold hover:bg-[#00563E]"
          >
            <Plus size={14} /> Add Team Member
          </button>
        </div>

        <div className="space-y-3">
          {team.map((member) => (
            <div
              key={member.id}
              className="rounded-xl border border-[#00563E]/10 bg-white/75 p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
            >
              <div className="lg:col-span-3">
                <p className="font-semibold text-sm">{member.full_name}</p>
                <p className="text-xs text-[#2B5949]">{member.email}</p>
              </div>
              <input
                value={member.role_title}
                onChange={(e) =>
                  setTeam((prev) =>
                    prev.map((m) =>
                      m.id === member.id ? { ...m, role_title: e.target.value } : m
                    )
                  )
                }
                className="lg:col-span-2 rounded-lg border border-[#00563E]/20 px-2.5 py-1.5 text-xs"
              />
              <select
                value={member.system_role}
                onChange={(e) =>
                  setTeam((prev) =>
                    prev.map((m) =>
                      m.id === member.id
                        ? { ...m, system_role: e.target.value as SystemRole }
                        : m
                    )
                  )
                }
                className="lg:col-span-3 rounded-lg border border-[#00563E]/20 px-2.5 py-1.5 text-xs"
              >
                {Object.entries(SYSTEM_ROLE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="lg:col-span-2 flex flex-col gap-1 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={member.is_active}
                    onChange={(e) =>
                      setTeam((prev) =>
                        prev.map((m) =>
                          m.id === member.id
                            ? { ...m, is_active: e.target.checked }
                            : m
                        )
                      )
                    }
                  />
                  Active
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={member.show_on_website}
                    onChange={(e) =>
                      setTeam((prev) =>
                        prev.map((m) =>
                          m.id === member.id
                            ? { ...m, show_on_website: e.target.checked }
                            : m
                        )
                      )
                    }
                  />
                  Public Team
                </label>
              </div>
              <div className="lg:col-span-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setPermMember(member)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#00563E]/25 px-3 py-1.5 text-xs font-semibold hover:bg-[#EFE7D3]"
                >
                  <Shield size={12} /> Perms
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveProfile(member)}
                  className="rounded-full bg-[#00563E] text-white px-4 py-1.5 text-xs font-semibold hover:bg-[#277F53]"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Website Settings */}
      <form
        onSubmit={saveSettings}
        className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 space-y-5"
      >
        <h2 className="font-heading text-2xl font-bold text-[#00563E]">
          Website Settings (Single Source of Truth)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Studio Name</label>
            <input
              value={settings.studio_name}
              onChange={(e) =>
                setSettings({ ...settings, studio_name: e.target.value })
              }
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Verified Email</label>
            <input
              value={settings.email || ""}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Verified Phone</label>
            <input
              value={settings.phone || ""}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              placeholder="+91 ..."
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Link</label>
            <input
              value={settings.whatsapp || ""}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp: e.target.value })
              }
              placeholder="https://wa.me/91..."
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Operating Locations (comma-separated)
            </label>
            <input
              value={locationsText}
              onChange={(e) => setLocationsText(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Headline</label>
            <input
              value={settings.hero_headline}
              onChange={(e) =>
                setSettings({ ...settings, hero_headline: e.target.value })
              }
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#277F53] text-white px-6 py-2.5 text-sm font-semibold hover:bg-[#00563E]"
        >
          {saving ? "Saving..." : "Save Website Settings"}
        </button>
      </form>

      {/* Form Health & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Form Health &amp; Spam Monitoring
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
            {submissionLogs.length === 0 ? (
              <p className="text-[#2B5949]">No inquiry events logged yet.</p>
            ) : (
              submissionLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg bg-white/75 border border-[#00563E]/10 p-2.5 flex justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold uppercase">{log.status}</span> ·{" "}
                    <span>{log.source_type || log.endpoint}</span>
                    {log.error_message && (
                      <p className="text-red-700 mt-0.5">{log.error_message}</p>
                    )}
                  </div>
                  <span className="text-[#2B5949] shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/45 p-6">
          <h2 className="font-heading text-xl font-bold text-[#00563E] mb-4">
            Team Activity &amp; Audit Logs
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
            {auditLogs.length === 0 ? (
              <p className="text-[#2B5949]">No admin actions recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg bg-white/75 border border-[#00563E]/10 p-2.5 flex justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold">{log.action}</span>{" "}
                    <span className="text-[#2B5949]">({log.resource_type})</span>
                    <p className="text-[#2B5949]">{log.actor_email || "System"}</p>
                  </div>
                  <span className="text-[#2B5949] shrink-0">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Module-wise Permissions Modal */}
      {permMember && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-heading text-2xl font-bold">
                  Module Permissions — {permMember.full_name}
                </h2>
                <p className="text-xs text-[#2B5949]">
                  {SYSTEM_ROLE_LABELS[permMember.system_role]}
                </p>
              </div>
              <button type="button" onClick={() => setPermMember(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#00563E]/15 uppercase text-[#2B5949]">
                    <th className="py-2 pr-3">Module</th>
                    {PERMISSION_ACTIONS.map((act) => (
                      <th key={act} className="py-2 px-3 text-center">
                        {act}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ADMIN_MODULES.map((mod) => {
                    const effective = resolveEffectivePermissions(permMember)[mod.id];
                    const locked =
                      permMember.system_role === "cto_admin" ||
                      mod.id === "administration";
                    return (
                      <tr key={mod.id} className="border-b border-[#00563E]/10">
                        <td className="py-2.5 pr-3 font-semibold text-[#00563E]">
                          {mod.label}
                          {mod.id === "administration" && (
                            <span className="ml-1.5 text-[10px] text-[#2B5949] font-normal">
                              (CTO only)
                            </span>
                          )}
                        </td>
                        {PERMISSION_ACTIONS.map((act) => (
                          <td key={act} className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              disabled={locked}
                              checked={effective[act]}
                              onChange={() => togglePerm(mod.id, act)}
                              className="h-4 w-4 accent-[#277F53]"
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPermMember(null)}
                className="rounded-full border border-[#00563E]/25 px-5 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveProfile(permMember)}
                className="rounded-full bg-[#277F53] text-white px-5 py-2 text-xs font-semibold"
              >
                {saving ? "Saving..." : "Save Permissions"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showNewMember && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={createMember}
            className="w-full max-w-md rounded-3xl bg-[#FAF3E3] p-6 md:p-8 space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-heading text-2xl font-bold">Add Team Member</h2>
              <button type="button" onClick={() => setShowNewMember(false)}>
                <X size={20} />
              </button>
            </div>
            <input
              required
              placeholder="Full Name *"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Work Email *"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Initial Password (min 8 chars) *"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Role Title (e.g. Designer, Developer) *"
              value={newRoleTitle}
              onChange={(e) => setNewRoleTitle(e.target.value)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            />
            <select
              value={newSystemRole}
              onChange={(e) => setNewSystemRole(e.target.value as SystemRole)}
              className="w-full rounded-xl border border-[#00563E]/20 bg-white px-3 py-2 text-sm"
            >
              {Object.entries(SYSTEM_ROLE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold"
            >
              {saving ? "Creating..." : "Create Account"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

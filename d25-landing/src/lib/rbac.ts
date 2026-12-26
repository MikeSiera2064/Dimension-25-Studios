import {
  AdminModule,
  ModulePermissionSet,
  ModulePermissionsMap,
  PermissionAction,
  SystemRole,
  TeamProfile,
} from "./types";

export const SYSTEM_ROLE_LABELS: Record<SystemRole, string> = {
  cto_admin: "Co-founder & CTO (System Admin)",
  ceo_oversight: "Founder & CEO (Business Oversight)",
  sales: "Co-founder — Sales",
  marketing: "Co-founder — Marketing & Research",
  cinematography: "Co-founder — Cinematography",
};

export const ADMIN_MODULES: Array<{ id: AdminModule; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "crm", label: "CRM" },
  { id: "clients", label: "Clients" },
  { id: "operations", label: "Operations" },
  { id: "analytics", label: "Analytics" },
  { id: "website", label: "Website" },
  { id: "administration", label: "Administration" },
];

const FULL: ModulePermissionSet = { view: true, create: true, edit: true, delete: true };
const VIEW_CREATE_EDIT: ModulePermissionSet = { view: true, create: true, edit: true, delete: false };
const VIEW_EDIT: ModulePermissionSet = { view: true, create: false, edit: true, delete: false };
const VIEW_ONLY: ModulePermissionSet = { view: true, create: false, edit: false, delete: false };
const NONE: ModulePermissionSet = { view: false, create: false, edit: false, delete: false };

export function getDefaultPermissionsForRole(
  role: SystemRole
): Record<AdminModule, ModulePermissionSet> {
  switch (role) {
    case "cto_admin":
      return {
        dashboard: FULL,
        crm: FULL,
        clients: FULL,
        operations: FULL,
        analytics: FULL,
        website: FULL,
        administration: FULL,
      };
    case "ceo_oversight":
      return {
        dashboard: VIEW_ONLY,
        crm: VIEW_CREATE_EDIT,
        clients: VIEW_CREATE_EDIT,
        operations: VIEW_CREATE_EDIT,
        analytics: VIEW_ONLY,
        website: VIEW_CREATE_EDIT,
        administration: NONE,
      };
    case "sales":
      return {
        dashboard: VIEW_ONLY,
        crm: VIEW_CREATE_EDIT,
        clients: VIEW_CREATE_EDIT,
        operations: VIEW_ONLY,
        analytics: VIEW_ONLY,
        website: NONE,
        administration: NONE,
      };
    case "marketing":
      return {
        dashboard: VIEW_ONLY,
        crm: VIEW_EDIT,
        clients: VIEW_EDIT,
        operations: VIEW_CREATE_EDIT,
        analytics: VIEW_ONLY,
        website: VIEW_CREATE_EDIT,
        administration: NONE,
      };
    case "cinematography":
      return {
        dashboard: VIEW_ONLY,
        crm: VIEW_EDIT,
        clients: VIEW_EDIT,
        operations: VIEW_CREATE_EDIT,
        analytics: NONE,
        website: VIEW_CREATE_EDIT,
        administration: NONE,
      };
  }
}

export function resolveEffectivePermissions(
  profile: Pick<TeamProfile, "system_role" | "module_permissions">
): Record<AdminModule, ModulePermissionSet> {
  const defaults = getDefaultPermissionsForRole(profile.system_role);
  if (profile.system_role === "cto_admin") {
    return defaults;
  }

  const overrides: ModulePermissionsMap = profile.module_permissions || {};
  const result = { ...defaults };

  for (const mod of ADMIN_MODULES) {
    if (mod.id === "administration") {
      result[mod.id] = NONE;
      continue;
    }
    const ov = overrides[mod.id];
    if (ov) {
      result[mod.id] = {
        view: ov.view ?? defaults[mod.id].view,
        create: ov.create ?? defaults[mod.id].create,
        edit: ov.edit ?? defaults[mod.id].edit,
        delete: ov.delete ?? defaults[mod.id].delete,
      };
    }
  }

  return result;
}

export function hasModulePermission(
  profile: Pick<TeamProfile, "system_role" | "module_permissions">,
  module: AdminModule,
  action: PermissionAction
): boolean {
  if (profile.system_role === "cto_admin") return true;
  if (module === "administration") return false;
  const resolved = resolveEffectivePermissions(profile);
  return Boolean(resolved[module]?.[action]);
}

export function isCtoAdmin(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canManageSystemSettings(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canManageTeamProfiles(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canViewMonitoring(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canViewAllLeads(role: SystemRole): boolean {
  return role === "cto_admin" || role === "ceo_oversight" || role === "sales";
}

export function canCreateLeads(role: SystemRole): boolean {
  return role === "cto_admin" || role === "ceo_oversight" || role === "sales";
}

export function canDeleteLeads(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canEditPortfolio(role: SystemRole): boolean {
  return (
    role === "cto_admin" ||
    role === "ceo_oversight" ||
    role === "marketing" ||
    role === "cinematography"
  );
}

// Website publishing remains strictly restricted to the CTO
export function canPublishPortfolio(role: SystemRole): boolean {
  return role === "cto_admin";
}

export function canManageServices(role: SystemRole): boolean {
  return role === "cto_admin" || role === "ceo_oversight";
}

export function canManageTestimonials(role: SystemRole): boolean {
  return role === "cto_admin" || role === "ceo_oversight" || role === "marketing";
}

import { ClientSopItem, ClientSwot } from "./types";

export const DEFAULT_CLIENT_SWOT: ClientSwot = {
  strengths: "",
  weaknesses: "",
  opportunities: "",
  threats: "",
  doc_notes: "",
};

export function createDefaultClientSop(
  convertedFromLead = false
): ClientSopItem[] {
  const now = new Date().toISOString();

  const items: Array<{
    id: string;
    section: ClientSopItem["section"];
    label: string;
    prechecked?: boolean;
  }> = [
    // A. Client Acquisition
    { id: "acq-bringing", section: "A. Client Acquisition", label: "Client bringing", prechecked: convertedFromLead },
    { id: "acq-outreach", section: "A. Client Acquisition", label: "Outreach", prechecked: convertedFromLead },
    { id: "acq-referrals", section: "A. Client Acquisition", label: "Client referrals" },
    { id: "acq-discussions", section: "A. Client Acquisition", label: "Discussions", prechecked: convertedFromLead },
    { id: "acq-perspective", section: "A. Client Acquisition", label: "Understanding client perspective", prechecked: convertedFromLead },

    // B. Client Analysis
    { id: "ana-specialization", section: "B. Client Analysis", label: "Specialization" },
    { id: "ana-requirement", section: "B. Client Analysis", label: "Requirement analysis" },
    { id: "ana-swot", section: "B. Client Analysis", label: "SWOT analysis" },
    { id: "ana-doc", section: "B. Client Analysis", label: "Documentation (DOC)" },

    // C. Client Onboarding
    { id: "onb-meetings", section: "C. Client Onboarding", label: "Online / offline meetings" },
    { id: "onb-internal", section: "C. Client Onboarding", label: "Internal meeting" },
    { id: "onb-advance", section: "C. Client Onboarding", label: "50% advance payment" },

    // D. Client Management & Execution
    { id: "exe-group", section: "D. Client Management & Execution", label: "1. Group creation" },
    { id: "exe-strategy", section: "D. Client Management & Execution", label: "2. Strategy and execution" },
    { id: "exe-calls", section: "D. Client Management & Execution", label: "3. Two-day calls" },
    { id: "exe-shoot", section: "D. Client Management & Execution", label: "4. Shoot date scheduling" },

    // E. Client Policies (retained verbatim without additional policies)
    { id: "pol-advance", section: "E. Client Policies", label: "50% advance payment." },
    { id: "pol-revisions", section: "E. Client Policies", label: "Designs — maximum 3 revisions." },
    { id: "pol-exiting", section: "E. Client Policies", label: "Exiting — 1 month, complete payment." },
  ];

  return items.map((item) => ({
    id: item.id,
    section: item.section,
    label: item.label,
    completed: Boolean(item.prechecked),
    scheduled_date: null,
    reminder_date: null,
    notes: "",
    completed_at: item.prechecked ? now : null,
  }));
}

export function calculateSopProgress(checklist: ClientSopItem[] | undefined): {
  completed: number;
  total: number;
  percent: number;
} {
  if (!checklist || checklist.length === 0) {
    return { completed: 0, total: 19, percent: 0 };
  }
  const completed = checklist.filter((i) => i.completed).length;
  const total = checklist.length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

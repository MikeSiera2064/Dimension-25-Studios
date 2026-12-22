import type { DivisionSlug } from "./services";

export type WorkCategory = "All" | "Technology" | "Design" | "Media" | "Concepts";

export interface WorkItem {
  slug: string;
  title: string;
  clientOrContext: string;
  category: Exclude<WorkCategory, "All">;
  divisions: DivisionSlug[];
  status: "Visual Showcase" | "Studio Concept";
  summary: string;
  scopeNotes: string[];
  cover: string;
  gallery: string[];
  has3DModel?: boolean;
  featured: boolean;
}

export const workCategories: WorkCategory[] = [
  "All",
  "Design",
  "Media",
  "Technology",
  "Concepts",
];

// Uses only real visual assets currently stored in /public.
// Unverified client metrics or unapproved case-study narratives are intentionally omitted until confirmed.
export const workItems: WorkItem[] = [
  {
    slug: "chadda-ji-visual-identity",
    title: "Chadda Ji",
    clientOrContext: "Brand Identity & Visual Presentation",
    category: "Design",
    divisions: ["design"],
    status: "Visual Showcase",
    summary:
      "Brand identity and visual communication artwork crafted to build a distinct, memorable presence across print and digital collateral.",
    scopeNotes: [
      "Visual identity direction and brand presentation",
      "High-contrast typographic and packaging/collateral framing",
      "Detailed case-study credits pending final project handoff",
    ],
    cover: "/chadda ji.jpeg",
    gallery: ["/chadda ji.jpeg"],
    featured: true,
  },
  {
    slug: "bella-brand-visuals",
    title: "Bella Visual Series",
    clientOrContext: "Product & Campaign Visuals",
    category: "Media",
    divisions: ["media", "design"],
    status: "Visual Showcase",
    summary:
      "A cohesive suite of product and campaign visuals combining art direction, composition, and brand-aligned color styling.",
    scopeNotes: [
      "Product and campaign visual styling",
      "Multi-frame asset series for social and digital showcase",
      "Detailed deliverables and credits pending confirmation",
    ],
    cover: "/bella1.jpeg",
    gallery: ["/bella1.jpeg", "/bella2.jpeg", "/bella  3.jpeg"],
    featured: true,
  },
  {
    slug: "b-orbit-campaign",
    title: "B-ORBIT",
    clientOrContext: "Event & Marketing Visual Collateral",
    category: "Design",
    divisions: ["design"],
    status: "Visual Showcase",
    summary:
      "Promotional visual collateral and structured campaign compositions designed for high-visibility event and digital distribution.",
    scopeNotes: [
      "Promotional layout and visual hierarchy",
      "Multi-format creative deliverables",
      "Detailed scope and attribution pending final verification",
    ],
    cover: "/borbit.jpeg",
    gallery: ["/borbit.jpeg", "/b orbit 2.jpeg"],
    featured: true,
  },
  {
    slug: "credai-event-visuals",
    title: "CREDAI Event Creative",
    clientOrContext: "Real Estate & Event Collateral",
    category: "Design",
    divisions: ["design"],
    status: "Visual Showcase",
    summary:
      "Event-focused visual artwork tailored for real estate and industry showcase communication.",
    scopeNotes: [
      "Event visual communication design",
      "Print and digital promotional formatting",
      "Attribution and usage details pending final confirmation",
    ],
    cover: "/credai.jpeg",
    gallery: ["/credai.jpeg"],
    featured: true,
  },
  {
    slug: "bananza-campaign",
    title: "Bananza",
    clientOrContext: "Brand & Product Visuals",
    category: "Media",
    divisions: ["media", "design"],
    status: "Visual Showcase",
    summary:
      "Playful, product-forward visual creative crafted for consumer engagement across digital channels.",
    scopeNotes: [
      "Product-centered visual composition",
      "Campaign creative asset",
    ],
    cover: "/bananza.jpeg",
    gallery: ["/bananza.jpeg"],
    featured: false,
  },
  {
    slug: "menvad-showcase",
    title: "Menvad",
    clientOrContext: "Brand Presentation Asset",
    category: "Design",
    divisions: ["design"],
    status: "Visual Showcase",
    summary:
      "Clean brand presentation artwork structured around clarity, typography, and modern product framing.",
    scopeNotes: [
      "Brand presentation visual asset",
      "Layout and art direction",
    ],
    cover: "/menvad.jpeg",
    gallery: ["/menvad.jpeg"],
    featured: false,
  },
  {
    slug: "espresso-burst-3d-concept",
    title: "Espresso Burst 3D Concept",
    clientOrContext: "D25 Studio 3D & WebGL Exploration",
    category: "Concepts",
    divisions: ["media", "technology"],
    status: "Studio Concept",
    summary:
      "Self-initiated interactive 3D product showcase exploring real-time WebGL rendering (React Three Fiber) for consumer beverage packaging.",
    scopeNotes: [
      "Interactive GLB product model rendered in the browser",
      "Demonstrates WebGL product inspection for e-commerce and campaigns",
      "Studio R&D concept — not a client engagement",
    ],
    cover: "/logo.png",
    gallery: [],
    has3DModel: true,
    featured: true,
  },
];

export function getWorkBySlug(slug: string): WorkItem | undefined {
  return workItems.find((item) => item.slug === slug);
}

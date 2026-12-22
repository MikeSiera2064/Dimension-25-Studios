export type DivisionSlug = "technology" | "design" | "media";

export interface ServiceOffering {
  title: string;
  deliverables: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface ServiceData {
  id: DivisionSlug;
  slug: DivisionSlug;
  shortLabel: string;
  title: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  outcomes: string[];
  offerings: ServiceOffering[];
  scopeNote: string;
  faqs: ServiceFAQ[];
}

export const servicesData: ServiceData[] = [
  {
    id: "technology",
    slug: "technology",
    shortLabel: "D25 Technology",
    title: "Web, software and intelligent systems",
    tagline: "Digital products and systems built around real business needs.",
    shortDescription:
      "Corporate websites, custom web applications, management portals, and carefully scoped AI and workflow automation.",
    overview:
      "We engineer dependable websites, internal business portals, and modern digital products that simplify operations and support measurable lead generation.",
    outcomes: [
      "Fast, responsive websites built for clarity and conversion",
      "Custom dashboards and role-based workflows tailored to operations",
      "Scoped AI assistants and integrations grounded in real data",
    ],
    offerings: [
      {
        title: "Website development",
        deliverables: "Corporate websites, landing pages, responsive layouts, CMS integration",
      },
      {
        title: "E-commerce development",
        deliverables: "Product catalogues, storefronts, checkout and supported integrations",
      },
      {
        title: "Custom web applications",
        deliverables: "User-facing portals, dashboards and business workflows",
      },
      {
        title: "UI engineering",
        deliverables: "Frontend implementation, responsive interfaces and component systems",
      },
      {
        title: "Management systems & CRM",
        deliverables: "Role-based panels, lead pipelines, attendance or admissions workflows",
      },
      {
        title: "AI integration",
        deliverables: "Carefully scoped LLM workflows, document assistants and app integrations",
      },
      {
        title: "Business automation",
        deliverables: "Approved repetitive-task automation, reporting and data integrations",
      },
      {
        title: "Interactive 3D / AR",
        deliverables: "Feasibility assessment, prototype or supported interactive walkthrough",
      },
      {
        title: "Maintenance & optimization",
        deliverables: "Agreed updates, performance improvements, bug fixes and support",
      },
    ],
    scopeNote:
      "AI agents, business automation, and interactive 3D/AR are scoped after discovery, data/security validation, and a defined technical brief—never sold as one-size-fits-all shortcuts.",
    faqs: [
      {
        question: "Do you build custom systems or work with existing platforms?",
        answer:
          "Both. Depending on your team's workflow and maintenance budget, we recommend either a custom Next.js application or an integrated storefront/CMS.",
      },
      {
        question: "How are AI and automation projects scoped?",
        answer:
          "We start with a discovery audit of your data sources, privacy rules, and failure handling, followed by a focused prototype before full rollout.",
      },
    ],
  },
  {
    id: "design",
    slug: "design",
    shortLabel: "D25 Design",
    title: "Brand identity and visual communication",
    tagline: "A recognizable brand, consistently expressed across touchpoints.",
    shortDescription:
      "Brand identity systems, UI/UX design, packaging, pitch decks, and campaign collateral designed for lasting clarity.",
    overview:
      "From foundational brand direction to product interfaces and print collateral, we build visual systems that keep your business cohesive everywhere customers encounter it.",
    outcomes: [
      "Distinctive visual identity grounded in positioning",
      "Consistent UI/UX flows across desktop and mobile products",
      "Print, packaging, and campaign assets ready for production",
    ],
    offerings: [
      {
        title: "Brand strategy",
        deliverables: "Positioning, messaging and visual direction",
      },
      {
        title: "Logo design",
        deliverables: "Identity concepts and approved vector logo assets",
      },
      {
        title: "Visual identity",
        deliverables: "Color systems, typography, graphic elements and usage guide",
      },
      {
        title: "UI/UX design",
        deliverables: "User flows, wireframes, high-fidelity interfaces and prototypes",
      },
      {
        title: "Social media creatives",
        deliverables: "On-brand campaign and recurring content templates",
      },
      {
        title: "Marketing collaterals",
        deliverables: "Brochures, pitch decks, posters and digital collateral",
      },
      {
        title: "Packaging design",
        deliverables: "Packaging layouts and presentation assets",
      },
      {
        title: "Editorial design",
        deliverables: "Structured multi-page publications and brand documentation",
      },
      {
        title: "Campaign creative direction",
        deliverables: "Visual concept and creative system for a defined campaign",
      },
    ],
    scopeNote:
      "Every design engagement is quoted by scope and deliverables so you receive production-ready source files and clear usage guidelines.",
    faqs: [
      {
        question: "What files do we receive at the end of a branding project?",
        answer:
          "You receive vector source files (SVG/PDF/AI as applicable), web exports, color and typography specifications, and usage guidance.",
      },
      {
        question: "Can design and web development run under one brief?",
        answer:
          "Yes—having design and engineering in the same studio prevents handoff friction and keeps implementation faithful to the identity.",
      },
    ],
  },
  {
    id: "media",
    slug: "media",
    shortLabel: "D25 Media",
    title: "Content and visual storytelling",
    tagline: "Visual content that communicates the story of the business.",
    shortDescription:
      "Commercial photography, promotional films, short-form reels, post-production, and scoped 3D product visualization.",
    overview:
      "We plan, shoot, and finish visual assets that communicate real product value and brand atmosphere—built for websites, campaigns, and social channels.",
    outcomes: [
      "Campaign films and photography aligned with your brand system",
      "Social-ready short-form edits built around a clear story",
      "Product visuals and 3D concepts integrated directly into web experiences",
    ],
    offerings: [
      {
        title: "Commercial photography",
        deliverables: "Curated and edited brand, location or team photographs",
      },
      {
        title: "Product photography",
        deliverables: "Product images for marketing and e-commerce",
      },
      {
        title: "Corporate video",
        deliverables: "Agreed corporate overview or profile film",
      },
      {
        title: "Promotional films",
        deliverables: "Campaign films and product showcases",
      },
      {
        title: "Cinematography",
        deliverables: "Planned shoots with defined production deliverables",
      },
      {
        title: "Short-form content",
        deliverables: "Reels and social-ready edits",
      },
      {
        title: "Event coverage",
        deliverables: "Agreed photography and video coverage",
      },
      {
        title: "Post-production",
        deliverables: "Editing, color grading, sound finishing and deliverable exports",
      },
      {
        title: "Motion graphics / 3D content",
        deliverables: "Scope-approved motion assets or product visualization",
      },
    ],
    scopeNote:
      "Production schedules, locations, shoot days, and post-production revisions are scoped upfront based on your campaign goals.",
    faqs: [
      {
        question: "Where do you handle on-site shoots?",
        answer:
          "We support on-location shoots primarily across Nashik, Mumbai, and Pune, alongside remote post-production and 3D/motion deliverables.",
      },
      {
        question: "Do you handle both filming and editing?",
        answer:
          "Yes—from pre-production planning and filming to color grading, sound finishing, and multi-format exports.",
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceData | undefined {
  return servicesData.find((service) => service.slug === slug);
}

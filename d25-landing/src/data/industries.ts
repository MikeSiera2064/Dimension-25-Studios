export interface IndustryData {
  slug: string;
  name: string;
  summary: string;
  challenges: string;
  solutions: string[];
  divisions: string[];
}

export const industriesData: IndustryData[] = [
  {
    slug: "real-estate-and-construction",
    name: "Real estate and construction",
    summary: "Project visibility, qualified buyer inquiries, and persuasive property presentation.",
    challenges:
      "Property buyers need clarity and trust before scheduling a site visit, while generic brochures and disconnected forms lose high-intent leads.",
    solutions: [
      "Dedicated project landing pages and interactive floor-plan showcases",
      "Lead-capture systems structured for sales team follow-up",
      "Campaign creatives, site/property films, and scoped 3D walkthroughs",
    ],
    divisions: ["Technology", "Design", "Media"],
  },
  {
    slug: "manufacturing-and-industrial",
    name: "Manufacturing and industrial",
    summary: "Digital product catalogues, credible B2B presence, and streamlined inquiry workflows.",
    challenges:
      "Many capable manufacturers rely on outdated PDFs or manual follow-up processes that underrepresent their engineering standards.",
    solutions: [
      "Modern corporate websites and searchable digital product catalogues",
      "Structured B2B RFQ and inquiry routing",
      "Approved process automation and reporting dashboards",
    ],
    divisions: ["Technology", "Design"],
  },
  {
    slug: "education-and-training",
    name: "Education and training",
    summary: "Admissions journeys, institutional credibility, and operational portals.",
    challenges:
      "Academies and training institutes juggle fragmented admission inquiries, manual attendance/schedules, and outdated web presence.",
    solutions: [
      "Academy websites with clear course structure and admissions flows",
      "Student, faculty, or administrative management portals",
      "Promotional films, campus photography, and campaign creatives",
    ],
    divisions: ["Technology", "Media", "Design"],
  },
  {
    slug: "retail-and-ecommerce",
    name: "Retail and e-commerce",
    summary: "Brand recognition, high-converting product presentation, and online sales systems.",
    challenges:
      "Growing consumer brands need cohesive packaging, strong product visuals, and fast storefronts that convert mobile traffic.",
    solutions: [
      "Visual identity, packaging design, and product photography",
      "Custom storefronts, checkout integration, and catalogue management",
      "Short-form reels and product launch video production",
    ],
    divisions: ["Design", "Media", "Technology"],
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    summary: "Atmosphere-driven visual storytelling, local discovery, and direct booking flows.",
    challenges:
      "Properties and dining venues compete on visual impression and convenience—guests often leave if menus, rooms, or booking details are hard to reach.",
    solutions: [
      "Location photography, promotional films, and social reels",
      "Brand identity and menu/brochure collateral",
      "Fast mobile websites with direct inquiry or booking integrations",
    ],
    divisions: ["Media", "Design", "Technology"],
  },
  {
    slug: "sports-and-fitness",
    name: "Sports and fitness",
    summary: "Membership growth, event communication, and registration management.",
    challenges:
      "Academies, clubs, and events need clear schedules, reliable registration workflows, and energetic visual coverage.",
    solutions: [
      "Academy and event websites with registration and attendance workflows",
      "Event photography, highlight reels, and campaign posters",
      "Cohesive visual identity across kits, signage, and digital channels",
    ],
    divisions: ["Technology", "Media", "Design"],
  },
];

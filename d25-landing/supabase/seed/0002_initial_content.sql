-- D25 Initial Content Seed (Services CMS + Draft Portfolio Candidates)
-- Run after 0001_d25_v2_schema.sql.

insert into public.services_cms (id, slug, title, positioning, short_description, full_description, offerings, faqs, is_enabled, sort_order)
values
(
  'technology',
  'technology',
  'D25 Technology',
  'Digital products and systems built around real business needs.',
  'Websites, custom web applications, internal dashboards, CRM workflows, and carefully scoped AI integrations.',
  'We engineer fast, maintainable websites, custom web applications, and business systems designed around actual operational workflows. Every technical build—including AI integrations and interactive 3D/AR—is scoped around security, feasibility, and measurable business utility.',
  '[
    {"title": "Website Development", "deliverables": "Corporate websites, landing pages, responsive layouts, CMS integration"},
    {"title": "E-commerce Development", "deliverables": "Product catalogues, storefronts, checkout, and supported payment integrations"},
    {"title": "Custom Web Applications", "deliverables": "User-facing portals, dashboards, and tailored business workflows"},
    {"title": "UI Engineering", "deliverables": "Frontend implementation, responsive interfaces, and reusable component systems"},
    {"title": "Management Systems & CRM", "deliverables": "Role-based panels, lead pipelines, attendance/admissions, and operations workflows"},
    {"title": "AI Integration", "deliverables": "Carefully scoped LLM workflows, document assistants, and application integrations"},
    {"title": "Business Automation", "deliverables": "Approved repetitive-task automation, reporting, and data integrations"},
    {"title": "Interactive 3D / AR", "deliverables": "Feasibility assessment, prototype, or supported interactive walkthrough"},
    {"title": "Maintenance & Optimization", "deliverables": "Agreed updates, performance improvements, bug fixes, and support"}
  ]'::jsonb,
  '[
    {"q": "How do you scope AI or automation projects?", "a": "Every AI workflow, assistant, or automation project begins with discovery to validate data readiness, security constraints, and a viable demonstration before full implementation."},
    {"q": "Do you build custom portals and admin systems?", "a": "Yes. We build role-based internal tools, admissions/operations portals, and lead pipelines tailored to your team''s workflow."}
  ]'::jsonb,
  true,
  1
),
(
  'design',
  'design',
  'D25 Design',
  'A recognizable brand, consistently expressed across touchpoints.',
  'Brand strategy, visual identity systems, UI/UX design, packaging, and campaign collateral.',
  'We build cohesive brand identities and user interfaces that communicate clearly across web, print, and social channels. From foundational positioning to pitch decks and packaging, our design work focuses on clarity, restraint, and consistency.',
  '[
    {"title": "Brand Strategy", "deliverables": "Positioning, messaging, and visual direction"},
    {"title": "Logo Design", "deliverables": "Identity concepts and approved production logo assets"},
    {"title": "Visual Identity", "deliverables": "Color, typography, graphic elements, and usage guidelines"},
    {"title": "UI/UX Design", "deliverables": "User flows, wireframes, high-fidelity interfaces, and prototypes"},
    {"title": "Social Media Creatives", "deliverables": "On-brand campaign and recurring content templates"},
    {"title": "Marketing Collaterals", "deliverables": "Brochures, pitch decks, posters, and digital collateral"},
    {"title": "Packaging Design", "deliverables": "Packaging layouts and presentation assets"},
    {"title": "Editorial Design", "deliverables": "Structured multi-page publications and brand documentation"},
    {"title": "Campaign Creative Direction", "deliverables": "Visual concept and creative system for a defined campaign"}
  ]'::jsonb,
  '[
    {"q": "Do we receive source files and usage guidelines?", "a": "Yes. Approved brand identity projects include production vector exports, color/type specifications, and clear usage guidance."},
    {"q": "Can Design and Technology work together on one project?", "a": "Yes—our design and engineering teams work from a shared brief so UI systems translate cleanly into production code."}
  ]'::jsonb,
  true,
  2
),
(
  'media',
  'media',
  'D25 Media',
  'Visual content that communicates the story of the business, not simply attractive footage.',
  'Commercial photography, promotional films, cinematography, short-form reels, and post-production.',
  'Our media division handles planned shoots, brand photography, promotional films, and post-production with clear deliverables and narrative purpose.',
  '[
    {"title": "Commercial Photography", "deliverables": "Curated and edited brand, location, or team photographs"},
    {"title": "Product Photography", "deliverables": "Product images for marketing and e-commerce"},
    {"title": "Corporate Video", "deliverables": "Agreed corporate overview or profile film"},
    {"title": "Promotional Films", "deliverables": "Campaign films and product showcases"},
    {"title": "Cinematography", "deliverables": "Planned shoots with defined production deliverables"},
    {"title": "Short-form Content", "deliverables": "Reels and social-ready edits"},
    {"title": "Event Coverage", "deliverables": "Agreed photography and video coverage"},
    {"title": "Post-production", "deliverables": "Editing, color grading, sound finishing, and deliverable exports"},
    {"title": "Motion Graphics / 3D Content", "deliverables": "Scope-approved motion assets or product visualization"}
  ]'::jsonb,
  '[
    {"q": "Where do you handle on-location shoots?", "a": "We actively support shoots across Nashik, Mumbai, Pune, and surrounding regions, with scope agreed prior to production."},
    {"q": "Do you handle scripting and post-production?", "a": "Yes—pre-production planning, filming, editing, color grading, and final export formats are scoped together."}
  ]'::jsonb,
  true,
  3
)
on conflict (id) do nothing;

-- Draft portfolio candidates from existing repository assets (kept unpublished until rights and details are verified in /admin)
insert into public.projects (
  title, slug, divisions, services, publication_status, project_status,
  summary, cover_url, cover_alt, rights_confirmed, featured, sort_order
)
values
(
  'D25 Espresso Burst 3D Concept',
  'd25-espresso-burst-3d-concept',
  array['Media', 'Design'],
  array['Motion Graphics / 3D Content'],
  'draft',
  'concept',
  'Self-initiated 3D product visualization experiment exploring real-time WebGL lighting and beverage packaging presentation.',
  null,
  'Interactive 3D beverage can concept',
  false,
  false,
  10
),
(
  'Chadda Ji Visual Assets (Pending Verification)',
  'chadda-ji-visual-assets',
  array['Design'],
  array['Visual Identity', 'Marketing Collaterals'],
  'draft',
  'completed',
  'Pending verification of client authorization, final deliverables, and project attribution before publication.',
  '/chadda ji.jpeg',
  'Chadda Ji brand visual asset',
  false,
  false,
  20
),
(
  'B-ORBIT Visual Showcase (Pending Verification)',
  'b-orbit-visual-showcase',
  array['Design', 'Media'],
  array['Marketing Collaterals'],
  'draft',
  'completed',
  'Pending verification of client relationship, deliverables, and usage rights before publication.',
  '/borbit.jpeg',
  'B-ORBIT campaign creative asset',
  false,
  false,
  30
),
(
  'CREDAI Event Creative (Pending Verification)',
  'credai-event-creative',
  array['Design'],
  array['Marketing Collaterals', 'Campaign Creative Direction'],
  'draft',
  'completed',
  'Pending verification of exact contribution and client usage permission before publication.',
  '/credai.jpeg',
  'CREDAI event visual asset',
  false,
  false,
  40
)
on conflict (slug) do nothing;

-- NOTE: Co-founder team accounts & RBAC setup
-- After creating the 5 co-founders in Supabase Authentication -> Users, insert/update their profile rows:
--   Mayur   -> system_role: 'cto_admin'      (Co-founder & CTO — sole system administrator, MFA required)
--   Herambh -> system_role: 'ceo_oversight'  (Founder & CEO — business oversight, clients, strategy & content)
--   Chirag  -> system_role: 'sales'          (Co-founder — Sales)
--   Bharvi  -> system_role: 'marketing'      (Co-founder — Marketing & Research)
--   Yadnesh -> system_role: 'cinematography' (Co-founder — Cinematography)

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const studioPrinciples = [
  {
    title: "Clear scope",
    desc: "We define deliverables, constraints, and timelines upfront instead of hiding behind vague retainers.",
  },
  {
    title: "Considered design",
    desc: "Typography, hierarchy, and brand consistency built to last beyond passing visual trends.",
  },
  {
    title: "Reliable engineering",
    desc: "Fast, accessible, maintainable systems grounded in real operational requirements.",
  },
  {
    title: "Honest communication",
    desc: "We distinguish live client capabilities from experimental concepts and scope AI or 3D only when viable.",
  },
];

const studioRoles = [
  {
    role: "Technology & Engineering",
    focus: "Web applications, portals, integrations, and scoped automation",
    image: "/Developer.jpeg",
  },
  {
    role: "Brand & Visual Design",
    focus: "Visual identities, UI/UX systems, and marketing collaterals",
    image: "/designer.png",
  },
  {
    role: "Studio Operations",
    focus: "Client coordination, project planning, and delivery milestones",
    image: "/WhatsApp Image 2026-07-08 at 9.13.53 PM.jpeg",
  },
  {
    role: "Media & Visual Storytelling",
    focus: "Commercial photography, cinematography, and post-production",
    image: "/media 2.jpeg",
  },
];

export default function AboutUsClient() {
  return (
    <div className="pt-32 pb-20">
      <div className="container mx-auto px-6 md:px-12">
        {/* Our Studio */}
        <div className="max-w-3xl mb-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            Dimension TwentyFive Studios
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 leading-[1.08]">
            Technology, design, and media under one roof.
          </h1>
          <p className="text-lg text-muted leading-relaxed">
            We are an independent multidisciplinary studio bringing together technology, design, and media. We help businesses translate ideas into brands, digital products, and visual experiences, with a focus on clear communication, practical execution, and thoughtful creative work.
          </p>
        </div>

        {/* How We Work */}
        <section className="rounded-3xl bg-dark-section text-dark-foreground p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-dark-foreground/75 mb-3">
                How We Work
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-4">
                One conversation from brand story to production code.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-dark-foreground/85 text-base leading-relaxed">
              <p>
                Most growing businesses have to coordinate a branding freelancer, a web developer, and a media crew separately—resulting in disconnected visuals and slow handoffs.
              </p>
              <p>
                At D25, strategy, visual identity, content production, and web engineering happen in the same room. Whether we are building an admissions portal, shooting a product showcase, or launching a real estate campaign, every discipline works toward the same business outcome.
              </p>
            </div>
          </div>
        </section>

        {/* Studio Team / Disciplines */}
        <section className="mb-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              The Team
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-3">
              Four core functions working together.
            </h2>
            <p className="text-sm md:text-base text-muted">
              Core studio disciplines across engineering, design, operations, and media production.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {studioRoles.map((member) => (
              <div
                key={member.role}
                className="rounded-2xl border border-foreground/15 bg-secondary/40 p-5 flex flex-col items-start"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-5 bg-secondary border border-foreground/10">
                  <Image
                    src={member.image}
                    alt={member.role}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="font-heading text-xl font-bold text-foreground mb-1.5">
                  {member.role}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{member.focus}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Principles */}
        <section className="mb-16">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-8">
            Our Principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {studioPrinciples.map((principle) => (
              <div
                key={principle.title}
                className="rounded-2xl border border-foreground/15 bg-background p-6"
              >
                <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                  {principle.title}
                </h3>
                <p className="text-sm md:text-base text-muted leading-relaxed">
                  {principle.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="rounded-3xl border border-foreground/15 bg-secondary/50 p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-2">
              Want to work with D25?
            </h2>
            <p className="text-muted">
              Tell us about your business goals and we will map out a practical next step.
            </p>
          </div>
          <Link
            href="/start-a-project"
            className="bg-primary text-white px-7 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-foreground transition-colors self-start md:self-auto shrink-0"
          >
            Start a Project
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}

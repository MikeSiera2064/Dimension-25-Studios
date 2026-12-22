const stages = [
  {
    num: "01",
    title: "Discovery",
    desc: "Understand goals, audience, constraints, and existing systems.",
    output: "Project brief & requirements",
  },
  {
    num: "02",
    title: "Strategy",
    desc: "Define scope, direction, feasibility, and priorities.",
    output: "Proposal, timeline & deliverables",
  },
  {
    num: "03",
    title: "Design",
    desc: "Explore visual direction, experience, and content structure.",
    output: "Approved designs or prototypes",
  },
  {
    num: "04",
    title: "Production / Development",
    desc: "Build, film, design, and integrate the agreed solution.",
    output: "Working deliverables for review",
  },
  {
    num: "05",
    title: "Launch / Delivery",
    desc: "Test, review, hand over, and deploy as applicable.",
    output: "Delivered project & support plan",
  },
];

export default function Process() {
  return (
    <section
      id="process"
      className="py-20 md:py-28 bg-secondary/35 border-t border-foreground/10"
    >
      <div className="container mx-auto px-6 md:px-12">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            How We Work
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            A clear path from discovery to delivery.
          </h2>
          <p className="text-base md:text-lg text-muted leading-relaxed">
            Every engagement follows structured milestones so scope, creative direction, and technical execution stay transparent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {stages.map((stage) => (
            <div
              key={stage.num}
              className="rounded-2xl bg-background border border-foreground/15 p-6 flex flex-col justify-between"
            >
              <div>
                <span className="font-heading text-2xl font-bold text-primary block mb-4">
                  {stage.num}
                </span>
                <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                  {stage.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed mb-5">
                  {stage.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-foreground/10">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-1">
                  Output
                </p>
                <p className="text-xs font-medium text-foreground">{stage.output}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

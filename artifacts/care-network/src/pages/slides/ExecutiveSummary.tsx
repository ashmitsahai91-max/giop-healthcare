export default function ExecutiveSummary() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Executive Summary
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Care Network unifies five healthcare verticals into one integrated platform
      </h2>

      <div className="absolute top-[32vh] left-[7vw] right-[7vw] flex flex-col gap-[3vh]">
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.4vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.4vw] leading-[1.4]">
            India's healthcare delivery is fragmented across patients, providers, hospitals, labs, and pharmacies in disconnected silos.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.4vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.4vw] leading-[1.4]">
            Care Network connects all five stakeholder groups on a single platform, replacing point solutions with one coordinated system.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.4vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.4vw] leading-[1.4]">
            Nine specialized dashboards and eight role-specific experiences cover every clinical and administrative workflow.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.4vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.4vw] leading-[1.4]">
            Phase 1 delivers the full care coordination layer; Phase 2 adds the marketplace and analytics.
          </p>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">02 / 10</span>
      </div>
    </div>
  );
}

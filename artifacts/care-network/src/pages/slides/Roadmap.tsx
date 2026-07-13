export default function Roadmap() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Roadmap
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Phase 1 delivers the full care coordination layer; Phase 2 adds marketplace and analytics
      </h2>

      <div className="absolute top-[36vh] left-[7vw] right-[7vw] grid grid-cols-2 gap-[2.4vw]">
        <div className="bg-panel border border-line p-[2.4vw] h-[46vh] flex flex-col">
          <span className="text-accent text-[1.6vw] font-semibold tracking-[0.25em] uppercase">
            Care Coordination
          </span>
          <span className="mt-[0.8vh] text-text text-[2.8vw] font-bold">Phase 1</span>
          <span className="mt-[1.4vh] h-[0.4vh] w-[6vw] bg-accent" />
          <div className="mt-[2.4vh] flex flex-col gap-[2.2vh]">
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">Nine dashboards for every stakeholder group.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">End-to-end patient journey on one record.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">Real-time provider and facility coordination</span>
            </div>
          </div>
        </div>
        <div className="bg-panel border border-line p-[2.4vw] h-[46vh] flex flex-col">
          <span className="text-accent text-[1.6vw] font-semibold tracking-[0.25em] uppercase">
            Marketplace &amp; Analytics
          </span>
          <span className="mt-[0.8vh] text-text text-[2.8vw] font-bold">Phase 2</span>
          <span className="mt-[1.4vh] h-[0.4vh] w-[6vw] bg-accent" />
          <div className="mt-[2.4vh] flex flex-col gap-[2.2vh]">
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">Marketplace for medicines, tests, and care.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">Population and operational analytics.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2vw] leading-[1.3]">Insights for providers, facilities, and partners.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">09 / 10</span>
      </div>
    </div>
  );
}

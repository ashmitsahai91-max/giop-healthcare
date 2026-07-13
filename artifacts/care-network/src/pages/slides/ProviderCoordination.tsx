export default function ProviderCoordination() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Provider Coordination
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Providers and facilities gain real-time coordination and integrated clinical decision support
      </h2>

      <div className="absolute top-[35vh] left-[7vw] right-[7vw] grid grid-cols-2 gap-[2.4vw]">
        <div className="bg-panel border border-line p-[2.4vw] h-[48vh] flex flex-col">
          <span className="text-text text-[2.5vw] font-bold">Real-time coordination</span>
          <span className="mt-[1.2vh] h-[0.4vh] w-[6vw] bg-accent" />
          <div className="mt-[2.4vh] flex flex-col gap-[2vh]">
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Shared patient record updates as care happens.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Referrals and handoffs move without paperwork.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Lab and pharmacy status visible to the care team.</span>
            </div>
          </div>
        </div>
        <div className="bg-panel border border-line p-[2.4vw] h-[48vh] flex flex-col">
          <span className="text-text text-[2.5vw] font-bold">Clinical decision support</span>
          <span className="mt-[1.2vh] h-[0.4vh] w-[6vw] bg-accent" />
          <div className="mt-[2.4vh] flex flex-col gap-[2vh]">
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Full history surfaced at the point of care.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Drug interaction and allergy checks on prescribing.</span>
            </div>
            <div className="flex gap-[1.4vw] items-start">
              <span className="mt-[1vh] w-[1.8vw] h-[0.35vh] bg-accent shrink-0" />
              <span className="text-muted text-[2.2vw] leading-[1.35]">Diagnostic results linked to active care plans.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">08 / 10</span>
      </div>
    </div>
  );
}

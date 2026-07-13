export default function NextSteps() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Next Steps
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Next steps: pilot site selection, regulatory review, and partner onboarding
      </h2>

      <div className="absolute top-[37vh] left-[7vw] right-[7vw] grid grid-cols-3 gap-[1.8vw]">
        <div className="bg-panel border border-line p-[2.2vw] h-[42vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">01</span>
          <span className="mt-[1.8vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Pilot site selection</span>
          <div className="mt-[2.2vh] flex flex-col gap-[1.6vh]">
            <span className="text-muted text-[2vw] leading-[1.35]">Shortlist hospitals and clinics for the first deployment.</span>
            <span className="text-muted text-[2vw] leading-[1.35]">Confirm readiness, staffing, and integration scope.</span>
          </div>
        </div>
        <div className="bg-panel border border-line p-[2.2vw] h-[42vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">02</span>
          <span className="mt-[1.8vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Regulatory review</span>
          <div className="mt-[2.2vh] flex flex-col gap-[1.6vh]">
            <span className="text-muted text-[2vw] leading-[1.35]">Align with data protection and health compliance.</span>
            <span className="text-muted text-[2vw] leading-[1.35]">Establish consent, security, and audit controls.</span>
          </div>
        </div>
        <div className="bg-panel border border-line p-[2.2vw] h-[42vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">03</span>
          <span className="mt-[1.8vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Partner onboarding</span>
          <div className="mt-[2.2vh] flex flex-col gap-[1.6vh]">
            <span className="text-muted text-[2vw] leading-[1.35]">Bring labs and pharmacies onto the network.</span>
            <span className="text-muted text-[2vw] leading-[1.35]">Train staff and validate end-to-end workflows.</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">10 / 10</span>
      </div>
    </div>
  );
}

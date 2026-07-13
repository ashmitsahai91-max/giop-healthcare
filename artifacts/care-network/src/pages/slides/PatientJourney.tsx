export default function PatientJourney() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Patient Journey
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        The patient journey spans booking, consultation, diagnostics, and pharmacy without leaving the platform
      </h2>

      <div className="absolute top-[44vh] left-[7vw] right-[7vw] flex items-stretch gap-[1.4vw]">
        <div className="bg-panel border border-line p-[1.8vw] flex-1 flex flex-col h-[30vh]">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">01</span>
          <span className="mt-[1.4vh] text-text text-[2.4vw] font-semibold">Booking</span>
          <span className="mt-[1.2vh] text-muted text-[1.9vw] leading-[1.35]">Find a provider and schedule online.</span>
        </div>
        <div className="flex items-center text-accent text-[3vw] font-bold">&rarr;</div>
        <div className="bg-panel border border-line p-[1.8vw] flex-1 flex flex-col h-[30vh]">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">02</span>
          <span className="mt-[1.4vh] text-text text-[2.4vw] font-semibold">Consultation</span>
          <span className="mt-[1.2vh] text-muted text-[1.9vw] leading-[1.35]">Meet the doctor, notes captured live.</span>
        </div>
        <div className="flex items-center text-accent text-[3vw] font-bold">&rarr;</div>
        <div className="bg-panel border border-line p-[1.8vw] flex-1 flex flex-col h-[30vh]">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">03</span>
          <span className="mt-[1.4vh] text-text text-[2.4vw] font-semibold">Diagnostics</span>
          <span className="mt-[1.2vh] text-muted text-[1.9vw] leading-[1.35]">Lab orders placed, results returned.</span>
        </div>
        <div className="flex items-center text-accent text-[3vw] font-bold">&rarr;</div>
        <div className="bg-panel border border-line p-[1.8vw] flex-1 flex flex-col h-[30vh]">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">04</span>
          <span className="mt-[1.4vh] text-text text-[2.4vw] font-semibold">Pharmacy</span>
          <span className="mt-[1.2vh] text-muted text-[1.9vw] leading-[1.35]">Prescriptions routed for fulfilment.</span>
        </div>
      </div>

      <p className="absolute top-[78vh] left-[7vw] right-[7vw] text-text text-[2.2vw] leading-[1.35]">
        Every step shares one record, so context follows the patient across the full episode of care.
      </p>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">07 / 10</span>
      </div>
    </div>
  );
}

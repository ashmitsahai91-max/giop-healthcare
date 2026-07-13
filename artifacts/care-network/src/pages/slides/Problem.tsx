export default function Problem() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          The Problem
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        India's healthcare delivery is fragmented across five disconnected stakeholder groups
      </h2>

      <div className="absolute top-[35vh] left-[7vw] right-[7vw] flex flex-col gap-[2.6vh]">
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.1vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.7vw] leading-[1.4]">
            Patients juggle multiple apps, paper records, and phone calls to coordinate even a single episode of care.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.1vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.7vw] leading-[1.4]">
            Doctors work without a unified view of patient history, diagnostics, and active prescriptions.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.1vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.7vw] leading-[1.4]">
            Hospitals, labs, and pharmacies run on separate systems that rarely exchange data.
          </p>
        </div>
        <div className="flex gap-[2vw] items-start">
          <span className="mt-[1.1vh] w-[2.4vw] h-[0.4vh] bg-accent shrink-0" />
          <p className="text-text text-[2.7vw] leading-[1.4]">
            Records, referrals, and results are re-entered by hand or lost entirely between handoffs.
          </p>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">03 / 10</span>
      </div>
    </div>
  );
}

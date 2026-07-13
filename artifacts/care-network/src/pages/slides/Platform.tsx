export default function Platform() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          The Platform
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Care Network connects patients, providers, hospitals, labs, and pharmacies on a single platform
      </h2>

      <div className="absolute top-[37vh] left-[7vw] right-[7vw] grid grid-cols-5 gap-[1.6vw]">
        <div className="bg-panel border border-line p-[1.8vw] h-[36vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">01</span>
          <span className="mt-[2vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Patients</span>
          <span className="mt-[1.6vh] text-muted text-[2vw] leading-[1.35]">Book, consult, and manage records from one account.</span>
        </div>
        <div className="bg-panel border border-line p-[1.8vw] h-[36vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">02</span>
          <span className="mt-[2vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Providers</span>
          <span className="mt-[1.6vh] text-muted text-[2vw] leading-[1.35]">Doctors and nurses with a unified clinical view.</span>
        </div>
        <div className="bg-panel border border-line p-[1.8vw] h-[36vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">03</span>
          <span className="mt-[2vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Hospitals</span>
          <span className="mt-[1.6vh] text-muted text-[2vw] leading-[1.35]">Admissions, departments, and staff coordination.</span>
        </div>
        <div className="bg-panel border border-line p-[1.8vw] h-[36vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">04</span>
          <span className="mt-[2vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Labs</span>
          <span className="mt-[1.6vh] text-muted text-[2vw] leading-[1.35]">Test orders and results flow back to the chart.</span>
        </div>
        <div className="bg-panel border border-line p-[1.8vw] h-[36vh] flex flex-col">
          <span className="text-accent text-[2.4vw] font-bold tabular-nums">05</span>
          <span className="mt-[2vh] text-text text-[2.5vw] font-semibold leading-[1.2]">Pharmacies</span>
          <span className="mt-[1.6vh] text-muted text-[2vw] leading-[1.35]">Prescriptions routed directly for fulfilment.</span>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">04 / 10</span>
      </div>
    </div>
  );
}

export default function Dashboards() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          Product Architecture
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Nine specialized dashboards cover every clinical and administrative workflow
      </h2>

      <div className="absolute top-[28vh] left-[7vw] right-[7vw] grid grid-cols-3 grid-rows-3 gap-[1.4vw]">
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">01</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Patient</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Appointments, records, prescriptions.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">02</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Doctor</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Consultations and clinical notes.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">03</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Nurse</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Vitals, rounds, and care tasks.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">04</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Hospital Admin</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Departments, beds, and staffing.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">05</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Front Desk</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Registration and scheduling.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">06</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Laboratory</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Test orders and result reporting.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">07</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Pharmacy</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Dispensing and inventory.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">08</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Billing</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Invoicing, claims, and payments.</span>
        </div>
        <div className="bg-panel border border-line px-[1.8vw] py-[1.4vh] h-[17vh] flex flex-col justify-center">
          <span className="text-accent text-[1.8vw] font-bold tabular-nums">09</span>
          <span className="mt-[0.5vh] text-text text-[2.2vw] font-semibold">Super Admin</span>
          <span className="mt-[0.5vh] text-muted text-[1.75vw] leading-[1.3]">Platform-wide configuration.</span>
        </div>
      </div>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">05 / 10</span>
      </div>
    </div>
  );
}

export default function Title() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <img
        src={`${import.meta.env.BASE_URL}giop-logo.png`}
        alt="GIOP Healthcare"
        className="absolute right-[7vw] top-1/2 -translate-y-1/2 h-[62vh] w-auto object-contain"
      />

      <div className="absolute left-[7vw] top-1/2 -translate-y-1/2 max-w-[52vw]">
        <span className="text-accent text-[1.9vw] font-semibold tracking-[0.32em] uppercase">
          GIOP Healthcare
        </span>
        <h1 className="mt-[2.4vh] text-text text-[8vw] font-bold tracking-tight leading-[0.95]">
          Care Network
        </h1>
        <div className="mt-[3vh] h-[0.5vh] w-[14vw] bg-accent" />
        <p className="mt-[3.2vh] text-text text-[3.4vw] font-medium">
          Platform Overview
        </p>
      </div>

      <div className="absolute bottom-[7vh] left-[7vw] right-[7vw] flex items-end justify-between">
        <span className="text-muted text-[2.2vw] font-medium tracking-wide">
          June 2026
        </span>
        <span className="text-accent text-[2.2vw] font-semibold tracking-[0.28em] uppercase">
          Confidential
        </span>
      </div>
    </div>
  );
}

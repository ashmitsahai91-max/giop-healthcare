export default function Roles() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-bg text-text font-body">
      <div className="absolute top-0 left-0 right-0 h-[0.7vh] bg-accent" />

      <div className="absolute top-[7vh] left-[7vw] flex items-center gap-[1.2vw]">
        <span className="w-[1.5vw] h-[1.5vw] bg-accent inline-block" />
        <span className="text-accent text-[1.8vw] font-semibold tracking-[0.3em] uppercase">
          User Roles
        </span>
      </div>

      <h2 className="absolute top-[14vh] left-[7vw] right-[7vw] text-text text-[3.3vw] font-bold leading-[1.18] [text-wrap:balance]">
        Eight distinct user roles each have a tailored, role-specific experience
      </h2>

      <table className="absolute top-[31vh] left-[7vw] right-[7vw] w-[86vw] border-collapse">
        <thead>
          <tr className="bg-accent-soft">
            <th className="text-left text-text text-[1.85vw] font-bold px-[1.6vw] py-[1vh] border border-line w-[24%]">Role</th>
            <th className="text-left text-text text-[1.85vw] font-bold px-[1.6vw] py-[1vh] border border-line w-[28%]">Primary workspace</th>
            <th className="text-left text-text text-[1.85vw] font-bold px-[1.6vw] py-[1vh] border border-line w-[48%]">What they do</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Patient</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Patient dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Book visits, view records, order medicines</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Doctor</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Doctor dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Consult, prescribe, and order tests</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Nurse</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Nurse dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Record vitals, manage rounds and tasks</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Hospital Administrator</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Hospital admin dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Oversee departments, beds, and staffing</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Lab Technician</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Laboratory dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Process test orders and publish results</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Pharmacist</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Pharmacy dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Dispense prescriptions, manage inventory</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Front Desk</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Front desk dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Register patients and manage scheduling</td>
          </tr>
          <tr>
            <td className="text-text text-[1.7vw] font-semibold px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Platform Administrator</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Super admin dashboard</td>
            <td className="text-muted text-[1.65vw] px-[1.6vw] py-[0.75vh] border border-line whitespace-nowrap">Configure platform, manage access and policy</td>
          </tr>
        </tbody>
      </table>

      <div className="absolute bottom-[4vh] left-[7vw] right-[7vw] flex items-center justify-between border-t border-line pt-[1.8vh]">
        <span className="text-muted text-[2.1vw] tracking-wide">
          GIOP Healthcare · Care Network — Confidential
        </span>
        <span className="text-muted text-[2.1vw] tabular-nums">06 / 10</span>
      </div>
    </div>
  );
}

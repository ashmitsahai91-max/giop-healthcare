import React from "react";
import { useAuth } from "@/lib/auth";
import { PatientDashboard, DoctorDashboard, HospitalDashboard, LabDashboard, PharmacyDashboard, AmbulanceDashboard, AdminDashboard } from "@/components/dashboards";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center font-bold text-lg">
              G
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-none">GIOP Healthcare</h1>
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider capitalize">{user.role} Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900 leading-none" data-testid="text-username">{user.name}</p>
              <p className="text-xs text-slate-500 mt-1">{user.email}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-medium">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-500 hover:text-slate-900" data-testid="button-logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {user.role === "patient" && <PatientDashboard />}
        {user.role === "doctor" && <DoctorDashboard />}
        {user.role === "hospital" && <HospitalDashboard />}
        {user.role === "lab" && <LabDashboard />}
        {user.role === "pharmacy" && <PharmacyDashboard />}
        {user.role === "ambulance" && <AmbulanceDashboard />}
        {user.role === "admin" && <AdminDashboard />}
      </main>
    </div>
  );
}

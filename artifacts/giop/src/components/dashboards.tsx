import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Calendar, Pill, FileText, Users, Building, Thermometer, Truck, ShieldAlert, BarChart3, Clock, LayoutDashboard, Bell, AlertTriangle, Stethoscope, ArrowRightCircle, FlaskConical, Bed, Building2, BedDouble } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useListNotifications, useTriggerSOS, getListNotificationsQueryKey, useListDoctorNotifications, getListDoctorNotificationsQueryKey, useListHospitalNotifications, getListHospitalNotificationsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

import { Overview } from "../pages/patient/Overview";
import { Appointments } from "../pages/patient/Appointments";
import { Prescriptions } from "../pages/patient/Prescriptions";
import { LabReports } from "../pages/patient/LabReports";
import { MedicalHistory } from "../pages/patient/MedicalHistory";
import { Notifications } from "../pages/patient/Notifications";
import { ProfileSheet } from "../pages/patient/ProfileSheet";

import { DoctorOverview } from "../pages/doctor/Overview";
import { DoctorAppointments } from "../pages/doctor/Appointments";
import { DoctorPatients } from "../pages/doctor/Patients";
import { WritePrescription } from "../pages/doctor/WritePrescription";
import { OrderLabTest } from "../pages/doctor/OrderLabTest";
import { DoctorReferrals } from "../pages/doctor/Referrals";
import { DoctorNotifications } from "../pages/doctor/DoctorNotifications";
import { DoctorProfileSheet } from "../pages/doctor/DoctorProfileSheet";

import { HospitalOverview } from "../pages/hospital/HospitalOverview";
import { Departments } from "../pages/hospital/Departments";
import { HospitalDoctors } from "../pages/hospital/HospitalDoctors";
import { Admissions } from "../pages/hospital/Admissions";
import { BedManagement } from "../pages/hospital/BedManagement";
import { EmergencyIntake } from "../pages/hospital/EmergencyIntake";
import { HospitalAppointments } from "../pages/hospital/HospitalAppointments";
import { HospitalNotifications } from "../pages/hospital/HospitalNotifications";
import { HospitalProfileSheet } from "../pages/hospital/HospitalProfileSheet";

type NavItem = "overview" | "appointments" | "prescriptions" | "lab_reports" | "medical_history" | "notifications";

export function PatientDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<NavItem>("overview");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  
  const { data: notifications } = useListNotifications();
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;
  
  const triggerSOS = useTriggerSOS();

  const handleSOSConfirm = () => {
    triggerSOS.mutate({ data: {} }, {
      onSuccess: () => {
        toast({ title: "Emergency SOS sent! Help is on the way.", variant: "destructive" });
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
        setIsSOSOpen(false);
      },
      onError: () => {
        toast({ title: "Failed to send SOS. Please call emergency services directly.", variant: "destructive" });
      }
    });
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "appointments", label: "Appointments", icon: <Calendar className="h-4 w-4" /> },
    { id: "prescriptions", label: "Prescriptions", icon: <Pill className="h-4 w-4" /> },
    { id: "lab_reports", label: "Lab Reports", icon: <Thermometer className="h-4 w-4" /> },
    { id: "medical_history", label: "Medical History", icon: <FileText className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] -mx-4 sm:-mx-6 lg:-mx-8 -my-8 overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xl">
              {user?.name?.charAt(0).toUpperCase() || 'P'}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-slate-900 truncate">{user?.name}</h3>
              <p className="text-xs text-slate-500 truncate">Patient</p>
            </div>
          </div>
          <Button variant="outline" className="w-full text-xs h-8" onClick={() => setIsProfileOpen(true)}>
            Edit Profile
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as NavItem)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <div className={activeTab === item.id ? "text-blue-700" : "text-slate-400"}>
                {item.icon}
              </div>
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === "notifications" && unreadCount > 0 && (
                <Badge variant="default" className="h-5 min-w-5 flex items-center justify-center p-0 px-1.5 text-xs bg-blue-600">
                  {unreadCount}
                </Badge>
              )}
            </button>
          ))}
        </nav>

        {/* SOS Button */}
        <div className="p-4 border-t border-slate-200">
          <Button
            variant="destructive"
            className="w-full"
            onClick={() => setIsSOSOpen(true)}
          >
            <AlertTriangle className="h-4 w-4 mr-2" /> Emergency SOS
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          {activeTab === "overview"        && <Overview />}
          {activeTab === "appointments"    && <Appointments />}
          {activeTab === "prescriptions"   && <Prescriptions />}
          {activeTab === "lab_reports"     && <LabReports />}
          {activeTab === "medical_history" && <MedicalHistory />}
          {activeTab === "notifications"   && <Notifications />}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 flex justify-around z-40">
        <Button variant="ghost" size="icon" onClick={() => setIsProfileOpen(true)}><Users className="h-5 w-5" /></Button>
        <Button variant={activeTab === "overview" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("overview")}><LayoutDashboard className="h-5 w-5" /></Button>
        <Button variant="destructive" size="icon" onClick={() => setIsSOSOpen(true)}><AlertTriangle className="h-5 w-5" /></Button>
        <Button variant={activeTab === "appointments" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("appointments")}><Calendar className="h-5 w-5" /></Button>
        <Button variant={activeTab === "notifications" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("notifications")} className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />}
        </Button>
      </div>

      {/* SOS Confirmation Dialog */}
      <AlertDialog open={isSOSOpen} onOpenChange={setIsSOSOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600">Emergency SOS</AlertDialogTitle>
            <AlertDialogDescription>
              This will immediately alert emergency services and your emergency contacts. Use only in genuine emergencies.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSOSConfirm} className="bg-red-600 hover:bg-red-700">
              Send SOS
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ProfileSheet open={isProfileOpen} onOpenChange={setIsProfileOpen} />
    </div>
  );
}

// ── Doctor Dashboard ──────────────────────────────────────────────────────────

type DoctorNavItem = "overview" | "appointments" | "patients" | "prescriptions" | "lab_tests" | "referrals" | "notifications";

export function DoctorDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<DoctorNavItem>("overview");
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { data: notifications } = useListDoctorNotifications({
    query: { queryKey: getListDoctorNotificationsQueryKey() },
  });
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  const navItems = [
    { id: "overview",       label: "Overview",          icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "appointments",   label: "Appointments",      icon: <Calendar className="h-4 w-4" /> },
    { id: "patients",       label: "Patients",          icon: <Users className="h-4 w-4" /> },
    { id: "prescriptions",  label: "Write Prescription",icon: <Pill className="h-4 w-4" /> },
    { id: "lab_tests",      label: "Order Lab Test",    icon: <FlaskConical className="h-4 w-4" /> },
    { id: "referrals",      label: "Referrals",         icon: <ArrowRightCircle className="h-4 w-4" /> },
    { id: "notifications",  label: "Notifications",     icon: <Bell className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] -mx-4 sm:-mx-6 lg:-mx-8 -my-8 overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xl">
              {user?.name?.charAt(0).toUpperCase() || 'D'}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-slate-900 truncate">{user?.name}</h3>
              <p className="text-xs text-slate-500 truncate">Doctor</p>
            </div>
          </div>
          <Button variant="outline" className="w-full text-xs h-8" onClick={() => setIsProfileOpen(true)}>
            Edit Profile
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as DoctorNavItem)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <div className={activeTab === item.id ? "text-indigo-700" : "text-slate-400"}>
                {item.icon}
              </div>
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === "notifications" && unreadCount > 0 && (
                <Badge variant="default" className="h-5 min-w-5 flex items-center justify-center p-0 px-1.5 text-xs bg-indigo-600">
                  {unreadCount}
                </Badge>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          {activeTab === "overview"       && <DoctorOverview />}
          {activeTab === "appointments"   && <DoctorAppointments />}
          {activeTab === "patients"       && <DoctorPatients />}
          {activeTab === "prescriptions"  && <WritePrescription />}
          {activeTab === "lab_tests"      && <OrderLabTest />}
          {activeTab === "referrals"      && <DoctorReferrals />}
          {activeTab === "notifications"  && <DoctorNotifications />}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 flex justify-around z-40">
        <Button variant="ghost" size="icon" onClick={() => setIsProfileOpen(true)}><Stethoscope className="h-5 w-5" /></Button>
        <Button variant={activeTab === "overview" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("overview")}><LayoutDashboard className="h-5 w-5" /></Button>
        <Button variant={activeTab === "appointments" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("appointments")}><Calendar className="h-5 w-5" /></Button>
        <Button variant={activeTab === "patients" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("patients")}><Users className="h-5 w-5" /></Button>
        <Button variant={activeTab === "notifications" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("notifications")} className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />}
        </Button>
      </div>

      <DoctorProfileSheet open={isProfileOpen} onOpenChange={setIsProfileOpen} />
    </div>
  );
}

// ── Hospital Dashboard ────────────────────────────────────────────────────────

type HospitalNavItem =
  | "overview"
  | "departments"
  | "doctors"
  | "admissions"
  | "beds"
  | "emergency"
  | "appointments"
  | "notifications";

export function HospitalDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<HospitalNavItem>("overview");
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { data: notifications } = useListHospitalNotifications({
    query: { queryKey: getListHospitalNotificationsQueryKey() },
  });
  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  const navItems: { id: HospitalNavItem; label: string; icon: React.ReactNode }[] = [
    { id: "overview",      label: "Overview",       icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "departments",   label: "Departments",    icon: <Building2 className="h-4 w-4" /> },
    { id: "doctors",       label: "Doctors",        icon: <Stethoscope className="h-4 w-4" /> },
    { id: "admissions",    label: "Admissions",     icon: <BedDouble className="h-4 w-4" /> },
    { id: "beds",          label: "Bed Management", icon: <Bed className="h-4 w-4" /> },
    { id: "emergency",     label: "Emergency",      icon: <AlertTriangle className="h-4 w-4" /> },
    { id: "appointments",  label: "Appointments",   icon: <Calendar className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications",  icon: <Bell className="h-4 w-4" /> },
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] -mx-4 sm:-mx-6 lg:-mx-8 -my-8 overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xl">
              {user?.name?.charAt(0).toUpperCase() || "H"}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-slate-900 truncate">{user?.name}</h3>
              <p className="text-xs text-slate-500 truncate">Hospital</p>
            </div>
          </div>
          <Button variant="outline" className="w-full text-xs h-8" onClick={() => setIsProfileOpen(true)}>
            Edit Profile
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <div className={activeTab === item.id ? "text-teal-700" : "text-slate-400"}>
                {item.icon}
              </div>
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === "notifications" && unreadCount > 0 && (
                <Badge
                  variant="default"
                  className="h-5 min-w-5 flex items-center justify-center p-0 px-1.5 text-xs bg-teal-600"
                >
                  {unreadCount}
                </Badge>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          {activeTab === "overview"     && <HospitalOverview />}
          {activeTab === "departments"  && <Departments />}
          {activeTab === "doctors"      && <HospitalDoctors />}
          {activeTab === "admissions"   && <Admissions />}
          {activeTab === "beds"         && <BedManagement />}
          {activeTab === "emergency"    && <EmergencyIntake />}
          {activeTab === "appointments" && <HospitalAppointments />}
          {activeTab === "notifications" && <HospitalNotifications />}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 flex justify-around z-40">
        <Button variant="ghost" size="icon" onClick={() => setIsProfileOpen(true)}><Building className="h-5 w-5" /></Button>
        <Button variant={activeTab === "overview" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("overview")}><LayoutDashboard className="h-5 w-5" /></Button>
        <Button variant={activeTab === "admissions" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("admissions")}><BedDouble className="h-5 w-5" /></Button>
        <Button variant={activeTab === "emergency" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("emergency")}><AlertTriangle className="h-5 w-5" /></Button>
        <Button variant={activeTab === "notifications" ? "default" : "ghost"} size="icon" onClick={() => setActiveTab("notifications")} className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />}
        </Button>
      </div>

      <HospitalProfileSheet open={isProfileOpen} onOpenChange={setIsProfileOpen} />
    </div>
  );
}

export function LabDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Thermometer className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">42</div>
            <p className="text-xs text-slate-500">12 urgent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-slate-500">+14% from yesterday</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function PharmacyDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prescriptions Filled</CardTitle>
            <Pill className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-xs text-slate-500">Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <ShieldAlert className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">14</div>
            <p className="text-xs text-slate-500">Requires reorder</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AmbulanceDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Fleet</CardTitle>
            <Truck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8 / 12</div>
            <p className="text-xs text-slate-500">Available units</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Calls</CardTitle>
            <Activity className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-slate-500">In transit</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8.4m</div>
            <p className="text-xs text-slate-500">Last 24 hours</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24,592</div>
            <p className="text-xs text-slate-500">+2.5% this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
            <ShieldAlert className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.9%</div>
            <p className="text-xs text-slate-500">Uptime</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Facilities</CardTitle>
            <Building className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">428</div>
            <p className="text-xs text-slate-500">Hospitals & Clinics</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Transactions</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12.4k</div>
            <p className="text-xs text-slate-500">API calls/hr</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>System Overview</CardTitle>
            <CardDescription>Role distribution across the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Patients</span>
                <span className="text-sm text-slate-500">21,040</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Doctors</span>
                <span className="text-sm text-slate-500">2,410</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Hospitals</span>
                <span className="text-sm text-slate-500">312</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pharmacies</span>
                <span className="text-sm text-slate-500">420</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

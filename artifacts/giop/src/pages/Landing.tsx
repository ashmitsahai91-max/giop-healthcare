import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, Clock, Users } from "lucide-react";
import giopLogoUrl from "@assets/WhatsApp_Image_2026-06-24_at_12.32.56_1782288299875.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans">
      <header className="border-b border-slate-100 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary text-white flex items-center justify-center font-bold text-lg">
              G
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">GIOP Healthcare</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors" data-testid="link-login">
              Log in
            </Link>
            <Link href="/register" className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md" data-testid="link-register">
              Create account
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 max-w-4xl mx-auto mb-6">
            Clinical precision. <span className="text-primary">Connected care.</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
            A unified healthcare platform bridging patients, providers, and facilities across India. Built for trust, designed for better outcomes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 rounded-md shadow-sm" data-testid="button-hero-register">
              Join the Network
            </Link>
            <Link href="/login" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background border border-input hover:bg-accent hover:text-accent-foreground rounded-md" data-testid="button-hero-login">
              Sign In
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 sm:py-24 bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">One platform. Every role.</h2>
              <p className="mt-4 text-lg text-slate-600">Tailored experiences for every participant in the healthcare journey.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-blue-50 text-primary flex items-center justify-center mb-4">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Patients</h3>
                <p className="text-slate-600">Access your health records, book appointments, and manage prescriptions with ease.</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Doctors</h3>
                <p className="text-slate-600">Streamline patient consultations, view clinical history, and manage your daily schedule.</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Hospitals</h3>
                <p className="text-slate-600">Oversee operations, track bed availability, and coordinate across departments instantly.</p>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-slate-900">Emergency</h3>
                <p className="text-slate-600">Real-time dispatch, fleet tracking, and rapid response coordination for critical care.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 py-12 text-center text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
          <div className="w-8 h-8 rounded bg-slate-800 text-white flex items-center justify-center font-bold text-lg mb-4">
            G
          </div>
          <p className="text-sm">&copy; {new Date().getFullYear()} GIOP Healthcare. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

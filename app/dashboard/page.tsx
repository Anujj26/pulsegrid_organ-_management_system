"use client";

import { useEffect, useState } from "react";
import DonorDashboard from "@/components/dashboards/DonorDashboard";
import PatientDashboard from "@/components/dashboards/PatientDashboard";
import DoctorDashboard from "@/components/dashboards/DoctorDashboard";
import HospitalDashboard from "@/components/dashboards/HospitalDashboard";
import OrganBankDashboard from "@/components/dashboards/OrganBankDashboard";
import AdminDashboard from "@/components/dashboards/AdminDashboard";
import { type DashboardPayload } from "@/lib/organ-data";

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [dashboard, setDashboard] = useState<DashboardPayload>({ donors: [], patients: [], requests: [], hospitals: [], inventory: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const authData = localStorage.getItem("userAuth");
    if (authData) setUser(JSON.parse(authData));
    void loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Failed to load dashboard.");
      setDashboard(payload);
      setError(null);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-10 max-w-7xl mx-auto flex items-center justify-center text-sm text-[var(--muted)]">Loading network data...</main>;
  }

  if (error) {
    return <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-10 max-w-7xl mx-auto"><div className="glass-panel text-center p-8 text-[var(--danger)]">{error}</div></main>;
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-10 max-w-7xl mx-auto w-full">
      {user?.role === "Donor" && <DonorDashboard onRefresh={loadDashboard} donors={dashboard.donors} user={user} />}
      {user?.role === "Patient" && <PatientDashboard onRefresh={loadDashboard} patients={dashboard.patients} user={user} />}
      {user?.role === "Doctor" && <DoctorDashboard onRefresh={loadDashboard} requests={dashboard.requests} patients={dashboard.patients} />}
      {(user?.role === "Hospital" || user?.role === "Hospital / Doctor") && <HospitalDashboard onRefresh={loadDashboard} dashboard={dashboard} />}
      {user?.role === "Organ Bank" && <OrganBankDashboard onRefresh={loadDashboard} inventory={dashboard.inventory} />}
      {user?.role === "System Admin" && <AdminDashboard onRefresh={loadDashboard} dashboard={dashboard} />}
      
      {!user && <div className="glass-panel text-center p-8 text-[var(--muted)]">Please log in to view your dashboard.</div>}
    </main>
  );
}

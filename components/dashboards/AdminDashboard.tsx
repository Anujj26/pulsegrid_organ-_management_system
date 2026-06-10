"use client";

import { donorStatusLabels, donorStatuses, type DashboardPayload } from "@/lib/organ-data";
import { Users, Building2, Activity, HeartPulse, FileText, Download, ShieldCheck, AlertCircle } from "lucide-react";

export default function AdminDashboard({ onRefresh, dashboard }: { onRefresh: () => void, dashboard: DashboardPayload }) {

  async function updateDonor(donorId: string, status: string) {
    try {
      await fetch(`/api/donors/${donorId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      onRefresh();
    } catch {}
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Bento Grid Metrics */}
      <section className="grid gap-4 sm:grid-cols-4 md:grid-cols-6 md:grid-rows-2">
        <div className="md:col-span-2 md:row-span-2 rounded-[32px] bg-gradient-to-br from-white/10 to-transparent p-[1px] group">
          <div className="h-full rounded-[31px] bg-black/60 p-8 flex flex-col justify-between relative overflow-hidden group-hover:bg-black/40 transition-colors">
             <div className="absolute top-0 right-0 p-32 bg-[var(--accent)] opacity-[0.03] blur-3xl group-hover:opacity-[0.06] transition-opacity" />
             <div>
               <ShieldCheck className="w-8 h-8 text-[var(--accent)] mb-4" />
               <p className="text-sm tracking-[0.2em] text-[var(--muted)] font-medium uppercase">System Status</p>
               <h3 className="text-4xl font-semibold text-white mt-2">ONLINE</h3>
             </div>
             <p className="text-xs text-[var(--accent)] flex items-center gap-2 mt-8">
               <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--accent)]"></span></span>
               All Networks Connected
             </p>
          </div>
        </div>
        
        <div className="md:col-span-2 rounded-[24px] border border-white/10 bg-white/5 p-6 flex flex-col justify-center relative overflow-hidden group">
          <Activity className="absolute -bottom-6 -right-6 w-24 h-24 text-white/[0.02] group-hover:text-white/[0.05] transition-colors" />
          <p className="text-xs tracking-[0.2em] text-[var(--muted)] uppercase font-semibold flex items-center gap-2"><HeartPulse className="w-4 h-4 text-[#86d2ff]" /> Active Requests</p>
          <p className="mt-3 text-4xl font-semibold text-white">{dashboard.patients.length}</p>
        </div>

        <div className="md:col-span-2 rounded-[24px] border border-white/10 bg-white/5 p-6 flex flex-col justify-center">
          <p className="text-xs tracking-[0.2em] text-[var(--muted)] uppercase font-semibold flex items-center gap-2"><AlertCircle className="w-4 h-4 text-[var(--warning)]" /> Pending Donors</p>
          <p className="mt-3 text-4xl font-semibold text-white">{dashboard.donors.filter(d => d.status === 'pending').length}</p>
        </div>

        <div className="md:col-span-1 rounded-[24px] border border-white/10 bg-white/5 p-6">
          <Building2 className="w-6 h-6 text-white/40 mb-3" />
          <p className="text-2xl font-bold text-white">{dashboard.hospitals.length}</p>
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider mt-1">Hospitals</p>
        </div>

        <div className="md:col-span-1 rounded-[24px] border border-white/10 bg-white/5 p-6">
          <Users className="w-6 h-6 text-white/40 mb-3" />
          <p className="text-2xl font-bold text-white">34</p>
          <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider mt-1">Total Users</p>
        </div>

        <div className="md:col-span-2 rounded-[24px] border border-white/10 bg-[var(--accent)]/10 p-6 flex items-center justify-between cursor-pointer hover:bg-[var(--accent)]/20 transition-colors">
           <div>
             <p className="text-sm font-semibold text-[var(--accent)]">Generate System Report</p>
             <p className="text-xs text-[var(--accent)]/60 mt-1">Export full CSV audit dump</p>
           </div>
           <Download className="w-6 h-6 text-[var(--accent)]" />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <section className="glass-panel p-6 sm:p-8 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-black/40 rounded-xl border border-white/10">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="eyebrow !mb-1">Critical Action Needed</p>
              <h2 className="text-xl font-semibold text-white tracking-tight">Approve Donor Registrations</h2>
            </div>
          </div>
          
          <div className="space-y-3 flex-1">
            {dashboard.donors.map((donor) => (
              <div key={donor.id} className="rounded-2xl border border-white/5 hover:border-white/20 bg-white/5 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all group">
                <div className="flex gap-4 items-center">
                  <div className={`w-2 h-12 rounded-full ${donor.status === 'pending' ? 'bg-[var(--warning)]' : 'bg-[var(--accent)]'}`} />
                  <div>
                    <p className="font-semibold text-white text-lg">{donor.fullName} <span className="text-xs font-normal text-[var(--muted)] ml-2">({donor.age}yo, {donor.bloodGroup})</span></p>
                    <p className="text-sm text-[var(--muted)] mt-1 flex items-center gap-2"><Building2 className="w-3 h-3" /> {donor.hospital} | Organ: <strong className="text-white font-medium">{donor.organType}</strong></p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <select className="field-select text-sm h-11 min-w-[160px] py-0 border-white/10 group-hover:border-white/30 transition-colors" value={donor.status} onChange={(e) => void updateDonor(donor.id, e.target.value)}>
                    {donorStatuses.map(ds => <option key={ds} value={ds}>{donorStatusLabels[ds]}</option>)}
                  </select>
                </div>
              </div>
            ))}
            {dashboard.donors.length === 0 && (
               <div className="text-center py-10 opacity-50"><p className="text-[var(--muted)]">No donors pending approval.</p></div>
            )}
          </div>
        </section>

        <section className="space-y-6 flex flex-col">
          <section className="glass-panel p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2"><Activity className="w-5 h-5 text-[var(--muted)]" /> Live System Audit Log</h2>
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
              {dashboard.patients.slice(0,3).map((p, i) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white/10 bg-black text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <div className="w-2 h-2 rounded-full bg-[#86d2ff]"></div>
                  </div>
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] glass-panel px-4 py-3 text-sm">
                    <p className="font-semibold text-white">Patient Request: {p.organNeeded}</p>
                    <p className="text-xs text-[var(--muted)] mt-1">ID: {p.id.slice(-6)} • {p.hospital}</p>
                  </div>
                </div>
              ))}
              {dashboard.donors.slice(0,2).map((d, i) => (
                <div key={`d${i}`} className="relative flex items-center justify-between md:justify-normal md:even:flex-row-reverse md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border border-white/10 bg-black shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <div className="w-2 h-2 rounded-full bg-[var(--accent)]"></div>
                  </div>
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] glass-panel px-4 py-3 text-sm border-[var(--accent)]/20">
                    <p className="font-semibold text-white">Donor Registered: {d.organType}</p>
                    <p className="text-xs text-[var(--muted)] mt-1">Status changed to {d.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </section>
      </section>

    </div>
  );
}

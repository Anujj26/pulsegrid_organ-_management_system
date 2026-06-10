"use client";

import { type DashboardPayload } from "@/lib/organ-data";
import { Building2, Share2, Activity, ShieldPlus, Server, Repeat, FileText } from "lucide-react";

export default function HospitalDashboard({ onRefresh, dashboard }: { onRefresh: () => void, dashboard: DashboardPayload }) {

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="glass-panel p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-black/40 rounded-xl border border-white/10">
              <Building2 className="w-6 h-6 text-[#93d6ff]" />
            </div>
            <div>
              <p className="eyebrow !mb-1 text-[#93d6ff]">Hospital Coordinator</p>
              <h2 className="text-2xl font-semibold text-white tracking-tight">Organ Availability & Sync</h2>
            </div>
          </div>
          <button className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 transition-colors flex items-center gap-2 group" onClick={onRefresh}>
            <Repeat className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" /> Sync Network Data
          </button>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dashboard.inventory.slice(0, 3).map((item) => (
             <div key={item.id} className="rounded-2xl border border-white/10 bg-gradient-to-tr from-black/40 to-white/5 p-6 flex flex-col justify-between group hover:border-[#93d6ff]/50 transition-colors relative overflow-hidden">
                <div className="absolute -right-4 -top-4 p-8 bg-[#93d6ff]/10 rounded-full blur-2xl group-hover:bg-[#93d6ff]/20 transition-colors" />
                <div className="mb-6 relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-[#93d6ff]" />
                    <p className="font-semibold text-white text-lg">{item.organType}</p>
                  </div>
                  <p className="text-sm text-[var(--muted)]">Local Storage Inventory</p>
                </div>
                <div className="flex items-end justify-between relative z-10">
                   <p className="text-4xl font-bold text-white tracking-tighter">{item.availableUnits}</p>
                   <button className="text-[10px] font-bold uppercase tracking-widest text-[#93d6ff] hover:text-white transition-colors bg-[#93d6ff]/10 px-3 py-2 rounded-lg">Update Status</button>
                </div>
             </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <section className="glass-panel p-6 sm:p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <ShieldPlus className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold text-white tracking-tight">Add Patient Record (Proxy)</h2>
          </div>
          <p className="text-sm text-[var(--muted)] mb-8 leading-relaxed">Administrators or Intake staff can securely inject patient requests on their behalf into the central network pipeline.</p>
          <div className="mt-auto">
            <button className="w-full rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 py-4 text-sm font-bold uppercase tracking-wider text-[var(--accent)] opacity-80 cursor-not-allowed flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" /> Launch Intake Form Workflow
            </button>
          </div>
        </section>

        <section className="glass-panel p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Server className="w-5 h-5 text-white" />
              <h2 className="text-xl font-semibold text-white tracking-tight">Central Database</h2>
            </div>
            <Share2 className="w-4 h-4 text-[var(--muted)]" />
          </div>
          <p className="text-sm text-[var(--muted)] mb-6">Cross-network shared inventory pooling.</p>
          
          <div className="space-y-1 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
            {dashboard.inventory.map(item => (
              <div key={item.id} className="text-sm flex justify-between items-center bg-black/20 border border-white/5 rounded-lg p-3 hover:bg-white/5 transition-colors mb-2">
                <span className="font-medium text-[var(--muted)]">{item.hospital}</span>
                <span className="bg-[#93d6ff]/10 text-[#93d6ff] font-bold px-3 py-1 rounded-md text-xs tracking-wider uppercase flex items-center gap-2">
                  <Activity className="w-3 h-3" /> {item.organType} <span className="opacity-50">x</span>{item.availableUnits}
                </span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}

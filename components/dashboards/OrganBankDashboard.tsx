"use client";

import { type InventoryRecord } from "@/lib/organ-data";
import { Server, Activity, ArrowRightLeft, ShieldCheck, Database, Snowflake } from "lucide-react";

export default function OrganBankDashboard({ onRefresh, inventory }: { onRefresh: () => void, inventory: InventoryRecord[] }) {

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <div className="grid gap-4 sm:grid-cols-3">
         <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-6 relative overflow-hidden group">
            <Server className="absolute -bottom-4 -right-4 w-20 h-20 text-white/5 group-hover:text-white/10 transition-colors" />
            <p className="text-[10px] tracking-widest text-[var(--muted)] uppercase font-semibold mb-2">Total Organ Types</p>
            <p className="text-3xl font-bold text-white">{new Set(inventory.map(i => i.organType)).size}</p>
         </div>
         <div className="rounded-2xl border border-[#93d6ff]/20 bg-gradient-to-br from-[#93d6ff]/10 to-transparent p-6 relative overflow-hidden group">
            <Snowflake className="absolute -bottom-4 -right-4 w-20 h-20 text-[#93d6ff]/10 group-hover:text-[#93d6ff]/20 transition-colors" />
            <p className="text-[10px] tracking-widest text-[#93d6ff] uppercase font-semibold mb-2">Total Viable Units</p>
            <p className="text-3xl font-bold text-white">{inventory.reduce((acc, curr) => acc + curr.availableUnits, 0)}</p>
         </div>
         <div className="rounded-2xl border border-[var(--warning)]/20 bg-gradient-to-br from-[var(--warning)]/10 to-transparent p-6 relative overflow-hidden group">
            <ShieldCheck className="absolute -bottom-4 -right-4 w-20 h-20 text-[var(--warning)]/10 group-hover:text-[var(--warning)]/20 transition-colors" />
            <p className="text-[10px] tracking-widest text-[var(--warning)] uppercase font-semibold mb-2">Reserved for Dispatch</p>
            <p className="text-3xl font-bold text-white">{inventory.reduce((acc, curr) => acc + curr.reservedUnits, 0)}</p>
         </div>
      </div>

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-black/40 rounded-xl border border-white/10">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="eyebrow !mb-1">Central Organ Bank</p>
              <h2 className="text-2xl font-semibold text-white tracking-tight">Global Inventory Master Ledger</h2>
            </div>
          </div>
          <button className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10 transition-colors flex items-center gap-2 group" onClick={onRefresh}>
            <ArrowRightLeft className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" /> Refresh Ledger
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-sm text-white">
            <thead className="border-b border-white/10 text-[var(--muted)] text-xs uppercase tracking-wider bg-black/20">
              <tr>
                <th className="py-4 font-semibold px-4 rounded-tl-xl">Organ Type</th>
                <th className="py-4 font-semibold px-4">Storage Facility Location</th>
                <th className="py-4 font-semibold px-4 text-center">Available Units</th>
                <th className="py-4 font-semibold px-4 text-center">Reserved</th>
                <th className="py-4 font-semibold px-4 text-right rounded-tr-xl">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/5 rounded-lg border border-white/10"><Activity className="w-4 h-4 text-[#93d6ff]" /></div>
                      <span className="font-semibold text-white">{item.organType}</span>
                    </div>
                  </td>
                  <td className="py-5 px-4 text-[var(--muted)]">{item.hospital}</td>
                  <td className="py-5 px-4 text-center"><span className="bg-[#93d6ff]/10 text-[#93d6ff] px-3 py-1 rounded-md font-bold text-lg">{item.availableUnits}</span></td>
                  <td className="py-5 px-4 text-center"><span className="bg-[var(--warning)]/10 text-[var(--warning)] px-3 py-1 rounded-md font-bold text-lg">{item.reservedUnits}</span></td>
                  <td className="py-5 px-4 text-right">
                    <button className="text-[10px] uppercase font-bold tracking-widest text-white/50 group-hover:text-white bg-white/5 group-hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg transition-all" onClick={onRefresh}>
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

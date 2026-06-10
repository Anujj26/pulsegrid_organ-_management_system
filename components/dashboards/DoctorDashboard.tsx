"use client";

import { type RequestRecord, type PatientRecord, requestStatuses, requestStatusLabels } from "@/lib/organ-data";
import { Stethoscope, CheckCircle2, AlertTriangle, FileText, UserCircle, Activity } from "lucide-react";

export default function DoctorDashboard({ onRefresh, requests, patients }: { onRefresh: () => void, requests: RequestRecord[], patients: PatientRecord[] }) {

  async function updateRequest(requestId: string, status: string) {
    try {
      await fetch(`/api/requests/${requestId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      onRefresh();
    } catch {}
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="glass-panel p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-black/40 rounded-xl border border-white/10">
            <Stethoscope className="w-6 h-6 text-[#93d6ff]" />
          </div>
          <div>
            <p className="eyebrow !mb-1 text-[#93d6ff]">Doctor Operations</p>
            <h2 className="text-2xl font-semibold text-white tracking-tight">Approve Organ Requests</h2>
          </div>
        </div>
        
        <div className="grid gap-4 mt-6">
          {requests.map((request) => (
            <article key={request.id} className="rounded-2xl border border-white/5 hover:border-white/20 bg-white/5 p-6 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-24 bg-[#93d6ff] opacity-0 blur-3xl group-hover:opacity-[0.03] transition-opacity duration-1000" />
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="flex gap-5">
                  <div className="mt-1 flex flex-col items-center gap-2">
                    {request.priority === "critical" ? (
                      <span className="relative flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--danger)] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-[var(--danger)]"></span>
                      </span>
                    ) : request.priority === "high" ? (
                      <span className="relative flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--warning)] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-[var(--warning)]"></span>
                      </span>
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-white/20" />
                    )}
                    <div className="w-[1px] h-full bg-white/10" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#93d6ff]/30 bg-[#93d6ff]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#93d6ff] flex items-center gap-1"><Activity className="w-3 h-3" /> {request.organType} Match</span>
                      <span className="rounded-md bg-black/40 border border-white/10 px-3 py-1 text-xs uppercase tracking-wider text-[var(--muted)] flex items-center gap-1"><UserCircle className="w-3 h-3" /> Patient: {request.patientName}</span>
                      {request.priority === "critical" && <span className="rounded-md bg-[var(--danger)]/10 border border-[var(--danger)]/30 px-3 py-1 text-xs uppercase tracking-wider text-[var(--danger)] flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> CRITICAL</span>}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">Verify Patient Readiness</h3>
                      <p className="mt-1 text-sm text-[var(--muted)] max-w-lg leading-relaxed">Medical Constraints: Under review by {request.doctor}. Cross-matching initiated.</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid gap-2 min-w-[200px] shrink-0">
                  <label className="text-[10px] uppercase tracking-widest text-[var(--muted)] font-bold">Clinical Approval Status</label>
                  <select className="field-select text-sm h-12 bg-black/40 group-hover:bg-white/5 transition-colors focus:ring-[#93d6ff]" value={request.status} onChange={(e) => void updateRequest(request.id, e.target.value)}>
                    {requestStatuses.map((s) => <option key={s} value={s}>{requestStatusLabels[s]}</option>)}
                  </select>
                </div>
              </div>
            </article>
          ))}
          {requests.length === 0 && <p className="text-[var(--muted)] py-10 text-center border border-dashed border-white/10 rounded-2xl bg-white/5">No active organ requests require verification.</p>}
        </div>
      </section>

      <section className="glass-panel p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-black/40 rounded-xl border border-white/10">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-semibold text-white tracking-tight">Patient Medical Reports Directory</h2>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {patients.map(p => (
            <div key={p.id} className="rounded-2xl border border-white/10 p-5 bg-black/20 hover:bg-white/5 transition-colors relative overflow-hidden group">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-[#86d2ff]/10 p-2 rounded-lg border border-[#86d2ff]/20">
                  <UserCircle className="w-5 h-5 text-[#86d2ff]" />
                </div>
                <span className="text-[10px] uppercase tracking-widest text-[var(--muted)] bg-white/5 px-2 py-1 rounded-md">{p.urgency}</span>
              </div>
              <p className="font-semibold text-white text-lg">{p.fullName}</p>
              <p className="text-sm text-[var(--muted)] mt-1 mb-4 flex items-center gap-2">
                <span className="text-white font-medium bg-white/10 px-2 py-0.5 rounded text-xs">{p.bloodGroup}</span>
                Needs {p.organNeeded}
              </p>
              <button disabled className="w-full rounded-xl border border-white/10 bg-white/5 py-3 text-xs font-semibold uppercase tracking-wider text-white opacity-50 cursor-not-allowed group-hover:bg-white/10 transition-colors flex items-center justify-center gap-2">
                <FileText className="w-4 h-4" /> View Full Report
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

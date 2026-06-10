"use client";

import { useState } from "react";
import { bloodGroups, organTypes, priorityLevels, priorityLabels, type PatientRecord } from "@/lib/organ-data";
import { CheckCircle2, HeartPulse, Activity, FileText, UserCircle, Stethoscope, Truck } from "lucide-react";

export default function PatientDashboard({ onRefresh, patients, user }: { onRefresh: () => void, patients: PatientRecord[], user: { id: string; name: string } }) {
  const [patientForm, setPatientForm] = useState({ fullName: user.name, bloodGroup: "O+", organNeeded: "Kidney", city: "", hospital: "PCCoE Medical Centre", doctor: "", urgency: priorityLevels[2] });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const activePatient = patients.find(p => p.userId === user.id) || null;

  async function submitPatient(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/patients", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ ...patientForm, userId: user.id }) 
      });
      if (!response.ok) throw new Error("Failed to submit request.");
      setMessage("Organ request submitted to the matching network.");
      onRefresh();
    } catch {
      setMessage("Error submitting your request.");
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [
    { title: "Registered", status: activePatient ? "complete" : "current", icon: FileText },
    { title: "Network Search", status: activePatient?.status !== 'registered' && activePatient ? "complete" : activePatient ? "current" : "upcoming", icon: Activity },
    { title: "Match Verified", status: activePatient?.status === 'transplanted' ? "complete" : activePatient?.status === 'matched' ? "current" : "upcoming", icon: HeartPulse },
    { title: "Transplant", status: activePatient?.status === 'transplanted' ? "complete" : "upcoming", icon: Truck }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <section className="glass-panel p-6 sm:p-8 relative overflow-hidden group">
        <div className="absolute -top-10 -left-10 p-40 bg-[rgba(134,210,255,0.03)] blur-3xl rounded-full transition-transform group-hover:scale-125 duration-700" />
        
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-black/40 rounded-xl border border-white/10">
            <UserCircle className="w-6 h-6 text-[#86d2ff]" />
          </div>
          <div>
            <p className="eyebrow !mb-1 text-[#86d2ff]">Patient Identity Link</p>
            <h2 className="text-2xl font-semibold text-white tracking-tight">Organ Request Status</h2>
          </div>
        </div>

        {activePatient ? (
          <div>
            <div className="flex flex-col sm:flex-row justify-between relative z-10 mb-10">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={idx} className={`flex-1 flex items-center relative ${idx !== steps.length - 1 ? "after:content-[''] after:hidden sm:after:block after:absolute after:top-5 after:left-1/2 after:w-full after:h-[2px] " + (step.status === 'complete' ? "after:bg-[#86d2ff]" : "after:bg-white/10") : ""}`}>
                    <div className="flex flex-col items-center gap-3 w-full z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10 ${
                        step.status === 'complete' ? 'bg-[#86d2ff] border-[#86d2ff] text-black shadow-[0_0_20px_rgba(134,210,255,0.4)]' : 
                        step.status === 'current' ? 'bg-black border-[#86d2ff] text-[#86d2ff] shadow-[0_0_15px_rgba(134,210,255,0.2)]' : 
                        'bg-black/50 border-white/10 text-white/30'
                      }`}>
                        {step.status === 'complete' ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                      </div>
                      <p className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider text-center ${step.status !== 'upcoming' ? 'text-white' : 'text-white/40'}`}>{step.title}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-black/40 to-black/10 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition-all">
              <div>
                <p className="font-semibold text-white text-lg flex items-center gap-2">
                  Awaiting {activePatient.organNeeded}
                </p>
                <div className="text-sm text-[var(--muted)] mt-1 max-w-lg leading-relaxed flex items-center gap-2">
                  <Stethoscope className="w-4 h-4" /> Doctor {activePatient.doctor} at {activePatient.hospital}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${
                  activePatient.status === 'matched' ? 'bg-[rgba(134,210,255,0.1)] text-[#86d2ff] border border-[rgba(134,210,255,0.2)]' : 
                  'bg-white/5 border border-white/10 text-white'
                }`}>
                  {activePatient.status === 'registered' && <Activity className="w-3 h-3 animate-pulse" />}
                  {activePatient.status === 'matched' && <CheckCircle2 className="w-3 h-3" />}
                  Status: {activePatient.status}
                </span>
                <p className="text-[10px] text-white/30 uppercase tracking-widest">Urgency: {activePatient.urgency}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl bg-white/5 mx-auto max-w-lg">
            <HeartPulse className="w-10 h-10 text-[var(--muted)]/30 mx-auto mb-3" />
            <p className="text-sm text-[var(--muted)]">No active organ requests connected to your profile.</p>
          </div>
        )}
      </section>

      {message && (
        <div className="glass-panel px-6 py-4 text-sm font-medium flex items-center gap-3 text-[#86d2ff] animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5" />
          {message}
        </div>
      )}

      {!activePatient && (
        <form className="glass-panel grid gap-5 p-6 sm:p-8 md:grid-cols-2 group hover:border-white/20 transition-colors" onSubmit={submitPatient}>
          <div className="md:col-span-2 mb-2">
            <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#86d2ff]" />
              Create Organ Request
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">Please enter your medical requirements exactly as instructed by your doctor.</p>
          </div>
          
          <label><span className="field-label">Legal Name (Pre-filled)</span>
            <input required className="field-input opacity-70 cursor-not-allowed bg-black/40" readOnly value={patientForm.fullName} />
          </label>
          <label><span className="field-label">Blood Group</span>
            <select className="field-select cursor-pointer" value={patientForm.bloodGroup} onChange={(e) => setPatientForm((c) => ({ ...c, bloodGroup: e.target.value }))}>
              {bloodGroups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label><span className="field-label">Organ Needed</span>
            <select className="field-select cursor-pointer text-[#86d2ff]" value={patientForm.organNeeded} onChange={(e) => setPatientForm((c) => ({ ...c, organNeeded: e.target.value }))}>
              {organTypes.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <label><span className="field-label">Medical Urgency Level</span>
            <select className="field-select cursor-pointer border-[var(--warning)]/30" value={patientForm.urgency} onChange={(e) => setPatientForm((c: any) => ({ ...c, urgency: e.target.value }))}>
              {priorityLevels.map((p) => <option key={p} value={p}>{priorityLabels[p]}</option>)}
            </select>
          </label>
          <label><span className="field-label">City</span>
            <input required className="field-input" value={patientForm.city} onChange={(e) => setPatientForm((c) => ({ ...c, city: e.target.value }))} />
          </label>
          <label><span className="field-label">Operating Hospital</span>
            <input required className="field-input" value={patientForm.hospital} onChange={(e) => setPatientForm((c) => ({ ...c, hospital: e.target.value }))} />
          </label>
          <label className="md:col-span-2"><span className="field-label">Attending Doctor Name</span>
            <input required className="field-input" value={patientForm.doctor} onChange={(e) => setPatientForm((c) => ({ ...c, doctor: e.target.value }))} placeholder="e.g. Dr. Sarah Smith" />
          </label>
          
          <button className="md:col-span-2 rounded-xl bg-white/10 border border-white/20 text-white px-5 py-4 text-sm font-bold uppercase tracking-wider hover:bg-white/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50" disabled={submitting} type="submit">
            {submitting ? <Activity className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {submitting ? "Transmitting..." : "Submit Placement Request"}
          </button>
        </form>
      )}
    </div>
  );
}

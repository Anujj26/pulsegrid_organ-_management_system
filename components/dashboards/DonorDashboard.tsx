"use client";

import { useState } from "react";
import { bloodGroups, organTypes, type DonorRecord } from "@/lib/organ-data";
import { CheckCircle2, Circle, Clock, Activity, FileText, UserCircle } from "lucide-react";

export default function DonorDashboard({ onRefresh, donors, user }: { onRefresh: () => void, donors: DonorRecord[], user: { id: string; name: string } }) {
  const [donorForm, setDonorForm] = useState({ fullName: user.name, age: "", bloodGroup: "O+", organType: "Kidney", city: "", hospital: "PCCoE Medical Centre", medicalNotes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Dynamically find ONLY the logged-in user's active donor record
  const activeDonor = donors.find(d => d.userId === user.id) || null;

  async function submitDonor(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/donors", { 
        method: "POST", 
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ ...donorForm, age: Number(donorForm.age), userId: user.id }) 
      });
      if (!response.ok) throw new Error("Failed to register");
      setMessage("Your details have been submitted securely to the network.");
      onRefresh();
    } catch {
      setMessage("Error processing your request.");
    } finally {
      setSubmitting(false);
    }
  }

  // Stepper logic for Donor
  const steps = [
    { title: "Registered", status: activeDonor ? "complete" : "current", icon: FileText },
    { title: "Medical Evaluation", status: activeDonor?.status === 'approved' || activeDonor?.status === 'active' ? 'complete' : activeDonor ? 'current' : 'upcoming', icon: Activity },
    { title: "Network Active", status: activeDonor?.status === 'active' ? 'complete' : activeDonor?.status === 'approved' ? 'current' : 'upcoming', icon: CheckCircle2 }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Dynamic Status Tracker Container */}
      <section className="glass-panel p-6 sm:p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-32 bg-[var(--accent)] opacity-[0.03] blur-3xl rounded-full transition-transform group-hover:scale-150 duration-700" />
        
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-black/40 rounded-xl border border-white/10">
            <UserCircle className="w-6 h-6 text-[var(--accent)]" />
          </div>
          <div>
            <p className="eyebrow !mb-1">Donor Identity Link</p>
            <h2 className="text-2xl font-semibold text-white tracking-tight">Your Journey Tracker</h2>
          </div>
        </div>

        {activeDonor ? (
          <div>
            <div className="flex flex-col sm:flex-row justify-between relative z-10 mb-10">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <div key={idx} className={`flex-1 flex items-center relative ${idx !== steps.length - 1 ? "after:content-[''] after:hidden sm:after:block after:absolute after:top-5 after:left-1/2 after:w-full after:h-[2px] " + (step.status === 'complete' ? "after:bg-[var(--accent)]" : "after:bg-white/10") : ""}`}>
                    <div className="flex flex-col items-center gap-3 w-full z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                        step.status === 'complete' ? 'bg-[var(--accent)] border-[var(--accent)] text-black shadow-[0_0_20px_rgba(126,242,173,0.4)]' : 
                        step.status === 'current' ? 'bg-black border-[var(--accent)] text-[var(--accent)] shadow-[0_0_15px_rgba(126,242,173,0.2)]' : 
                        'bg-black/50 border-white/10 text-white/30'
                      }`}>
                        {step.status === 'complete' ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                      </div>
                      <p className={`text-xs font-medium uppercase tracking-wider text-center ${step.status !== 'upcoming' ? 'text-white' : 'text-white/40'}`}>{step.title}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition-all">
              <div>
                <p className="font-semibold text-white text-lg flex items-center gap-2">
                  {activeDonor.organType} Match Profile
                </p>
                <p className="text-sm text-[var(--muted)] mt-1 max-w-lg leading-relaxed">{activeDonor.medicalNotes}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${
                  activeDonor.status === 'approved' ? 'bg-[rgba(126,242,173,0.1)] text-[var(--accent)] border border-[rgba(126,242,173,0.2)]' : 
                  'bg-white/5 border border-white/10 text-white'
                }`}>
                  {activeDonor.status === 'pending' && <Clock className="w-3 h-3 animate-pulse" />}
                  {activeDonor.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                  Status: {activeDonor.status}
                </span>
                <p className="text-[10px] text-white/30 uppercase tracking-widest">Linked to ID: {user.id.slice(-6)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl bg-white/5">
            <Activity className="w-10 h-10 text-[var(--muted)]/30 mx-auto mb-3" />
            <p className="text-sm text-[var(--muted)]">No active donation records found linked to your authenticated profile.</p>
            <p className="text-xs text-white/30 mt-1">Please register below to begin your journey.</p>
          </div>
        )}
      </section>

      {message && (
        <div className="glass-panel px-6 py-4 text-sm font-medium flex items-center gap-3 text-[var(--accent)] animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5" />
          {message}
        </div>
      )}

      {!activeDonor && (
        <form className="glass-panel grid gap-5 p-6 sm:p-8 md:grid-cols-2 group hover:border-white/20 transition-colors" onSubmit={submitDonor}>
          <div className="md:col-span-2 mb-2">
            <h2 className="text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--accent)]" />
              Register Organ Donation
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">Your identity is securely verified. Please complete your medical details.</p>
          </div>
          
          <label><span className="field-label">Legal Name (Pre-filled)</span>
            <input required className="field-input opacity-70 cursor-not-allowed bg-black/40" readOnly value={donorForm.fullName} />
          </label>
          <label><span className="field-label">Age</span>
            <input required className="field-input group-hover:bg-white/5 transition-colors" type="number" min="18" value={donorForm.age} onChange={(e) => setDonorForm((c) => ({ ...c, age: e.target.value }))} placeholder="e.g. 30" />
          </label>
          <label><span className="field-label">Blood Group</span>
            <select className="field-select cursor-pointer" value={donorForm.bloodGroup} onChange={(e) => setDonorForm((c) => ({ ...c, bloodGroup: e.target.value }))}>
              {bloodGroups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </label>
          <label><span className="field-label">Organ to Donate</span>
            <select className="field-select cursor-pointer" value={donorForm.organType} onChange={(e) => setDonorForm((c) => ({ ...c, organType: e.target.value }))}>
              {organTypes.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <label><span className="field-label">City</span>
            <input required className="field-input" value={donorForm.city} onChange={(e) => setDonorForm((c) => ({ ...c, city: e.target.value }))} placeholder="e.g. Pune" />
          </label>
          <label><span className="field-label">Preferred Hospital Network</span>
            <input required className="field-input" value={donorForm.hospital} onChange={(e) => setDonorForm((c) => ({ ...c, hospital: e.target.value }))} />
          </label>
          <label className="md:col-span-2"><span className="field-label">Medical History / Contraindications</span>
            <textarea className="field-textarea h-24" value={donorForm.medicalNotes} onChange={(e) => setDonorForm((c) => ({ ...c, medicalNotes: e.target.value }))} placeholder="Any previous surgeries, chronic conditions, etc..." />
          </label>
          
          <button className="md:col-span-2 rounded-xl bg-[var(--accent)] text-[#02110b] px-5 py-4 text-sm font-bold uppercase tracking-wider hover:opacity-90 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50" disabled={submitting} type="submit">
            {submitting ? <Clock className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
            {submitting ? "Encrypting & Saving..." : "Confirm & Submit Registration"}
          </button>
        </form>
      )}
    </div>
  );
}

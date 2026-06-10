"use client";

import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react";
import {
  bloodGroups,
  donorStatusLabels,
  organTypes,
  priorityLabels,
  priorityLevels,
  requestStatusLabels,
  requestStatuses,
  type DashboardPayload,
  type DonorRecord,
  type PatientRecord,
  type PriorityLevel,
  type RequestRecord,
  type RequestStatus,
} from "@/lib/organ-data";

type DonorFormState = {
  fullName: string;
  age: string;
  bloodGroup: (typeof bloodGroups)[number];
  organType: (typeof organTypes)[number];
  city: string;
  hospital: string;
  medicalNotes: string;
};

type PatientFormState = {
  fullName: string;
  bloodGroup: (typeof bloodGroups)[number];
  organNeeded: (typeof organTypes)[number];
  city: string;
  hospital: string;
  doctor: string;
  urgency: PriorityLevel;
};

const hospitals = ["PCCoE Medical Centre", "CityCare Transplant Wing", "Jeevan Organ Network"];

const actorCards = [
  "Donor: register, update medical details, and check donation status.",
  "Patient: register, request an organ, and track request progress.",
  "Doctor: verify details and approve organ requests.",
  "Hospital: manage records, availability, and transplant operations.",
  "Organ Bank: publish live inventory across connected hospitals.",
  "Admin: approve registrations and supervise the shared platform.",
];

const donorInitialState: DonorFormState = {
  fullName: "",
  age: "",
  bloodGroup: "O+",
  organType: "Kidney",
  city: "",
  hospital: hospitals[0],
  medicalNotes: "",
};

const patientInitialState: PatientFormState = {
  fullName: "",
  bloodGroup: "O+",
  organNeeded: "Kidney",
  city: "",
  hospital: hospitals[0],
  doctor: "",
  urgency: "high",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function statusTone(status: RequestStatus) {
  if (status === "completed") return "bg-[rgba(126,242,173,0.14)] text-[var(--accent)]";
  if (status === "matched" || status === "scheduled") return "bg-[rgba(134,210,255,0.14)] text-[#93d6ff]";
  return "bg-white/8 text-white";
}

function priorityTone(priority: PriorityLevel) {
  if (priority === "critical") return "border-[rgba(255,139,119,0.35)] text-[var(--danger)]";
  if (priority === "high") return "border-[rgba(255,214,107,0.35)] text-[var(--warning)]";
  return "border-white/10 text-white";
}

export default function OrganManagementDashboard() {
  const [dashboard, setDashboard] = useState<DashboardPayload>({
    donors: [],
    patients: [],
    requests: [],
    hospitals: [],
    inventory: [],
  });
  const [donorForm, setDonorForm] = useState(donorInitialState);
  const [patientForm, setPatientForm] = useState(patientInitialState);
  const [search, setSearch] = useState("");
  const [organFilter, setOrganFilter] = useState<"All" | (typeof organTypes)[number]>("All");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingDonor, setSubmittingDonor] = useState(false);
  const [submittingPatient, setSubmittingPatient] = useState(false);
  const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const deferredSearch = useDeferredValue(search);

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

  useEffect(() => {
    void loadDashboard();
  }, []);

  const filteredRequests = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return dashboard.requests.filter((request) => {
      const matchesSearch =
        term.length === 0 ||
        request.patientName.toLowerCase().includes(term) ||
        request.hospital.toLowerCase().includes(term) ||
        request.doctor.toLowerCase().includes(term);
      const matchesOrgan = organFilter === "All" || request.organType === organFilter;
      return matchesSearch && matchesOrgan;
    });
  }, [dashboard.requests, deferredSearch, organFilter]);

  const metrics = useMemo(
    () => ({
      donors: dashboard.donors.length,
      urgent: dashboard.requests.filter((item) => item.priority === "high" || item.priority === "critical").length,
      hospitals: dashboard.hospitals.length,
      units: dashboard.inventory.reduce((total, item) => total + item.availableUnits, 0),
    }),
    [dashboard],
  );

  async function submitDonor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittingDonor(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...donorForm, age: Number(donorForm.age) }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Unable to register donor.");
      startTransition(() => {
        setDashboard((current) => ({ ...current, donors: [payload as DonorRecord, ...current.donors] }));
        setDonorForm(donorInitialState);
      });
      setMessage("Donor registration stored in MongoDB.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to register donor.");
    } finally {
      setSubmittingDonor(false);
    }
  }

  async function submitPatient(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittingPatient(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patientForm),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Unable to register patient.");
      startTransition(() => {
        setDashboard((current) => ({
          ...current,
          patients: [payload.patient as PatientRecord, ...current.patients],
          requests: [payload.request as RequestRecord, ...current.requests],
        }));
        setPatientForm(patientInitialState);
      });
      setMessage("Patient request created and sent for review.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to register patient.");
    } finally {
      setSubmittingPatient(false);
    }
  }

  async function updateRequest(requestId: string, field: "status" | "priority", value: string) {
    setUpdatingRequestId(requestId);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Unable to update request.");
      setDashboard((current) => ({
        ...current,
        requests: current.requests.map((request) => (request.id === requestId ? (payload as RequestRecord) : request)),
      }));
      setMessage("Request workflow updated.");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update request.");
    } finally {
      setUpdatingRequestId(null);
    }
  }

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="glass-panel relative overflow-hidden px-6 py-8 sm:px-8 lg:px-10">
          <div className="absolute -right-10 top-0 h-44 w-44 rounded-full bg-[rgba(126,242,173,0.16)] blur-3xl" />
          <p className="eyebrow">Organ Donation And Management System</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            MongoDB-backed control room based on your UML actors and use cases.
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--muted)]">
            Donors register, patients request, doctors verify, hospitals sync records, organ banks update inventory,
            and admins manage the whole network from one shared screen.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-4">
            <div className="metric-card"><p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Live Donors</p><p className="mt-3 text-3xl font-semibold text-white">{metrics.donors}</p></div>
            <div className="metric-card"><p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Urgent Requests</p><p className="mt-3 text-3xl font-semibold text-white">{metrics.urgent}</p></div>
            <div className="metric-card"><p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Hospitals</p><p className="mt-3 text-3xl font-semibold text-white">{metrics.hospitals}</p></div>
            <div className="metric-card"><p className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">Organ Units</p><p className="mt-3 text-3xl font-semibold text-white">{metrics.units}</p></div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {actorCards.map((item) => (
            <article key={item} className="glass-panel p-5 text-sm leading-7 text-[var(--muted)]">
              {item}
            </article>
          ))}
        </section>

        {(message || error) && (
          <section className={`glass-panel px-5 py-4 text-sm ${error ? "text-[var(--danger)]" : "text-[var(--accent)]"}`}>
            {error ?? message}
          </section>
        )}

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-6">
            <form className="glass-panel grid gap-4 p-6 md:grid-cols-2" onSubmit={submitDonor}>
              <div className="md:col-span-2">
                <p className="eyebrow">Donor Intake</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">Register donor details</h2>
              </div>
              <label><span className="field-label">Name</span><input className="field-input" value={donorForm.fullName} onChange={(event) => setDonorForm((current) => ({ ...current, fullName: event.target.value }))} /></label>
              <label><span className="field-label">Age</span><input className="field-input" type="number" value={donorForm.age} onChange={(event) => setDonorForm((current) => ({ ...current, age: event.target.value }))} /></label>
              <label><span className="field-label">Blood Group</span><select className="field-select" value={donorForm.bloodGroup} onChange={(event) => setDonorForm((current) => ({ ...current, bloodGroup: event.target.value as DonorFormState["bloodGroup"] }))}>{bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}</select></label>
              <label><span className="field-label">Organ</span><select className="field-select" value={donorForm.organType} onChange={(event) => setDonorForm((current) => ({ ...current, organType: event.target.value as DonorFormState["organType"] }))}>{organTypes.map((organ) => <option key={organ} value={organ}>{organ}</option>)}</select></label>
              <label><span className="field-label">City</span><input className="field-input" value={donorForm.city} onChange={(event) => setDonorForm((current) => ({ ...current, city: event.target.value }))} /></label>
              <label><span className="field-label">Hospital</span><select className="field-select" value={donorForm.hospital} onChange={(event) => setDonorForm((current) => ({ ...current, hospital: event.target.value }))}>{hospitals.map((hospital) => <option key={hospital} value={hospital}>{hospital}</option>)}</select></label>
              <label className="md:col-span-2"><span className="field-label">Medical Notes</span><textarea className="field-textarea" value={donorForm.medicalNotes} onChange={(event) => setDonorForm((current) => ({ ...current, medicalNotes: event.target.value }))} /></label>
              <div className="md:col-span-2 flex items-center justify-between gap-4"><p className="text-sm text-[var(--muted)]">Matches the UML donor flow for registration and status tracking.</p><button className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#02110b] disabled:opacity-60" disabled={submittingDonor || isPending} type="submit">{submittingDonor ? "Saving..." : "Register Donor"}</button></div>
            </form>

            <form className="glass-panel grid gap-4 p-6 md:grid-cols-2" onSubmit={submitPatient}>
              <div className="md:col-span-2">
                <p className="eyebrow">Patient Request</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">Register patient and request organ</h2>
              </div>
              <label><span className="field-label">Name</span><input className="field-input" value={patientForm.fullName} onChange={(event) => setPatientForm((current) => ({ ...current, fullName: event.target.value }))} /></label>
              <label><span className="field-label">Blood Group</span><select className="field-select" value={patientForm.bloodGroup} onChange={(event) => setPatientForm((current) => ({ ...current, bloodGroup: event.target.value as PatientFormState["bloodGroup"] }))}>{bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}</select></label>
              <label><span className="field-label">Organ Needed</span><select className="field-select" value={patientForm.organNeeded} onChange={(event) => setPatientForm((current) => ({ ...current, organNeeded: event.target.value as PatientFormState["organNeeded"] }))}>{organTypes.map((organ) => <option key={organ} value={organ}>{organ}</option>)}</select></label>
              <label><span className="field-label">Urgency</span><select className="field-select" value={patientForm.urgency} onChange={(event) => setPatientForm((current) => ({ ...current, urgency: event.target.value as PatientFormState["urgency"] }))}>{priorityLevels.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</select></label>
              <label><span className="field-label">City</span><input className="field-input" value={patientForm.city} onChange={(event) => setPatientForm((current) => ({ ...current, city: event.target.value }))} /></label>
              <label><span className="field-label">Hospital</span><select className="field-select" value={patientForm.hospital} onChange={(event) => setPatientForm((current) => ({ ...current, hospital: event.target.value }))}>{hospitals.map((hospital) => <option key={hospital} value={hospital}>{hospital}</option>)}</select></label>
              <label className="md:col-span-2"><span className="field-label">Doctor</span><input className="field-input" value={patientForm.doctor} onChange={(event) => setPatientForm((current) => ({ ...current, doctor: event.target.value }))} /></label>
              <div className="md:col-span-2 flex items-center justify-between gap-4"><p className="text-sm text-[var(--muted)]">Matches the UML patient and doctor review path.</p><button className="rounded-full border border-white/10 bg-white/8 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60" disabled={submittingPatient || isPending} type="submit">{submittingPatient ? "Saving..." : "Create Request"}</button></div>
            </form>
          </section>

          <section className="space-y-6">
            <section className="glass-panel p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">Connected Hospitals</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white">Shared database visibility</h2>
                </div>
                <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-[var(--muted)]" onClick={() => void loadDashboard()} type="button">Refresh</button>
              </div>
              <div className="mt-5 space-y-3">
                {dashboard.hospitals.map((hospital) => (
                  <div key={hospital.id} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div><p className="font-semibold text-white">{hospital.name}</p><p className="mt-1 text-sm text-[var(--muted)]">{hospital.city}</p></div>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white">{hospital.syncStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-panel p-6">
              <p className="eyebrow">Organ Bank</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Live inventory</h2>
              <div className="mt-5 space-y-3">
                {dashboard.inventory.map((item) => (
                  <div key={item.id} className="rounded-[22px] border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div><p className="font-semibold text-white">{item.organType}</p><p className="mt-1 text-sm text-[var(--muted)]">{item.hospital}</p></div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{formatDate(item.updatedAt)}</p>
                    </div>
                    <div className="mt-3 flex gap-3 text-sm">
                      <span className="rounded-full border border-white/10 bg-[rgba(126,242,173,0.14)] px-3 py-1 text-[var(--accent)]">Available {item.availableUnits}</span>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white">Reserved {item.reservedUnits}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </section>
        </section>

        <section className="glass-panel p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow">Request Tracking Board</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Update status across the workflow</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field-input min-w-0" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient, hospital, or doctor" />
              <select className="field-select min-w-0" value={organFilter} onChange={(event) => setOrganFilter(event.target.value as "All" | (typeof organTypes)[number])}>
                <option value="All">All organs</option>
                {organTypes.map((organ) => <option key={organ} value={organ}>{organ}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {loading ? (
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 text-sm text-[var(--muted)]">Loading the shared hospital network...</div>
            ) : filteredRequests.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-white/5 p-6 text-sm text-[var(--muted)]">No requests match the current filters.</div>
            ) : (
              filteredRequests.map((request) => (
                <article key={request.id} className="rounded-[26px] border border-white/10 bg-white/5 p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-white/8 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white">{request.organType}</span>
                        <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${statusTone(request.status)}`}>{requestStatusLabels[request.status]}</span>
                        <span className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${priorityTone(request.priority)}`}>{priorityLabels[request.priority]}</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white">{request.patientName}</h3>
                        <p className="mt-1 text-sm text-[var(--muted)]">{request.hospital} | {request.doctor} | Donor {donorStatusLabels[request.donorStatus]}</p>
                      </div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Updated {formatDate(request.updatedAt)}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:w-[320px]">
                      <label><span className="field-label">Status</span><select className="field-select" disabled={updatingRequestId === request.id} value={request.status} onChange={(event) => void updateRequest(request.id, "status", event.target.value)}>{requestStatuses.map((status) => <option key={status} value={status}>{requestStatusLabels[status]}</option>)}</select></label>
                      <label><span className="field-label">Priority</span><select className="field-select" disabled={updatingRequestId === request.id} value={request.priority} onChange={(event) => void updateRequest(request.id, "priority", event.target.value)}>{priorityLevels.map((priority) => <option key={priority} value={priority}>{priorityLabels[priority]}</option>)}</select></label>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

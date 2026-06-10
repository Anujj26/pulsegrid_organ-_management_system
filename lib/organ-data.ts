import { z } from "zod";

export const organTypes = [
  "Kidney",
  "Liver",
  "Heart",
  "Lung",
  "Pancreas",
  "Cornea",
] as const;

export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const donorStatuses = ["pending", "approved", "active"] as const;
export const patientStatuses = [
  "registered",
  "verified",
  "waiting",
  "matched",
  "transplanted",
] as const;
export const requestStatuses = [
  "submitted",
  "under_review",
  "approved",
  "matched",
  "scheduled",
  "completed",
] as const;
export const priorityLevels = ["low", "medium", "high", "critical"] as const;

export type OrganType = (typeof organTypes)[number];
export type BloodGroup = (typeof bloodGroups)[number];
export type DonorStatus = (typeof donorStatuses)[number];
export type PatientStatus = (typeof patientStatuses)[number];
export type RequestStatus = (typeof requestStatuses)[number];
export type PriorityLevel = (typeof priorityLevels)[number];

export interface DonorRecord {
  id: string;
  fullName: string;
  age: number;
  bloodGroup: BloodGroup;
  organType: OrganType;
  city: string;
  hospital: string;
  medicalNotes: string;
  medicalCertificate?: string;
  status: DonorStatus;
  userId?: string;
  createdAt: string;
}

export interface PatientRecord {
  id: string;
  fullName: string;
  bloodGroup: BloodGroup;
  organNeeded: OrganType;
  city: string;
  hospital: string;
  doctor: string;
  doctorNotes?: string;
  urgency: PriorityLevel;
  status: PatientStatus;
  userId?: string;
  createdAt: string;
}

export interface RequestRecord {
  id: string;
  patientName: string;
  organType: OrganType;
  hospital: string;
  doctor: string;
  priority: PriorityLevel;
  status: RequestStatus;
  coordinator: string;
  donorStatus: DonorStatus;
  updatedAt: string;
}

export interface HospitalRecord {
  id: string;
  name: string;
  city: string;
  activeRequests: number;
  surgeriesToday: number;
  syncStatus: "online" | "syncing";
}

export interface InventoryRecord {
  id: string;
  organType: OrganType;
  hospital: string;
  availableUnits: number;
  reservedUnits: number;
  updatedAt: string;
}

export interface DashboardPayload {
  donors: DonorRecord[];
  patients: PatientRecord[];
  requests: RequestRecord[];
  hospitals: HospitalRecord[];
  inventory: InventoryRecord[];
}

export const donorSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  age: z.coerce.number().int().min(18).max(75),
  bloodGroup: z.enum(bloodGroups),
  organType: z.enum(organTypes),
  city: z.string().trim().min(2).max(60),
  hospital: z.string().trim().min(2).max(80),
  medicalNotes: z.string().trim().max(220).default("Cleared for donation screening"),
  medicalCertificate: z.string().optional(),
  status: z.enum(donorStatuses).default("pending"),
  userId: z.string().optional(),
});

export const patientSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  bloodGroup: z.enum(bloodGroups),
  organNeeded: z.enum(organTypes),
  city: z.string().trim().min(2).max(60),
  hospital: z.string().trim().min(2).max(80),
  doctor: z.string().trim().min(2).max(80),
  doctorNotes: z.string().optional(),
  urgency: z.enum(priorityLevels),
  status: z.enum(patientStatuses).default("registered"),
  userId: z.string().optional(),
});

export const requestUpdateSchema = z
  .object({
    status: z.enum(requestStatuses).optional(),
    priority: z.enum(priorityLevels).optional(),
    donorStatus: z.enum(donorStatuses).optional(),
    coordinator: z.string().trim().min(2).max(80).optional(),
  })
  .refine(
    (value) =>
      value.status !== undefined ||
      value.priority !== undefined ||
      value.donorStatus !== undefined ||
      value.coordinator !== undefined,
    {
      message: "At least one request field must be updated.",
    },
  );

export const requestStatusLabels: Record<RequestStatus, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  matched: "Matched",
  scheduled: "Scheduled",
  completed: "Completed",
};

export const donorStatusLabels: Record<DonorStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  active: "Active",
};

export const patientStatusLabels: Record<PatientStatus, string> = {
  registered: "Registered",
  verified: "Verified",
  waiting: "Waiting",
  matched: "Matched",
  transplanted: "Transplanted",
};

export const priorityLabels: Record<PriorityLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const seededDate = "2026-04-17T09:00:00.000Z";

export const seedHospitals = [
  {
    name: "PCCoE Medical Centre",
    city: "Pune",
    activeRequests: 12,
    surgeriesToday: 3,
    syncStatus: "online",
  },
  {
    name: "CityCare Transplant Wing",
    city: "Mumbai",
    activeRequests: 8,
    surgeriesToday: 2,
    syncStatus: "online",
  },
  {
    name: "Jeevan Organ Network",
    city: "Nashik",
    activeRequests: 5,
    surgeriesToday: 1,
    syncStatus: "syncing",
  },
] satisfies Omit<HospitalRecord, "id">[];

export const seedDonors = [
  {
    fullName: "Aarav Kulkarni",
    age: 31,
    bloodGroup: "O+" as BloodGroup,
    organType: "Kidney" as OrganType,
    city: "Pune",
    hospital: "PCCoE Medical Centre",
    medicalNotes: "Crossmatch completed and fit for donation.",
    status: "approved" as DonorStatus,
    createdAt: seededDate,
  },
  {
    fullName: "Mira Deshpande",
    age: 28,
    bloodGroup: "A+" as BloodGroup,
    organType: "Liver" as OrganType,
    city: "Mumbai",
    hospital: "CityCare Transplant Wing",
    medicalNotes: "Awaiting final admin approval.",
    status: "pending" as DonorStatus,
    createdAt: seededDate,
  },
  {
    fullName: "Rohan Jadhav",
    age: 35,
    bloodGroup: "B+" as BloodGroup,
    organType: "Cornea" as OrganType,
    city: "Nashik",
    hospital: "Jeevan Organ Network",
    medicalNotes: "Active in the shared organ bank inventory.",
    status: "active" as DonorStatus,
    createdAt: seededDate,
  },
] satisfies Omit<DonorRecord, "id">[];

export const seedPatients = [
  {
    fullName: "Sneha Patil",
    bloodGroup: "O+" as BloodGroup,
    organNeeded: "Kidney" as OrganType,
    city: "Pune",
    hospital: "PCCoE Medical Centre",
    doctor: "Dr. Joshi",
    urgency: "critical" as PriorityLevel,
    status: "matched" as PatientStatus,
    createdAt: seededDate,
  },
  {
    fullName: "Kabir Shah",
    bloodGroup: "A+" as BloodGroup,
    organNeeded: "Liver" as OrganType,
    city: "Mumbai",
    hospital: "CityCare Transplant Wing",
    doctor: "Dr. Kapoor",
    urgency: "high" as PriorityLevel,
    status: "verified" as PatientStatus,
    createdAt: seededDate,
  },
  {
    fullName: "Naina More",
    bloodGroup: "B+" as BloodGroup,
    organNeeded: "Cornea" as OrganType,
    city: "Nashik",
    hospital: "Jeevan Organ Network",
    doctor: "Dr. Bhosale",
    urgency: "medium" as PriorityLevel,
    status: "waiting" as PatientStatus,
    createdAt: seededDate,
  },
] satisfies Omit<PatientRecord, "id">[];

export const seedRequests = [
  {
    patientName: "Sneha Patil",
    organType: "Kidney" as OrganType,
    hospital: "PCCoE Medical Centre",
    doctor: "Dr. Joshi",
    priority: "critical" as PriorityLevel,
    status: "scheduled" as RequestStatus,
    coordinator: "Admin Desk A",
    donorStatus: "approved" as DonorStatus,
    updatedAt: seededDate,
  },
  {
    patientName: "Kabir Shah",
    organType: "Liver" as OrganType,
    hospital: "CityCare Transplant Wing",
    doctor: "Dr. Kapoor",
    priority: "high" as PriorityLevel,
    status: "under_review" as RequestStatus,
    coordinator: "Admin Desk B",
    donorStatus: "pending" as DonorStatus,
    updatedAt: seededDate,
  },
  {
    patientName: "Naina More",
    organType: "Cornea" as OrganType,
    hospital: "Jeevan Organ Network",
    doctor: "Dr. Bhosale",
    priority: "medium" as PriorityLevel,
    status: "approved" as RequestStatus,
    coordinator: "Admin Desk C",
    donorStatus: "active" as DonorStatus,
    updatedAt: seededDate,
  },
] satisfies Omit<RequestRecord, "id">[];

export const seedInventory = [
  {
    organType: "Kidney" as OrganType,
    hospital: "PCCoE Medical Centre",
    availableUnits: 4,
    reservedUnits: 1,
    updatedAt: seededDate,
  },
  {
    organType: "Liver" as OrganType,
    hospital: "CityCare Transplant Wing",
    availableUnits: 2,
    reservedUnits: 1,
    updatedAt: seededDate,
  },
  {
    organType: "Cornea" as OrganType,
    hospital: "Jeevan Organ Network",
    availableUnits: 6,
    reservedUnits: 2,
    updatedAt: seededDate,
  },
] satisfies Omit<InventoryRecord, "id">[];

export const userRoles = ["Donor", "Patient", "Doctor", "Hospital", "Organ Bank", "System Admin"] as const;

export const userSignupSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().min(3),
  password: z.string().min(6),
  role: z.enum(userRoles)
});

export const userLoginSchema = z.object({
  email: z.string().trim().min(3),
  password: z.string().min(1)
});

export type UserRole = (typeof userRoles)[number];

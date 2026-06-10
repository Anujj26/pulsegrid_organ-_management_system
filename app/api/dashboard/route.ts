import { NextResponse } from "next/server";
import type { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import {
  seedDonors,
  seedHospitals,
  seedInventory,
  seedPatients,
  seedRequests,
} from "@/lib/organ-data";

function normalizeRecord<T extends { _id: ObjectId }>(document: T) {
  const { _id, ...rest } = document;
  return {
    id: _id.toString(),
    ...rest,
  };
}

async function seedCollectionIfEmpty(name: string, seedData: Record<string, unknown>[]) {
  const database = await getDatabase();
  const collection = database.collection(name);
  const count = await collection.countDocuments();

  if (count === 0 && seedData.length > 0) {
    await collection.insertMany(seedData);
  }

  return collection;
}

export async function GET() {
  try {
    const [donorsCollection, patientsCollection, requestsCollection, hospitalsCollection, inventoryCollection] =
      await Promise.all([
        seedCollectionIfEmpty("donors", [...seedDonors]),
        seedCollectionIfEmpty("patients", [...seedPatients]),
        seedCollectionIfEmpty("requests", [...seedRequests]),
        seedCollectionIfEmpty("hospitals", [...seedHospitals]),
        seedCollectionIfEmpty("inventory", [...seedInventory]),
      ]);

    const [donors, patients, requests, hospitals, inventory] = await Promise.all([
      donorsCollection.find().sort({ createdAt: -1 }).toArray(),
      patientsCollection.find().sort({ createdAt: -1 }).toArray(),
      requestsCollection.find().sort({ updatedAt: -1 }).toArray(),
      hospitalsCollection.find().sort({ name: 1 }).toArray(),
      inventoryCollection.find().sort({ hospital: 1, organType: 1 }).toArray(),
    ]);

    return NextResponse.json({
      donors: donors.map(normalizeRecord),
      patients: patients.map(normalizeRecord),
      requests: requests.map(normalizeRecord),
      hospitals: hospitals.map(normalizeRecord),
      inventory: inventory.map(normalizeRecord),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load the dashboard.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

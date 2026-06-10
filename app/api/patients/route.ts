import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { patientSchema } from "@/lib/organ-data";

export async function POST(request: Request) {
  try {
    const payload = patientSchema.parse(await request.json());
    const database = await getDatabase();
    const now = new Date().toISOString();

    const patientResult = await database.collection("patients").insertOne({
      ...payload,
      createdAt: now,
    });

    const requestResult = await database.collection("requests").insertOne({
      patientName: payload.fullName,
      organType: payload.organNeeded,
      hospital: payload.hospital,
      doctor: payload.doctor,
      priority: payload.urgency,
      status: "submitted",
      coordinator: "Admin Desk A",
      donorStatus: "pending",
      updatedAt: now,
    });

    return NextResponse.json(
      {
        patient: {
          id: patientResult.insertedId.toString(),
          ...payload,
          createdAt: now,
        },
        request: {
          id: requestResult.insertedId.toString(),
          patientName: payload.fullName,
          organType: payload.organNeeded,
          hospital: payload.hospital,
          doctor: payload.doctor,
          priority: payload.urgency,
          status: "submitted",
          coordinator: "Admin Desk A",
          donorStatus: "pending",
          updatedAt: now,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register patient.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

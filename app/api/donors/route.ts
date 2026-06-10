import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { donorSchema } from "@/lib/organ-data";

export async function POST(request: Request) {
  try {
    const payload = donorSchema.parse(await request.json());
    const database = await getDatabase();
    const now = new Date().toISOString();

    const result = await database.collection("donors").insertOne({
      ...payload,
      createdAt: now,
    });

    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        ...payload,
        createdAt: now,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register donor.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { userSignupSchema } from "@/lib/organ-data";

export async function POST(request: Request) {
  try {
    const payload = userSignupSchema.parse(await request.json());
    const database = await getDatabase();
    
    // Check if user already exists
    const existingUser = await database.collection("users").findOne({ email: payload.email });
    if (existingUser) {
      return NextResponse.json({ message: "Email already in use." }, { status: 409 });
    }

    const now = new Date().toISOString();

    const result = await database.collection("users").insertOne({
      ...payload,
      createdAt: now,
    });

    return NextResponse.json(
      {
        id: result.insertedId.toString(),
        name: payload.name,
        email: payload.email,
        role: payload.role,
        createdAt: now,
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register user.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

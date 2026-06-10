import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { userLoginSchema } from "@/lib/organ-data";

export async function POST(request: Request) {
  try {
    const payload = userLoginSchema.parse(await request.json());
    const database = await getDatabase();
    const usersCollection = database.collection("users");
    
    // Seed admin if no users exist
    const count = await usersCollection.countDocuments();
    if (count === 0) {
      await usersCollection.insertOne({
        name: "Admin",
        email: "admin",
        password: "admin@123",
        role: "System Admin",
        createdAt: new Date().toISOString()
      });
    }

    const user = await usersCollection.findOne({ 
      email: payload.email, 
      password: payload.password 
    });

    if (!user) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    return NextResponse.json(
      {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      { status: 200 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to login.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

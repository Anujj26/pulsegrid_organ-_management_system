import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { requestUpdateSchema } from "@/lib/organ-data";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid request id." }, { status: 400 });
    }

    const payload = requestUpdateSchema.parse(await request.json());
    const database = await getDatabase();
    const collection = database.collection("requests");
    const now = new Date().toISOString();

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...payload,
          updatedAt: now,
        },
      },
      { returnDocument: "after" },
    );

    if (!result) {
      return NextResponse.json({ message: "Request not found." }, { status: 404 });
    }

    const { _id, ...record } = result;

    return NextResponse.json({
      id: _id.toString(),
      ...record,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update request.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

import { and, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { cities, states } from "@/db/schema";

export async function GET(request: NextRequest) {
  const stateId = Number(request.nextUrl.searchParams.get("stateId"));
  if (!Number.isSafeInteger(stateId) || stateId < 1) {
    return NextResponse.json({ error: "Choose a valid state." }, { status: 400 });
  }

  try {
    const locations = await getDb()
      .select({ id: cities.id, name: cities.name })
      .from(cities)
      .innerJoin(states, eq(states.id, cities.stateId))
      .where(and(eq(cities.stateId, stateId), eq(states.id, stateId)))
      .orderBy(asc(cities.name));
    return NextResponse.json({ locations });
  } catch (error) {
    console.error("Could not load cities:", error);
    return NextResponse.json({ error: "Could not load cities right now." }, { status: 503 });
  }
}

import { and, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { countries, states } from "@/db/schema";

export async function GET(request: NextRequest) {
  const countryId = Number(request.nextUrl.searchParams.get("countryId"));
  if (!Number.isSafeInteger(countryId) || countryId < 1) {
    return NextResponse.json({ error: "Choose a valid country." }, { status: 400 });
  }

  try {
    const locations = await getDb()
      .select({ id: states.id, name: states.name })
      .from(states)
      .innerJoin(countries, eq(countries.id, states.countryId))
      .where(and(eq(states.countryId, countryId), eq(countries.id, countryId)))
      .orderBy(asc(states.name));
    return NextResponse.json({ locations });
  } catch (error) {
    console.error("Could not load states:", error);
    return NextResponse.json({ error: "Could not load states right now." }, { status: 503 });
  }
}

import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { countries } from "@/db/schema";

export async function GET() {
  try {
    const locations = await getDb()
      .select({ id: countries.id, name: countries.name })
      .from(countries)
      .orderBy(asc(countries.name));
    return NextResponse.json({ locations });
  } catch (error) {
    console.error("Could not load countries:", error);
    return NextResponse.json({ error: "Could not load countries right now." }, { status: 503 });
  }
}

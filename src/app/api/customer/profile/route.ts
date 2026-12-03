import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { customers } from "@/db/schema";
import { readSession, SESSION_COOKIE } from "@/lib/otp";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

export async function GET(request: NextRequest) {
  let phone: string | null;
  try {
    phone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session:", error);
    return NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 });
  }
  if (!phone) {
    return NextResponse.json({ error: "Sign in to view your profile." }, { status: 401 });
  }

  try {
    const [customer] = await getDb()
      .select({ name: customers.name })
      .from(customers)
      .where(eq(customers.phone, `+91${phone}`))
      .limit(1);
    if (!customer) {
      return NextResponse.json({ error: "Your account could not be found." }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        name: customer.name ?? "",
      },
    });
  } catch (error) {
    console.error("Could not load customer profile:", error);
    return NextResponse.json({ error: "Could not load your profile right now." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  let phone: string | null;
  try {
    phone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session:", error);
    return NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 });
  }
  if (!phone) {
    return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });
  }

  let input: z.infer<typeof profileSchema>;
  try {
    input = profileSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Enter a name of at least 2 characters." }, { status: 400 });
  }

  try {
    const db = getDb();
    const databasePhone = `+91${phone}`;
    await db
      .update(customers)
      .set({ name: input.name })
      .where(eq(customers.phone, databasePhone));

    const [customer] = await db
      .select({ name: customers.name })
      .from(customers)
      .where(eq(customers.phone, databasePhone))
      .limit(1);
    if (!customer) {
      return NextResponse.json({ error: "Your account could not be found." }, { status: 404 });
    }
    if (customer.name !== input.name) {
      console.error("Customer profile update did not persist.");
      return NextResponse.json({ error: "Could not save your profile right now." }, { status: 503 });
    }

    return NextResponse.json({ profile: { name: customer.name } });
  } catch (error) {
    console.error("Could not update customer profile:", error);
    return NextResponse.json({ error: "Could not save your profile right now." }, { status: 503 });
  }
}

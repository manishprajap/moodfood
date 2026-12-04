import { and, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import {
  customerAddresses,
  customers,
} from "@/db/schema";
import { readSession, SESSION_COOKIE } from "@/lib/otp";

const addressSchema = z.object({
  label: z.string().trim().min(1).max(50),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200).default(""),
});

const addressIdSchema = z.object({ addressId: z.number().int().positive() });

type CustomerResult = { ok: true; customerId: number } | { ok: false; response: NextResponse };

async function getCustomerId(request: NextRequest): Promise<CustomerResult> {
  let phone: string | null;
  try {
    phone = readSession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch (error) {
    console.error("Could not verify customer session:", error);
    return {
      ok: false,
      response: NextResponse.json({ error: "Could not verify your sign-in." }, { status: 503 }),
    };
  }
  if (!phone) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Sign in to manage delivery addresses." }, { status: 401 }),
    };
  }

  try {
    const [customer] = await getDb()
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.phone, `+91${phone}`))
      .limit(1);
    if (!customer) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Your account could not be found." }, { status: 404 }),
      };
    }
    return { ok: true, customerId: customer.id };
  } catch (error) {
    console.error("Could not find customer for delivery addresses:", error);
    return {
      ok: false,
      response: NextResponse.json({ error: "Could not load your account right now." }, { status: 503 }),
    };
  }
}

async function listAddresses(customerId: number) {
  const rows = await getDb()
    .select({
      id: customerAddresses.id,
      label: customerAddresses.label,
      addressLine1: customerAddresses.addressLine1,
      addressLine2: customerAddresses.addressLine2,
      isDefault: customerAddresses.isDefault,
    })
    .from(customerAddresses)
    .where(eq(customerAddresses.customerId, customerId))
    .orderBy(asc(customerAddresses.id));

  return rows.map((address) => {
    const addressLine2 = address.addressLine2 ?? "";
    return {
      ...address,
      addressLine2,
      formattedAddress: [address.addressLine1, addressLine2].filter(Boolean).join(", "),
    };
  });
}

export async function GET(request: NextRequest) {
  const customer = await getCustomerId(request);
  if (!customer.ok) return customer.response;

  try {
    return NextResponse.json({ addresses: await listAddresses(customer.customerId) });
  } catch (error) {
    console.error("Could not load customer addresses:", error);
    return NextResponse.json({ error: "Could not load your delivery addresses right now." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const customer = await getCustomerId(request);
  if (!customer.ok) return customer.response;

  let input: z.infer<typeof addressSchema>;
  try {
    input = addressSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Enter a valid address." }, { status: 400 });
  }

  try {
    const db = getDb();
    const existing = await db
      .select({ id: customerAddresses.id })
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customer.customerId))
      .limit(1);
    const isDefault = existing.length === 0;
    const [insertResult] = await db.transaction(async (transaction) => {
      if (isDefault) {
        await transaction
          .update(customerAddresses)
          .set({ isDefault: false })
          .where(eq(customerAddresses.customerId, customer.customerId));
      }
      return transaction.insert(customerAddresses).values({
        customerId: customer.customerId,
        label: input.label,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2 || null,
        isDefault,
      });
    });

    const addresses = await listAddresses(customer.customerId);
    const address = addresses.find((item) => item.id === Number(insertResult.insertId));
    if (!address) {
      return NextResponse.json({ error: "The address was saved but could not be loaded." }, { status: 503 });
    }
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("Could not save customer address:", error);
    return NextResponse.json({ error: "Could not save your delivery address right now." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  const customer = await getCustomerId(request);
  if (!customer.ok) return customer.response;

  let input: z.infer<typeof addressIdSchema>;
  try {
    input = addressIdSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a valid saved address." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [address] = await db
      .select({ id: customerAddresses.id })
      .from(customerAddresses)
      .where(and(eq(customerAddresses.id, input.addressId), eq(customerAddresses.customerId, customer.customerId)))
      .limit(1);
    if (!address) {
      return NextResponse.json({ error: "The selected address could not be found." }, { status: 404 });
    }

    await db.transaction(async (transaction) => {
      await transaction
        .update(customerAddresses)
        .set({ isDefault: false })
        .where(eq(customerAddresses.customerId, customer.customerId));
      await transaction
        .update(customerAddresses)
        .set({ isDefault: true })
        .where(eq(customerAddresses.id, input.addressId));
    });

    return NextResponse.json({ addresses: await listAddresses(customer.customerId) });
  } catch (error) {
    console.error("Could not set default customer address:", error);
    return NextResponse.json({ error: "Could not update your default address right now." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const customer = await getCustomerId(request);
  if (!customer.ok) return customer.response;

  let input: z.infer<typeof addressIdSchema>;
  try {
    input = addressIdSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Choose a valid saved address." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [address] = await db
      .select({ id: customerAddresses.id, isDefault: customerAddresses.isDefault })
      .from(customerAddresses)
      .where(and(eq(customerAddresses.id, input.addressId), eq(customerAddresses.customerId, customer.customerId)))
      .limit(1);
    if (!address) {
      return NextResponse.json({ error: "The selected address could not be found." }, { status: 404 });
    }

    await db.transaction(async (transaction) => {
      await transaction
        .delete(customerAddresses)
        .where(and(eq(customerAddresses.id, input.addressId), eq(customerAddresses.customerId, customer.customerId)));

      if (address.isDefault) {
        const [nextAddress] = await transaction
          .select({ id: customerAddresses.id })
          .from(customerAddresses)
          .where(eq(customerAddresses.customerId, customer.customerId))
          .orderBy(asc(customerAddresses.id))
          .limit(1);
        if (nextAddress) {
          await transaction
            .update(customerAddresses)
            .set({ isDefault: true })
            .where(eq(customerAddresses.id, nextAddress.id));
        }
      }
    });

    return NextResponse.json({ addresses: await listAddresses(customer.customerId) });
  } catch (error) {
    console.error("Could not delete customer address:", error);
    return NextResponse.json({ error: "Could not delete your delivery address right now." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { createCustomer, findCustomer } from "@/lib/customers";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; phone?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ message: "Please enter your full name." }, { status: 400 });
  }
  if (!emailPattern.test(email)) {
    return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
  }
  if (!/^[0-9]{10}$/.test(phone)) {
    return NextResponse.json({ message: "Please enter a 10-digit mobile number." }, { status: 400 });
  }

  const databasePhone = `+91${phone}`;
  try {
    const existing = await findCustomer({ phone: databasePhone, email });
    if (existing) {
      const field = existing.phone === databasePhone ? "mobile number" : "email";
      return NextResponse.json(
        { message: `An account with this ${field} already exists. Please log in.` },
        { status: 409 },
      );
    }

    const customer = await createCustomer({ name, email, phone: databasePhone });
    return NextResponse.json(
      { message: "Registration successful.", customer: { id: customer.id, name: customer.name } },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      const existing = await findCustomer({ phone: databasePhone, email });
      const field = existing?.phone === databasePhone ? "mobile number" : "email";
      return NextResponse.json(
        { message: `An account with this ${field} already exists. Please log in.` },
        { status: 409 },
      );
    }
    console.error("Could not register customer:", error);
    return NextResponse.json(
      { message: "Could not create your account. Please try again." },
      { status: 503 },
    );
  }
}
import { eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import { customers } from "@/db/schema";

export type Customer = {
  id: number;
  name: string | null;
  email: string | null;
  phone: string;
  createdAt: string;
};

export async function findCustomer(query: { phone?: string; email?: string }): Promise<Customer | null> {
  const conditions = [];
  if (query.phone) conditions.push(eq(customers.phone, query.phone));
  if (query.email) conditions.push(eq(customers.email, query.email));
  if (conditions.length === 0) return null;

  const [customer] = await getDb()
    .select()
    .from(customers)
    .where(conditions.length === 1 ? conditions[0] : or(...conditions))
    .limit(1);

  return customer ? { ...customer, createdAt: customer.createdAt.toISOString() } : null;
}

export async function createCustomer(input: { name: string; email: string; phone: string }): Promise<Customer> {
  const db = getDb();
  await db.insert(customers).values(input);
  const customer = await findCustomer({ phone: input.phone });
  if (!customer) throw new Error("Customer registration was not persisted.");
  return customer;
}

export async function isPhoneRegistered(phone: string): Promise<boolean> {
  return (await findCustomer({ phone })) !== null;
}
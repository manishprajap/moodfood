import type { Metadata } from "next";
import { BulkOrder } from "@/components/storefront/sections/BulkOrder";
import { Products } from "@/components/storefront/sections/Products";

export const metadata: Metadata = { title: "Our Products — Mood Food" };

export default function ProductsPage() {
  return (
    <>
      <Products />
      <BulkOrder />
    </>
  );
}
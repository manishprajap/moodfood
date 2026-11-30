import type { Metadata } from "next";
import { Cuisines } from "@/components/storefront/sections/Cuisines";

export const metadata: Metadata = { title: "Cuisines — Mood Food" };

export default function CuisinesPage() {
  return <Cuisines />;
}
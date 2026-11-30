import type { Metadata } from "next";
import { About } from "@/components/storefront/sections/About";

export const metadata: Metadata = { title: "About Us — Mood Food" };

export default function AboutPage() {
  return <About />;
}
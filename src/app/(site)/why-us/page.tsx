import type { Metadata } from "next";
import { WhyUs } from "@/components/storefront/sections/WhyUs";

export const metadata: Metadata = { title: "Why Us — Mood Food" };

export default function WhyUsPage() {
  return <WhyUs />;
}
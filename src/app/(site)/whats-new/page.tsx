import type { Metadata } from "next";
import { WhatsNew } from "@/components/storefront/sections/WhatsNew";

export const metadata: Metadata = { title: "What's New — Mood Food" };

export default function WhatsNewPage() {
  return <WhatsNew />;
}
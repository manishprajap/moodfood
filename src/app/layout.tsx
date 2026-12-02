import type { Metadata } from "next";
import {
  Cinzel,
  Cinzel_Decorative,
  Libre_Caslon_Text,
  Pinyon_Script,
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
});

const cinzelDecorative = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-cinzel-decorative",
  display: "swap",
});

const libreCaslon = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-caslon",
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-pinyon",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mood Food — Quick food for easy life",
  description:
    "Small-batch marinades, kebabs and curries for the moments you want really good food, without all the prep.",
  applicationName: "Mood Food",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  icons: {
    icon: "/brand/mood-food-logo-new.png",
    apple: "/brand/mood-food-logo-new.png",
  },
  openGraph: {
    title: "Mood Food — Quick food for easy life",
    description: "Marinades, kebabs and curries, made for your kind of mood.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${cinzel.variable} ${cinzelDecorative.variable} ${libreCaslon.variable} ${pinyonScript.variable}`}>{children}</body>
    </html>
  );
}

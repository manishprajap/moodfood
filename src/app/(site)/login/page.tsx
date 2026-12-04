"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStorefront } from "@/components/storefront/context";

export default function LoginPage() {
  const router = useRouter();
  const { signedInPhone, accountOpen, setAccountOpen } = useStorefront();

  // Already signed in (or just finished signing in): leave the login page
  useEffect(() => {
    if (signedInPhone) router.replace("/");
  }, [signedInPhone, router]);

  // Open the mobile + OTP dialog as soon as the page loads
  useEffect(() => {
    if (!signedInPhone) setAccountOpen(true);
  }, [signedInPhone, setAccountOpen]);

  return (
    <section className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="w-full max-w-[440px] rounded-[24px] bg-white p-6 text-center shadow-2xl sm:p-8">
        <h1 className="serif text-3xl">Log in</h1>
        <p className="mt-2 text-sm leading-6 text-[#766b7d]">
          Use your registered mobile number to receive an OTP.
        </p>
        {!accountOpen && (
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="mt-6 w-full rounded-full bg-[#712a82] py-3.5 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
          >
            Log in with mobile number
          </button>
        )}
        <p className="mt-5 text-xs text-[#766b7d]">
          New here?{" "}
          <Link href="/register" className="font-bold text-[#712a82] hover:underline">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
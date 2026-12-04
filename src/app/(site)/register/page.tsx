"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { api } from "@/lib/storefront-api";
import { showError } from "@/lib/swal";
import { CUSTOMER_REGISTRATION_COMPLETE_EVENT } from "@/components/storefront/context";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      await showError("Name required", "Please enter your full name.");
      return;
    }
    if (!emailPattern.test(cleanEmail)) {
      await showError("Invalid email", "Please enter a valid email address.");
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      await showError("Invalid mobile number", "Please enter a 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await api.registerCustomer({ name: cleanName, email: cleanEmail, phone });
      if (!ok) {
        await showError("Registration failed", data.message || "Could not create your account. Please try again.");
        return;
      }

      let otpSent = false;
      let demoOtp = "";
      try {
        const otpResult = await api.sendOtp(phone);
        otpSent = otpResult.ok;
        demoOtp = otpResult.ok && otpResult.data.demoOtp ? String(otpResult.data.demoOtp) : "";
        if (!otpResult.ok) {
          await showError("Registration successful", otpResult.data.message || "Please request an OTP to continue.");
        }
      } catch {
        await showError("Registration successful", "Your account was created, but we couldn't start OTP verification. Please request a code.");
      }

      window.dispatchEvent(
        new CustomEvent(CUSTOMER_REGISTRATION_COMPLETE_EVENT, {
          detail: { phone, otpSent, demoOtp },
        }),
      );
      router.push("/login");
    } catch {
      await showError("Connection error", "Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-xl border border-[#e9e1ef] bg-white px-3 py-3 text-sm outline-none transition focus:border-[#712a82] focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]";

  return (
    <div
      className="anim-fade-in fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#35153b]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-dialog-title"
    >
      <div className="anim-pop-in relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-[420px] overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label="Close registration"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#e9e1ef] transition hover:rotate-90"
        >
          <X size={16} />
        </button>
        <span className="anim-float grid h-12 w-12 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]">
          <ShoppingBag size={20} />
        </span>
        <h1 id="register-dialog-title" className="serif mt-5 text-2xl">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-[#766b7d]">
          Tell us a little about yourself. You will log in with your mobile number and an OTP.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="mb-2 block text-xs font-bold text-[#51465a]">Full name</label>
            <input id="reg-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={input} />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-2 block text-xs font-bold text-[#51465a]">Email</label>
            <input id="reg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={input} />
          </div>

          <div>
            <label htmlFor="reg-phone" className="mb-2 block text-xs font-bold text-[#51465a]">Mobile number</label>
            <div className="flex overflow-hidden rounded-xl border border-[#e9e1ef] bg-white transition focus-within:border-[#712a82] focus-within:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]">
              <span className="grid place-items-center border-r border-[#e9e1ef] px-3 text-xs font-semibold text-[#766b7d]">+91</span>
              <input id="reg-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} required value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="10-digit number" className="min-w-0 flex-1 px-3 py-3 text-sm outline-none" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-shine mt-2 w-full rounded-full bg-[#712a82] py-3.5 text-xs font-extrabold text-white transition hover:bg-[#54205c] active:scale-[0.98] disabled:opacity-60">
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#766b7d]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#712a82] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
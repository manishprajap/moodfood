"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import {
  CUSTOMER_REGISTRATION_COMPLETE_EVENT,
  CUSTOMER_SIGNED_IN_EVENT,
  CUSTOMER_SIGN_IN_CANCELLED_EVENT,
  useStorefront,
} from "./context";
import { localizeServerMessage } from "./i18n";
import { api } from "@/lib/storefront-api";
import { showError, showSuccess } from "@/lib/swal";

export function AccountDialog() {
  const { t, language, accountOpen, setAccountOpen, signedInPhone, setSignedInPhone } = useStorefront();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function handleRegistrationComplete(event: Event) {
      const { phone: registeredPhone, otpSent, demoOtp } = (event as CustomEvent<{
        phone?: unknown;
        otpSent?: unknown;
        demoOtp?: unknown;
      }>).detail;
      if (typeof registeredPhone !== "string" || !/^[0-9]{10}$/.test(registeredPhone)) return;

      setPhone(registeredPhone);
      setCode("");
      const developmentCode = typeof demoOtp === "string" && /^[0-9]{4}$/.test(demoOtp) ? demoOtp : "";
      setDemoOtp(developmentCode);
      setSent(otpSent === true);
      setMessage(
        otpSent === true
          ? developmentCode
            ? t.accountDialog.developmentOtp
            : t.accountDialog.checkPhone
          : "",
      );
    }

    window.addEventListener(CUSTOMER_REGISTRATION_COMPLETE_EVENT, handleRegistrationComplete);
    return () => window.removeEventListener(CUSTOMER_REGISTRATION_COMPLETE_EVENT, handleRegistrationComplete);
  }, [t.accountDialog.checkPhone, t.accountDialog.developmentOtp]);

  if (!accountOpen) return null;

  function close() {
    setAccountOpen(false);
    setMessage("");
    setCode("");
    setDemoOtp("");
    setSent(false);
    window.dispatchEvent(new Event(CUSTOMER_SIGN_IN_CANCELLED_EVENT));
  }

  async function requestOtp(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setLoading(true);
    setMessage("");
    setCode("");
    setDemoOtp("");
    try {
      const { ok, data } = await api.sendOtp(phone);
      setSent(ok);
      // The development OTP is kept separate so it can be highlighted
      setDemoOtp(ok && data.demoOtp ? String(data.demoOtp) : "");

      if (ok) {
        setMessage(data.demoOtp ? t.accountDialog.developmentOtp : t.accountDialog.checkPhone);
      } else {
        const errorText = data.message ? localizeServerMessage(data.message, language) : t.accountDialog.sendError;
        setMessage(errorText);
        void showError("Could not send OTP", errorText);
      }
    } catch {
      setSent(false);
      setMessage(t.accountDialog.connectionError);
      void showError("Connection error", t.accountDialog.connectionError);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const { ok, data } = await api.verifyOtp(phone, code);
      if (ok && data.verified) {
        const successText = data.message ? localizeServerMessage(data.message, language) : t.accountDialog.signedInMessage;
        setSignedInPhone(phone);
        window.dispatchEvent(new Event(CUSTOMER_SIGNED_IN_EVENT));
        setSent(false);
        setCode("");
        setDemoOtp("");
        setMessage(successText);
        void showSuccess("Signed in successfully", successText);
      } else {
        const errorText = data.message ? localizeServerMessage(data.message, language) : t.accountDialog.invalidCode;
        setMessage(errorText);
        void showError("Verification failed", errorText);
      }
    } catch {
      setMessage(t.accountDialog.verifyError);
      void showError("Verification error", t.accountDialog.verifyError);
    } finally {
      setLoading(false);
    }
  }

  const primary = "btn-shine mt-4 w-full rounded-full bg-[#712a82] py-3.5 text-xs font-extrabold text-white transition hover:bg-[#54205c] active:scale-[0.98] disabled:opacity-60";

  return (
    <div className="anim-fade-in fixed inset-0 z-[60] grid place-items-center bg-[#35153b]/55 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
      <div className="anim-pop-in relative w-full max-w-[420px] rounded-[24px] bg-[#fff] p-6 shadow-2xl sm:p-8">
        <button type="button" onClick={close} aria-label={t.aria.closeSignIn} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#e9e1ef] transition hover:rotate-90"><X size={16} /></button>
        <span className="anim-float grid h-12 w-12 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]"><ShoppingBag size={20} /></span>

        {signedInPhone ? (
          <>
            <h4 id="account-dialog-title" className="serif mt-5 text-3xl">{t.accountDialog.signedIn}</h4>
            <p className="mt-2 text-sm leading-6 text-[#766b7d]">{t.accountDialog.signedInAs} +91 {signedInPhone}.</p>
            <button type="button" onClick={close} className={primary.replace("mt-4", "mt-6")}>{t.accountDialog.continue}</button>
          </>
        ) : (
          <>
            <h4 id="account-dialog-title" className="serif mt-5 text-3xl">{t.accountDialog.welcome}</h4>
            <p className="mt-2 text-sm leading-6 text-[#766b7d]">
              {sent ? t.accountDialog.enterCode.replace("{phone}", phone) : t.accountDialog.signInDescription}
            </p>

            {!sent ? (
              <form onSubmit={requestOtp} className="anim-fade-up mt-6">
                <label htmlFor="mobile" className="mb-2 block text-xs font-bold text-[#51465a]">{t.accountDialog.mobile}</label>
                <div className="flex overflow-hidden rounded-xl border border-[#e9e1ef] bg-white transition focus-within:border-[#712a82] focus-within:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]">
                  <span className="grid place-items-center border-r border-[#e9e1ef] px-3 text-xs font-semibold text-[#766b7d]">+91</span>
                  <input id="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} required value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder={t.accountDialog.mobilePlaceholder} className="min-w-0 flex-1 px-3 py-3 text-sm outline-none" />
                </div>
                <button type="submit" disabled={loading} className={primary}>{loading ? t.accountDialog.sending : t.accountDialog.sendCode}</button>
                {message && <p role="status" className="anim-fade-up mt-3 rounded-xl bg-[#f9f6fb] p-3 text-xs leading-5 text-[#51465a]">{message}</p>}
                <p className="mt-4 text-center text-[10px] leading-4 text-[#766b7d]">{t.accountDialog.codeAgreement}</p>

                {/* Register link for customers without an account */}
                <p className="mt-4 border-t border-[#e9e1ef] pt-4 text-center text-xs text-[#766b7d]">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    onClick={() => setAccountOpen(false)}
                    className="font-bold text-[#712a82] hover:underline"
                  >
                    Register here
                  </Link>
                </p>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="anim-fade-up mt-2">
                {message && (
                  <div role="status" className=" rounded-xl bg-[#f9f6fb] p-3 text-xs leading-5 text-[#51465a]">
                    <p>{message}
                    {demoOtp && (
                      // Highlighted development OTP; tap it to fill the code field
                      <button
                        type="button"
                        onClick={() => setCode(demoOtp)}
                        aria-label={`${t.accountDialog.developmentOtp} ${demoOtp}`}
                        className="text-sm font-extrabold text-[#712a82] transition hover:bg-[#ffefbd]"
                      >
                        {demoOtp}
                      </button>
                    )}</p>
                  </div>
                )}
                <label htmlFor="otp" className="mb-2 block text-xs font-bold text-[#51465a]">{t.accountDialog.codeLabel}</label>
                <input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="1234" className="w-full rounded-xl border border-[#e9e1ef] bg-white px-3 py-3 text-center text-lg font-bold tracking-[0.5em] outline-none transition focus:border-[#712a82] focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]" />
                <button type="submit" disabled={loading || code.length !== 4} className={primary}>{loading ? t.accountDialog.verifying : t.accountDialog.verify}</button>
                <div className="mt-4 flex items-center justify-between text-[11px] font-bold text-[#712a82]">
                  <button type="button" onClick={() => { setSent(false); setCode(""); setDemoOtp(""); setMessage(""); }}>{t.accountDialog.changeNumber}</button>
                  <button type="button" disabled={loading} onClick={() => void requestOtp()}>{t.accountDialog.resendCode}</button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
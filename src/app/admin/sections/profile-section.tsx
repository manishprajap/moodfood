"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  UserRound,
  LockKeyhole,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Mail,
  Fingerprint,
  KeyRound,
  ArrowRight,
} from "lucide-react";
import type { ProfileTab } from "../types";

type AdminProfile = {
  id: number;
  email: string;
};

type ProfileSectionProps = {
  initialTab?: ProfileTab;
  onSessionExpired?: () => void | Promise<void>;
};

export default function ProfileSection({
  initialTab = "profile",
  onSessionExpired,
}: ProfileSectionProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Keep the latest callback without re-running the profile fetch on every parent render
  const sessionExpiredRef = useRef(onSessionExpired);
  useEffect(() => {
    sessionExpiredRef.current = onSessionExpired;
  }, [onSessionExpired]);

  // Load admin profile
  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          credentials: "include",
          cache: "no-store",
        });

        if (response.status === 401) {
          // AdminPage shows the login screen when signed out
          await sessionExpiredRef.current?.();
          return;
        }

        const data = await response.json();

        if (cancelled) return;

        if (response.ok && data.success) {
          setProfile(data.admin);
        } else {
          setError(data.message || "Unable to load profile.");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to connect to server.");
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  // Tab switching is local state only (no router, no URL changes)
  function changeTab(tab: ProfileTab) {
    setActiveTab(tab);
    setError("");
    setSuccess("");
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (currentPassword.trim() === "") {
      setError("Please enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      if (response.status === 401) {
        await sessionExpiredRef.current?.();
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to change password.");
        return;
      }

      setSuccess(data.message || "Password changed successfully.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch {
      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className="flex min-h-[220px] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#77756c]">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#e5dfd3] border-t-[#d95720]" />
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#b0714f]">
            Account Management
          </p>

          <h2 className="text-2xl font-extrabold tracking-tight text-[#28271f] sm:text-[28px]">
            My Profile
          </h2>

          <p className="mt-1 text-sm text-[#858176]">
            Manage your account details and security.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#e2e7d7] bg-[#f3f6ec] px-3 py-1.5 text-xs font-semibold text-[#647448]">
          <ShieldCheck size={14} />
          Secure Admin Account
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex w-full rounded-xl border border-[#e8e4da] bg-white p-1 sm:w-auto">
        <button
          type="button"
          onClick={() => changeTab("profile")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === "profile"
              ? "bg-[#28271f] text-white shadow-sm"
              : "text-[#77756c] hover:bg-[#f7f5ef] hover:text-[#28271f]"
          }`}
        >
          <UserRound size={16} />
          Profile
        </button>

        <button
          type="button"
          onClick={() => changeTab("password")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition sm:flex-none ${
            activeTab === "password"
              ? "bg-[#28271f] text-white shadow-sm"
              : "text-[#77756c] hover:bg-[#f7f5ef] hover:text-[#28271f]"
          }`}
        >
          <LockKeyhole size={16} />
          Password
        </button>
      </div>

      {/* PROFILE TAB */}
      {activeTab === "profile" && (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          {/* Left identity card */}
          <div className="rounded-2xl border border-[#e8e4da] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4 lg:flex-col lg:items-start">
              <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#28271f] text-2xl font-bold text-white">
                A

                <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-[#7d9655]">
                  <CheckCircle2 size={11} />
                </span>
              </div>

              <div>
                <p className="text-base font-bold text-[#28271f]">
                  Administrator
                </p>

                <p className="mt-0.5 text-xs text-[#858176]">
                  Mood Food Admin
                </p>

                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#f1f5e9] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#647448]">
                  <ShieldCheck size={12} />
                  Admin
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-[#eeeae1] pt-4">
              <p className="text-xs leading-5 text-[#858176]">
                Your administrator account has access to manage the Mood Food dashboard.
              </p>
            </div>

            <button
              type="button"
              onClick={() => changeTab("password")}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e5dfd3] bg-[#faf9f6] px-3 py-2.5 text-xs font-semibold text-[#49473f] transition hover:border-[#28271f] hover:bg-white"
            >
              <LockKeyhole size={14} />
              Update Password
              <ArrowRight size={13} />
            </button>
          </div>

          {/* Account details */}
          <div className="rounded-2xl border border-[#e8e4da] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#eeeae1] px-5 py-4">
              <div>
                <h3 className="text-sm font-bold text-[#28271f]">
                  Account Information
                </h3>

                <p className="mt-0.5 text-xs text-[#858176]">
                  Your administrator details
                </p>
              </div>

              <UserRound size={18} className="text-[#a19d91]" />
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
              {/* ID */}
              <div className="rounded-xl border border-[#eeeae1] bg-[#faf9f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#858176]">
                  <Fingerprint size={15} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Administrator ID
                  </span>
                </div>

                <p className="text-sm font-bold text-[#28271f]">
                  #{profile?.id ?? "-"}
                </p>
              </div>

              {/* Email */}
              <div className="rounded-xl border border-[#eeeae1] bg-[#faf9f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#858176]">
                  <Mail size={15} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Email Address
                  </span>
                </div>

                <p className="break-all text-sm font-semibold text-[#28271f]">
                  {profile?.email ?? "-"}
                </p>
              </div>

              {/* Account status */}
              <div className="rounded-xl border border-[#eeeae1] bg-[#faf9f6] p-4">
                <div className="mb-2 flex items-center gap-2 text-[#858176]">
                  <CheckCircle2 size={15} />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Account Status
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#7d9655]" />
                  <p className="text-sm font-bold text-[#647448]">
                    Active
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PASSWORD TAB */}
      {activeTab === "password" && (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          {/* Security information */}
          <div className="rounded-2xl border border-[#e8e4da] bg-white p-5 shadow-sm">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#f1f5e9] text-[#647448]">
              <KeyRound size={20} />
            </div>

            <h3 className="mt-3 text-sm font-bold text-[#28271f]">
              Password Security
            </h3>

            <p className="mt-1.5 text-xs leading-5 text-[#858176]">
              Protect your administrator account by using a unique and strong password.
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                "Minimum 8 characters",
                "Use a unique password",
                "Never share your password",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2 text-xs text-[#646157]"
                >
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[#7d9655]"
                  />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Password form */}
          <div className="rounded-2xl border border-[#e8e4da] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-[#28271f]">
                Update Password
              </h3>

              <p className="mt-1 text-xs text-[#858176]">
                Enter your current password and choose a new one.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-3.5 py-3 text-xs text-green-700">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                {success}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <PasswordField
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
                visible={showCurrentPassword}
                onToggle={() => setShowCurrentPassword((previous) => !previous)}
                placeholder="Enter current password"
                autoComplete="current-password"
                disabled={loading}
              />

              <PasswordField
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                visible={showNewPassword}
                onToggle={() => setShowNewPassword((previous) => !previous)}
                placeholder="Enter new password"
                autoComplete="new-password"
                disabled={loading}
                minLength={8}
              />

              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                visible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((previous) => !previous)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                disabled={loading}
                minLength={8}
              />

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    setError("");
                    setSuccess("");
                  }}
                  disabled={loading}
                  className="rounded-xl border border-[#e5dfd3] px-4 py-2.5 text-xs font-semibold text-[#646157] transition hover:bg-[#faf9f6] disabled:opacity-50"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#28271f] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3b392f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={14} />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* Reusable password input */
function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  autoComplete,
  disabled,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  placeholder: string;
  autoComplete: string;
  disabled: boolean;
  minLength?: number;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[#49473f]">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[#e5dfd3] bg-[#fdfcf9] px-3.5 py-2.5 pr-10 text-sm text-[#28271f] outline-none transition placeholder:text-[#aaa69b] focus:border-[#77745e] focus:bg-white focus:ring-2 focus:ring-[#28271f]/5 disabled:opacity-50"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#858176] transition hover:text-[#28271f]"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}
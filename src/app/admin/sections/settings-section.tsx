"use client";

import {
  UserRound,
  LockKeyhole,
  ShieldCheck,
  ChevronRight,
  Settings,
  Fingerprint,
  Cookie,
  Clock3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { ProfileTab, Section } from "../types";

type AdminSettingsPageProps = {
  onNavigate: (section: Section, tab?: ProfileTab) => void;
};

export default function AdminSettingsPage({ onNavigate }: AdminSettingsPageProps) {
  const goProfile = () => onNavigate("Profile");
  const goPassword = () => onNavigate("Profile", "password");

  return (
    <main className="min-h-screen bg-[#f7f5ef] p-4 sm:p-5 lg:p-7">
      <div className="mx-auto max-w-5xl space-y-5">

        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#b0714f]">
              Account Management
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-[#28271f] sm:text-[28px]">
              Settings
            </h1>

            <p className="mt-1 text-sm text-[#858176]">
              Manage your administrator account and security.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#e2e7d7] bg-[#f3f6ec] px-3 py-1.5 text-xs font-semibold text-[#647448]">
            <ShieldCheck size={14} />
            Secure Admin Account
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-4 lg:grid-cols-2">

          {/* Account Management */}
          <div className="overflow-hidden rounded-2xl border border-[#e8e4da] bg-white shadow-sm">
            <div className="border-b border-[#eeeae1] px-5 py-4">
              <div className="flex items-center gap-2">
                <Settings size={17} className="text-[#b0714f]" />

                <h2 className="text-sm font-bold text-[#28271f]">
                  Account Management
                </h2>
              </div>

              <p className="mt-1 text-xs text-[#858176]">
                Manage your personal account settings.
              </p>
            </div>

            <div className="space-y-2 p-3">

              {/* Profile */}
              <button
                type="button"
                onClick={goProfile}
                className="group flex w-full items-center gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-[#e8e4da] hover:bg-[#faf9f6]"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f3f1e9] text-[#49473f] transition group-hover:bg-[#eae6dc]">
                  <UserRound size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[#28271f]">
                    Admin Profile
                  </h3>

                  <p className="mt-0.5 text-xs text-[#858176]">
                    View your account information and admin ID.
                  </p>
                </div>

                <ChevronRight
                  size={17}
                  className="shrink-0 text-[#a19d91] transition group-hover:translate-x-0.5 group-hover:text-[#28271f]"
                />
              </button>

              {/* Change Password */}
              <button
                type="button"
                onClick={goPassword}
                className="group flex w-full items-center gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-[#e8e4da] hover:bg-[#faf9f6]"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f1f5e9] text-[#647448] transition group-hover:bg-[#e8efdc]">
                  <LockKeyhole size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[#28271f]">
                    Change Password
                  </h3>

                  <p className="mt-0.5 text-xs text-[#858176]">
                    Update your password and account security.
                  </p>
                </div>

                <ChevronRight
                  size={17}
                  className="shrink-0 text-[#a19d91] transition group-hover:translate-x-0.5 group-hover:text-[#28271f]"
                />
              </button>
            </div>
          </div>

          {/* Security Status */}
          <div className="overflow-hidden rounded-2xl border border-[#e8e4da] bg-white shadow-sm">
            <div className="border-b border-[#eeeae1] px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={17} className="text-[#647448]" />

                <h2 className="text-sm font-bold text-[#28271f]">
                  Security Status
                </h2>
              </div>

              <p className="mt-1 text-xs text-[#858176]">
                Authentication and session protection.
              </p>
            </div>

            <div className="space-y-3 p-4">
              <SecurityItem
                icon={<Fingerprint size={16} />}
                label="Authentication"
                value="Secure"
                status
              />

              <SecurityItem
                icon={<Cookie size={16} />}
                label="Token Storage"
                value="HTTP-only Cookie"
              />

              <SecurityItem
                icon={<Clock3 size={16} />}
                label="Session Duration"
                value="12 Hours"
              />

              <SecurityItem
                icon={<ShieldCheck size={16} />}
                label="Browser Storage"
                value="Protected"
                status
              />
            </div>
          </div>
        </div>

        {/* Security Information */}
        <div className="rounded-2xl border border-[#e2e7d7] bg-[#f3f6ec] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#647448]">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-[#39452c]">
                Your account is protected
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#657253]">
                Your administrator session is protected using JWT
                authentication and HTTP-only cookies. Authentication
                tokens are not exposed through JavaScript localStorage.
              </p>

              <button
                type="button"
                onClick={goPassword}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#53663a] transition hover:text-[#28271f]"
              >
                Update your password
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid gap-3 sm:grid-cols-2">
          <QuickLink
            onClick={goProfile}
            icon={<UserRound size={17} />}
            title="View Profile"
            description="Review your admin account"
          />

          <QuickLink
            onClick={goPassword}
            icon={<LockKeyhole size={17} />}
            title="Change Password"
            description="Keep your account secure"
          />
        </div>
      </div>
    </main>
  );
}

/* Security item */
function SecurityItem({
  icon,
  label,
  value,
  status = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  status?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#eeeae1] bg-[#faf9f6] px-3 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-[#858176]">{icon}</span>

        <span className="truncate text-xs font-medium text-[#646157]">
          {label}
        </span>
      </div>

      <span
        className={`shrink-0 text-xs font-bold ${
          status ? "text-[#647448]" : "text-[#28271f]"
        }`}
      >
        {status && (
          <span className="mr-1.5 inline-flex align-middle">
            <CheckCircle2 size={13} />
          </span>
        )}
        {value}
      </span>
    </div>
  );
}

/* Quick link card */
function QuickLink({
  onClick,
  icon,
  title,
  description,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-[#e8e4da] bg-white p-4 text-left transition hover:border-[#c8c1b2] hover:shadow-sm"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f7f5ef] text-[#49473f] transition group-hover:bg-[#eeeae1]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-[#28271f]">
          {title}
        </h3>

        <p className="mt-0.5 text-xs text-[#858176]">
          {description}
        </p>
      </div>

      <ChevronRight
        size={16}
        className="shrink-0 text-[#a19d91] transition group-hover:translate-x-0.5"
      />
    </button>
  );
}
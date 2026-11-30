"use client";

import {
  ArrowUpRight,
  Menu,
  UserRound,
  Settings,
  LockKeyhole,
  LogOut,
  ChevronDown,
} from "lucide-react";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";

import type { ProfileTab, Section } from "./types";

type AdminHeaderProps = {
  section: Section;
  onOpenSidebar: () => void;
  onNavigateSection: (section: Section, tab?: ProfileTab) => void;
  onSignOut: () => void | Promise<void>;
};

export function AdminHeader({
  section,
  onOpenSidebar,
  onNavigateSection,
  onSignOut,
}: AdminHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Same state-based navigation the sidebar uses (no router, no URL changes)
  function navigateSection(nextSection: Section, tab?: ProfileTab) {
    setProfileOpen(false);
    onNavigateSection(nextSection, tab);
  }

  function navigateToPassword() {
    navigateSection("Profile", "password");
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setProfileOpen(false);

    try {
      // Same handler the sidebar uses; AdminPage then shows the login screen
      await onSignOut();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e8e4da] bg-[#f7f5ef]/95 px-5 backdrop-blur-md sm:px-8 lg:px-10">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="grid h-9 w-9 place-items-center rounded-lg border border-[#e1dccf] bg-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={17} />
        </button>

        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-[#a19d91]">
            Mood Food / {section}
          </p>

          <h1 className="mt-0.5 text-sm font-extrabold text-[#28271f]">
            {section}
          </h1>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-4">
       

        {/* Storefront */}
       
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="grid h-9 w-9 place-items-center rounded-full border border-[#e1dccf] bg-white text-[#77756c] transition hover:text-[#d95720]"
          title="Open storefront in a new tab"
          aria-label="Open storefront in a new tab"
        >
          <ArrowUpRight size={15} />
        </Link>

        {/* Profile menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-full border border-[#e1dccf] bg-white py-1 pl-1 pr-2 transition hover:bg-[#f5f3ec]"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#28271f] text-xs font-bold text-white">
              A
            </span>

            <span className="hidden text-left sm:block">
              <span className="block text-[11px] font-bold text-[#28271f]">
                Administrator
              </span>
              <span className="block text-[9px] text-[#8b887e]">
                Account
              </span>
            </span>

            <ChevronDown
              size={14}
              className={`text-[#77756c] transition-transform ${profileOpen ? "rotate-180" : ""
                }`}
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-2xl border border-[#e8e4da] bg-white shadow-xl"
            >
              {/* Dropdown heading */}
              <div className="border-b border-[#eeeae1] bg-[#f7f5ef] p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#28271f] text-sm font-bold text-white">
                    A
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#28271f]">
                      Administrator
                    </p>

                    <p className="text-xs text-[#8b887e]">
                      Manage your account
                    </p>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => navigateSection("Profile")}
                  role="menuitem"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[#49473f] transition hover:bg-[#f7f5ef]"
                >
                  <UserRound size={17} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={navigateToPassword}
                  role="menuitem"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[#49473f] transition hover:bg-[#f7f5ef]"
                >
                  <LockKeyhole size={17} />
                  <span>Change Password</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateSection("Settings")}
                  role="menuitem"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[#49473f] transition hover:bg-[#f7f5ef]"
                >
                  <Settings size={17} />
                  <span>Settings</span>
                </button>
              </div>

              {/* Logout */}
              <div className="border-t border-[#eeeae1] p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  role="menuitem"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  <span>{loggingOut ? "Logging out..." : "Logout"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
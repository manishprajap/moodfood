"use client";

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import AdminSidebar from "./admin-sidebar";
import { AdminHeader } from "./admin-header";
import type { ProfileTab, Section } from "./types";

type AdminLayoutProps = {
  section: Section;
  pendingOrders: number;
  onNavigateSection: (section: Section, tab?: ProfileTab) => void;
  onSignOut: () => void | Promise<void>;
  children: ReactNode;
};

export default function AdminLayout({
  section,
  pendingOrders,
  onNavigateSection,
  onSignOut,
  children,
}: AdminLayoutProps) {
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const navigate = useCallback(
    (next: Section, tab?: ProfileTab) => {
      setMobileSidebar(false);
      onNavigateSection(next, tab);
    },
    [onNavigateSection],
  );

  return (
    <main className="admin-workspace min-h-screen bg-[#f7f5ef] text-[#28271f]">
      <AdminSidebar
        section={section}
        open={mobileSidebar}
        pendingOrders={pendingOrders}
        onSelect={navigate}
        onClose={() => setMobileSidebar(false)}
        onSignOut={onSignOut}
      />

      <div className="min-h-screen lg:pl-[250px]">
        <AdminHeader
          section={section}
          onOpenSidebar={() => setMobileSidebar(true)}
          onNavigateSection={navigate}
          onSignOut={onSignOut}
        />
        <div className="mx-auto flex min-h-[calc(100vh-76px)] max-w-[1400px] flex-col px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          <div className="flex-1">{children}</div>
          <footer className="mt-8 border-t border-[#e8e4da] pt-5 text-center text-[10px] text-[#8b887e]">
            Mood Food · Admin workspace
          </footer>
        </div>
      </div>
    </main>
  );
}

"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "./admin-layout";
import CategoriesSection from "./sections/categories-section";
import OrdersSection from "./sections/orders-section";
import OverviewSection from "./sections/overview-section";
import ProductsSection from "./sections/products-section";
import PromotionsSection from "./sections/promotions-section";
import TransactionsSection from "./sections/transactions-section";
import WhatsNewSection from "./sections/whats-new-section";
import ProfileSection from "./sections/profile-section";
import SettingsSection from "./sections/settings-section";
import type {
  CategoryRecord,
  OrderRecord,
  ProductRecord,
  ProfileTab,
  PromotionRecord,
  Section,
  TransactionRecord,
} from "./types";
import { ErrorBanner } from "./ui";
import { ADMIN_SESSION_EXPIRED_EVENT, requestJson } from "./utils";
import { LoginScreen } from "./login-screen";
import WhyUsSection from "./sections/WhyUsSection";
import AboutUsSection from "./sections/AboutUsSection";
import FaqSection from "./sections/FaqSection";
import ReviewsSection from "./sections/reviews-section";

const VALID_SECTIONS: Section[] = [
  "Dashboard",
  "Products",
  "Categories",
  "Orders",
  "Reviews",
  "Transactions",
  "Promotions",
  "What's New",
  "Profile",
  "Settings",
  "Why Us",
  "About Us",
  "FAQ",
];

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [section, setSection] = useState<Section>("Dashboard");
  const [profileTab, setProfileTab] = useState<ProfileTab>("profile");

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Single navigation function used by the sidebar, header and settings page.
  const navigate = useCallback((next: Section, tab?: ProfileTab) => {
    setSection(next);
    if (next === "Profile") setProfileTab(tab ?? "profile");
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [productResult, categoryResult, orderResult, promotionResult, transactionResult] = await Promise.all([
        requestJson<{ products: ProductRecord[] }>("/api/admin/products"),
        requestJson<{ categories: CategoryRecord[] }>("/api/admin/categories"),
        requestJson<{ orders: OrderRecord[] }>("/api/admin/orders"),
        requestJson<{ promotions: PromotionRecord[] }>("/api/admin/promotions"),
        requestJson<{ transactions: TransactionRecord[] }>("/api/admin/transactions"),
      ]);
      setProducts(productResult.products);
      setCategories(categoryResult.categories);
      setOrders(orderResult.orders);
      setPromotions(promotionResult.promotions);
      setTransactions(transactionResult.transactions);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "The admin data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session")
      .then(async (response) => {
        const result = (await response.json()) as { authenticated: boolean };
        if (active) setAuthenticated(result.authenticated);
        if (result.authenticated && active) await loadAdminData();
      })
      .catch(() => {
        if (active) {
          setAuthenticated(false);
          setError("Could not reach the admin service.");
        }
      });
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  useEffect(() => {
    const handleExpiredSession = () => {
      setAuthenticated(false);
      setPassword("");
      setProducts([]);
      setCategories([]);
      setOrders([]);
      setPromotions([]);
      setTransactions([]);
      setError("Your admin session has expired. Please sign in again.");
    };

    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleExpiredSession);
    return () => window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleExpiredSession);
  }, []);

  // Optional: support deep links like /admin?section=Profile&tab=password
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("section") as Section | null;
    if (requested && VALID_SECTIONS.includes(requested)) {
      startTransition(() => navigate(requested, params.get("tab") === "password" ? "password" : undefined));
    }
  }, [navigate]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await requestJson("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setAuthenticated(true);
      setPassword("");
      await loadAdminData();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    } catch (logoutError) {
      console.error("Logout error:", logoutError);
    }
    setAuthenticated(false);
    setProducts([]);
    setCategories([]);
    setOrders([]);
    setPromotions([]);
    setTransactions([]);
    setSection("Dashboard");
    setProfileTab("profile");
  }

  const pendingOrders = orders.filter((order) => order.status === "pending").length;

  if (authenticated === null) {
    return (
      <main className="admin-workspace grid min-h-screen place-items-center bg-[#f7f5ef] text-sm text-[#747166]">
        <p>Opening your workspace…</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <LoginScreen
        email={email}
        password={password}
        loading={loading}
        error={error}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={signIn}
      />
    );
  }

  return (
    <AdminLayout section={section} pendingOrders={pendingOrders} onNavigateSection={navigate} onSignOut={signOut}>
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {section === "Dashboard" && (
        <OverviewSection
          products={products}
          orders={orders}
          promotions={promotions}
          loading={loading}
          onRefresh={loadAdminData}
          onNavigate={setSection}
          onAddProduct={() => router.push("/admin/products/new")}
        />
      )}

      {section === "Products" && (
        <ProductsSection
          products={products}
          loading={loading}
          setProducts={setProducts}
          setError={setError}
          onRefresh={loadAdminData}
        />
      )}

      {section === "Categories" && (
        <CategoriesSection categories={categories} products={products} setCategories={setCategories} setProducts={setProducts} setError={setError} />
      )}

      {section === "Orders" && <OrdersSection orders={orders} setOrders={setOrders} setError={setError} />}
      {section === "Reviews" && <ReviewsSection setError={setError} />}

      {section === "Transactions" && (
        <TransactionsSection transactions={transactions} loading={loading} onRefresh={loadAdminData} />
      )}

      {section === "Profile" && <ProfileSection key={profileTab} initialTab={profileTab} />}

      {section === "Settings" && <SettingsSection onNavigate={navigate} />}
      {section === "Why Us" && <WhyUsSection />}
      {section === "About Us" && <AboutUsSection />}
      {section === "FAQ" && <FaqSection />}
      {section === "Promotions" && (
        <PromotionsSection promotions={promotions} setPromotions={setPromotions} setError={setError} onCreated={loadAdminData} />
      )}

      {section === "What's New" && <WhatsNewSection setError={setError} />}
    </AdminLayout>
  );
}
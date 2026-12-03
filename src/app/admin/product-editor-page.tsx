"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminLayout from "./admin-layout";
import ProductDialog from "./dialogs/product-dialog";
import { PRODUCT_CUISINE_OPTIONS } from "./constants";
import type { CategoryRecord, ProductRecord, Section } from "./types";
import { requestJson } from "./utils";

export default function ProductEditorPage({ productId }: { productId?: string }) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [product, setProduct] = useState<ProductRecord | null>(null);
  const [badgeOptions, setBadgeOptions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [categoryResult, productResult] = await Promise.all([
          requestJson<{ categories: CategoryRecord[] }>("/api/admin/categories"),
          productId
            ? requestJson<{ products: ProductRecord[] }>("/api/admin/products")
            : Promise.resolve({ products: [] as ProductRecord[] }),
        ]);
        if (!active) return;

        setCategories(categoryResult.categories);
        const badges = [...new Set(
          productResult.products
            .map((item) => item.badge?.trim())
            .filter((badge): badge is string => Boolean(badge)),
        )];
        setBadgeOptions(badges);

        if (productId) {
          const selectedProduct = productResult.products.find((item) => item.id === Number(productId));
          if (!selectedProduct) {
            setLoadError("Product not found.");
            return;
          }
          setProduct(selectedProduct);
        }
      } catch (loadError) {
        if (active) {
          setLoadError(loadError instanceof Error ? loadError.message : "The product form could not be loaded.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [productId]);

  const backToProducts = () => router.push("/admin?section=Products");
  const refreshProducts = () =>
    window.location.assign(new URL("/admin?section=Products", window.location.origin).toString());

  function navigateSection(section: Section, tab?: "profile" | "password") {
    const query = new URLSearchParams({ section });
    if (tab) query.set("tab", tab);
    router.push(`/admin?${query.toString()}`);
  }

  async function signOut() {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    } catch (logoutError) {
      console.error("Logout error:", logoutError);
    }
    router.push("/admin");
  }

  return (
    <AdminLayout section="Products" pendingOrders={0} onNavigateSection={navigateSection} onSignOut={signOut}>
      {loading ? (
        <p className="text-sm text-[#747166]">Loading product form…</p>
      ) : loadError ? (
        <div className="rounded-xl border border-[#f1d5ca] bg-[#fbefeb] px-4 py-3.5 text-sm text-[#99452c]">
          <p role="alert">{loadError}</p>
          <Link href="/admin?section=Products" className="mt-3 inline-block font-bold hover:underline">Return to products</Link>
        </div>
      ) : (
        <ProductDialog
          key={product?.id ?? "new-product"}
          product={product}
          categories={categories}
          badgeOptions={badgeOptions}
          cuisineOptions={[...PRODUCT_CUISINE_OPTIONS]}
          error={error}
          setError={setError}
          onClose={backToProducts}
          onSaved={refreshProducts}
          presentation="page"
        />
      )}
    </AdminLayout>
  );
}

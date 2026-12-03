import { ProductDetailsPage } from "@/components/storefront/ProductDetailsPage";

export const instant = false;

export default async function ProductRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailsPage productId={id} />;
}

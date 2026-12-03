import { Suspense } from "react";
import ProductEditorPage from "../../../product-editor-page";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditProductPage({ params }: EditProductPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-[#747166]">Loading product form…</p>}>
      {params.then(({ id }) => <ProductEditorPage productId={id} />)}
    </Suspense>
  );
}

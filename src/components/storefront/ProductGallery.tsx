"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";

export function ProductGallery({ product }: { product: Product }) {
  const galleryImages = Array.isArray(product.galleryImages) ? product.galleryImages : [];
  const images = [...new Set(
    [product.image, ...galleryImages].filter(
      (image): image is string => typeof image === "string" && image.trim().length > 0,
    ),
  )];
  const [selectedImage, setSelectedImage] = useState(product.image);
  const activeImage = images.includes(selectedImage) ? selectedImage : images[0] ?? product.image;

  return (
    <div className="relative min-h-[300px] bg-[#f2eaf5] sm:min-h-[420px]">
      <div
        className="food-photo anim-kenburns absolute inset-0"
        role="img"
        aria-label={`${product.name} photo`}
        style={{ backgroundImage: `url('${activeImage}')` }}
      />
      {images.length > 1 && (
        <div className="absolute bottom-4 left-4 z-[1] flex gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedImage(image)}
              aria-label={`View ${product.name} photo ${index + 1}`}
              aria-pressed={activeImage === image}
              className={`h-12 w-12 rounded-lg border-2 bg-cover bg-center shadow ${activeImage === image ? "border-white" : "border-white/60 opacity-75"}`}
              style={{ backgroundImage: `url('${image}')` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Pencil,
  Plus,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

export type CmsField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "image";
  required?: boolean;
  placeholder?: string;
};

type Item = {
  id: string;
  order: number;
  active: boolean;
  [k: string]: string | number | boolean;
};

export type CmsSectionProps = {
  endpoint: string;
  title: string;
  description: string;
  addLabel: string;
  fields: CmsField[];
  primaryKey: string;
  secondaryKey?: string;
  uploadEndpoint?: string;
};

const input =
  "w-full rounded-xl border border-[#e8e4da] bg-white px-3 py-2.5 text-xs text-[#333229] outline-none transition focus:border-[#e95e25]";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function CmsSection({
  endpoint,
  title,
  description,
  addLabel,
  fields,
  primaryKey,
  secondaryKey,
  uploadEndpoint = "/api/admin/upload",
}: CmsSectionProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState<Item | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [order, setOrder] = useState(0);
  const [active, setActive] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch(endpoint, { cache: "no-store" });

      if (!res.ok) {
        throw new Error("Failed to load CMS content");
      }

      const data = await res.json();

      setItems(Array.isArray(data.items) ? data.items : []);
      setError("");
    } catch {
      setError("Couldn't load this content. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  const openDialog = (item: Item | null) => {
    setEditing(item);

    setForm(
      Object.fromEntries(
        fields.map((f) => [
          f.key,
          item ? String(item[f.key] ?? "") : "",
        ])
      )
    );

    setOrder(item ? item.order : items.length + 1);
    setActive(item ? item.active : true);

    setError("");
    setUploadErrors({});
    setUploading({});
    setOpen(true);
  };

  // Upload image to server
  const handleImageUpload = async (
    fieldKey: string,
    file: File
  ) => {
    setError("");

    setUploadErrors((prev) => ({
      ...prev,
      [fieldKey]: "",
    }));

    // Validate image type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadErrors((prev) => ({
        ...prev,
        [fieldKey]: "Please select a JPG, PNG, WebP or GIF image.",
      }));
      return;
    }

    // Validate size
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadErrors((prev) => ({
        ...prev,
        [fieldKey]: "Image size must be less than 5 MB.",
      }));
      return;
    }

    setUploading((prev) => ({
      ...prev,
      [fieldKey]: true,
    }));

    try {
      const formData = new FormData();

      formData.append("file", file);

      const res = await fetch(uploadEndpoint, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Image upload failed.");
      }

      // Support common upload API response formats
      const imageUrl =
        data.url ||
        data.imageUrl ||
        data.path ||
        data.file?.url ||
        data.data?.url ||
        data.data?.imageUrl ||
        data.data?.path;

      if (!imageUrl || typeof imageUrl !== "string") {
        throw new Error(
          "Upload succeeded but the server did not return an image URL."
        );
      }

      setForm((prev) => ({
        ...prev,
        [fieldKey]: imageUrl,
      }));

      setUploadErrors((prev) => ({
        ...prev,
        [fieldKey]: "",
      }));
    } catch (e) {
      setUploadErrors((prev) => ({
        ...prev,
        [fieldKey]:
          e instanceof Error ? e.message : "Image upload failed.",
      }));
    } finally {
      setUploading((prev) => ({
        ...prev,
        [fieldKey]: false,
      }));
    }
  };

  // Remove uploaded image from form
  const removeImage = (fieldKey: string) => {
    setForm((prev) => ({
      ...prev,
      [fieldKey]: "",
    }));

    setUploadErrors((prev) => ({
      ...prev,
      [fieldKey]: "",
    }));
  };

  const save = async () => {
    setSaving(true);
    setError("");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          id: editing?.id,
          order,
          active,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Couldn't save");
      }

      setOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: Item) => {
    if (!confirm(`Delete "${item[primaryKey]}"? This can't be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`${endpoint}?id=${item.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        await load();
      } else {
        setError("Couldn't delete this item.");
      }
    } catch {
      setError("Couldn't delete this item.");
    }
  };

  const canSave =
    fields.every((f) => !f.required || form[f.key]?.trim()) &&
    !Object.values(uploading).some(Boolean);

  const isBusy =
    saving || Object.values(uploading).some(Boolean);

  // Render image upload field
  const renderImageField = (f: CmsField) => {
    const imageUrl = form[f.key] || "";
    const isUploading = uploading[f.key];
    const fieldError = uploadErrors[f.key];

    return (
      <div className="grid gap-2">
        {/* Image preview */}
        {imageUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-[#e8e4da] bg-[#f7f5ef]">
            <img
              src={imageUrl}
              alt={`${f.label} preview`}
              className="max-h-64 w-full object-contain"
            />

            <button
              type="button"
              onClick={() => removeImage(f.key)}
              disabled={isBusy}
              className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold text-[#b3261e] shadow-sm hover:bg-[#fdecea] disabled:opacity-50"
            >
              <Trash2 size={13} />
              Remove image
            </button>
          </div>
        ) : (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#ded8ca] bg-[#f7f5ef] p-5 text-center">
            <ImageIcon size={30} className="text-[#aaa394]" />

            <p className="mt-2 text-xs text-[#77756c]">
              No image selected
            </p>

            <p className="mt-1 text-[10px] text-[#918d82]">
              JPG, PNG, WebP or GIF · Maximum 5 MB
            </p>
          </div>
        )}

        {/* Upload button */}
        <label
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#e8e4da] bg-white px-4 py-3 text-xs font-bold text-[#333229] transition hover:border-[#e95e25] hover:bg-[#fff7f2] ${
            isBusy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Uploading image...
            </>
          ) : (
            <>
              <Upload size={15} />
              {imageUrl ? "Change image" : "Upload image"}
            </>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            disabled={isBusy}
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) {
                handleImageUpload(f.key, file);
              }

              // Reset input so the same file can be selected again
              e.target.value = "";
            }}
          />
        </label>

        {/* Optional manual URL input */}
        <input
          type="text"
          className={input}
          placeholder="Or paste image URL"
          value={imageUrl}
          disabled={isBusy}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              [f.key]: e.target.value,
            }))
          }
        />

        {fieldError && (
          <p className="rounded-lg bg-[#fdecea] px-3 py-2 text-xs text-[#b3261e]">
            {fieldError}
          </p>
        )}
      </div>
    );
  };

  return (
    <section>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#333229]">
            {title}
          </h1>

          <p className="mt-1 max-w-xl text-xs text-[#77756c]">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openDialog(null)}
          className="flex items-center gap-2 rounded-xl bg-[#e95e25] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#c94b18]"
        >
          <Plus size={15} />
          {addLabel}
        </button>
      </div>

      {/* Error */}
      {error && !open && (
        <p className="mt-4 rounded-xl bg-[#fdecea] px-4 py-3 text-xs text-[#b3261e]">
          {error}
        </p>
      )}

      {/* Items */}
      <div className="mt-6 grid gap-3">
        {loading && (
          <p className="text-xs text-[#918d82]">Loading…</p>
        )}

        {!loading && items.length === 0 && !error && (
          <div className="rounded-2xl border border-dashed border-[#e0dbcd] bg-[#fffdf9] p-10 text-center text-xs text-[#77756c]">
            Nothing here yet. Use “{addLabel}” to create the first entry.
          </div>
        )}

        {items.map((item) => (
          <article
            key={item.id}
            className="flex items-start gap-4 rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-4"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f7f5ef] text-xs font-bold text-[#706747]">
              {item.order}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-bold text-[#333229]">
                  {String(item[primaryKey] ?? "")}
                </h3>

                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    item.active
                      ? "bg-[#e6f3e6] text-[#2e7d32]"
                      : "bg-[#efebe3] text-[#858176]"
                  }`}
                >
                  {item.active ? "Published" : "Hidden"}
                </span>
              </div>

              {secondaryKey && (
                <p className="mt-1 line-clamp-2 text-xs text-[#77756c]">
                  {String(item[secondaryKey] ?? "")}
                </p>
              )}

              {fields.some((f) => f.type === "image" && item[f.key]) && (
                <img
                  src={
                    String(
                      item[
                        fields.find((f) => f.type === "image")?.key || ""
                      ] ?? ""
                    )
                  }
                  alt="CMS image"
                  className="mt-3 h-20 w-28 rounded-lg border border-[#e8e4da] object-cover"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => openDialog(item)}
              aria-label="Edit"
              className="grid h-8 w-8 place-items-center rounded-lg text-[#858176] hover:bg-[#f7f5ef] hover:text-[#c94b18]"
            >
              <Pencil size={15} />
            </button>

            <button
              type="button"
              onClick={() => remove(item)}
              aria-label="Delete"
              className="grid h-8 w-8 place-items-center rounded-lg text-[#858176] hover:bg-[#fdecea] hover:text-[#b3261e]"
            >
              <Trash2 size={15} />
            </button>
          </article>
        ))}
      </div>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          onClick={() => !isBusy && setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editing ? "Edit entry" : addLabel}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#fffdf9] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#333229]">
                {editing ? "Edit entry" : addLabel}
              </h2>

              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={isBusy}
                aria-label="Close dialog"
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[#f7f5ef] disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            {/* Form fields */}
            <div className="mt-5 grid gap-4">
              {fields.map((f) => (
                <label
                  key={f.key}
                  className="grid gap-1.5 text-xs font-semibold text-[#333229]"
                >
                  {f.label}

                  {f.type === "textarea" ? (
                    <textarea
                      rows={5}
                      className={input}
                      placeholder={f.placeholder}
                      value={form[f.key] ?? ""}
                      disabled={isBusy}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [f.key]: e.target.value,
                        })
                      }
                    />
                  ) : f.type === "image" ? (
                    renderImageField(f)
                  ) : (
                    <input
                      className={input}
                      placeholder={f.placeholder}
                      value={form[f.key] ?? ""}
                      disabled={isBusy}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [f.key]: e.target.value,
                        })
                      }
                    />
                  )}
                </label>
              ))}

              {/* Display order + active */}
              <div className="grid grid-cols-2 gap-4">
                <label className="grid gap-1.5 text-xs font-semibold text-[#333229]">
                  Display order

                  <input
                    type="number"
                    min={0}
                    className={input}
                    value={order}
                    disabled={isBusy}
                    onChange={(e) => setOrder(Number(e.target.value))}
                  />
                </label>

                <label className="flex items-center gap-2 self-end rounded-xl bg-[#f7f5ef] px-3 py-2.5 text-xs font-semibold text-[#333229]">
                  <input
                    type="checkbox"
                    checked={active}
                    disabled={isBusy}
                    onChange={(e) => setActive(e.target.checked)}
                  />

                  Show on storefront
                </label>
              </div>
            </div>

            {/* Form error */}
            {error && (
              <p className="mt-4 rounded-xl bg-[#fdecea] px-3 py-2 text-xs text-[#b3261e]">
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={isBusy}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-[#77756c] hover:bg-[#f7f5ef] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={save}
                disabled={!canSave || isBusy}
                className="flex items-center gap-2 rounded-xl bg-[#e95e25] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#c94b18] disabled:opacity-50"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}

                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
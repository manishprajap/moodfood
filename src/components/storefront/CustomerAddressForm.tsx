"use client";

import { useState } from "react";
import type { CustomerAddressInput } from "@/lib/storefront-api";
import { useStorefront } from "./context";

const fieldClass =
  "w-full rounded-lg border border-[#e9e1ef] bg-white px-3 py-2.5 text-xs outline-none transition focus:border-[#712a82] focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]";

type Props = {
  onSave: (address: CustomerAddressInput) => Promise<void>;
  onCancel: () => void;
  saving?: boolean;
};

export function CustomerAddressForm({ onSave, onCancel, saving = false }: Props) {
  const { t } = useStorefront();
  const [label, setLabel] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSave({
      label,
      addressLine1,
      addressLine2,
    });
  }

  const addressText = t.addressForm;

  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
        {addressText.label}
        <input
          required
          maxLength={50}
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          className={fieldClass}
          placeholder={addressText.labelPlaceholder}
        />
      </label>
      <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
        {addressText.addressLine1}
        <input
          required
          minLength={3}
          maxLength={200}
          autoComplete="address-line1"
          value={addressLine1}
          onChange={(event) => setAddressLine1(event.target.value)}
          className={fieldClass}
          placeholder={addressText.addressLine1Placeholder}
        />
      </label>
      <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
        {addressText.addressLine2}
        <input
          maxLength={200}
          autoComplete="address-line2"
          value={addressLine2}
          onChange={(event) => setAddressLine2(event.target.value)}
          className={fieldClass}
          placeholder={addressText.addressLine2Placeholder}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#712a82] px-5 py-2.5 text-[10px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? addressText.saving : addressText.save}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-full border border-[#e9e1ef] px-5 py-2.5 text-[10px] font-bold text-[#51465a] disabled:opacity-60"
        >
          {addressText.cancel}
        </button>
      </div>
    </form>
  );
}

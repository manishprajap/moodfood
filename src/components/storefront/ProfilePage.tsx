"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, MapPin, Save, Trash2, UserRound } from "lucide-react";
import { api, type CustomerAddress, type CustomerAddressInput } from "@/lib/storefront-api";
import { CUSTOMER_SIGNED_OUT_EVENT, useStorefront } from "./context";
import { CustomerAddressForm } from "./CustomerAddressForm";

const fieldClass =
  "w-full rounded-lg border border-[#e9e1ef] bg-white px-3 py-3 text-sm outline-none transition focus:border-[#712a82] focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]";

export function ProfilePage() {
  const { t, signedInPhone, sessionLoading, setSignedInPhone, setAccountOpen } = useStorefront();
  const [name, setName] = useState("");
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loadedPhone, setLoadedPhone] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressActionId, setAddressActionId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (sessionLoading || !signedInPhone) return;

    const controller = new AbortController();
    const profileRequest = api.customerProfile(controller.signal)
      .then(({ profile }) => {
        setName(profile.name);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(t.profile.loadError);
      });
    const addressesRequest = api.customerAddresses(controller.signal)
      .then(({ addresses: savedAddresses }) => {
        setAddresses(savedAddresses);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(t.profile.addressesLoadError);
      });
    Promise.all([profileRequest, addressesRequest])
      .finally(() => {
        if (!controller.signal.aborted) setLoadedPhone(signedInPhone);
      });

    return () => controller.abort();
  }, [sessionLoading, signedInPhone, t.profile.addressesLoadError, t.profile.loadError]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const result = await api.updateCustomerProfile({ name });
      if (!result.ok || !result.data.profile) {
        setError(result.data.error ?? t.profile.saveError);
        return;
      }
      setName(result.data.profile.name);
      setMessage(t.profile.saved);
    } catch {
      setError(t.profile.saveError);
    } finally {
      setSaving(false);
    }
  }

  async function addAddress(address: CustomerAddressInput) {
    setAddressSaving(true);
    setError("");
    setMessage("");
    try {
      const result = await api.createCustomerAddress(address);
      if (!result.ok || !result.data.address) {
        setError(result.data.error ?? t.profile.addressSaveError);
        return;
      }
      setAddresses((current) => [...current, result.data.address!]);
      setShowAddressForm(false);
      setMessage(t.profile.addressSaved);
    } catch {
      setError(t.profile.addressSaveError);
    } finally {
      setAddressSaving(false);
    }
  }

  async function makeDefault(addressId: number) {
    setAddressActionId(addressId);
    setError("");
    setMessage("");
    try {
      const result = await api.setDefaultCustomerAddress(addressId);
      if (!result.ok || !result.data.addresses) {
        setError(result.data.error ?? t.profile.addressUpdateError);
        return;
      }
      setAddresses(result.data.addresses);
      setMessage(t.profile.addressUpdated);
    } catch {
      setError(t.profile.addressUpdateError);
    } finally {
      setAddressActionId(null);
    }
  }

  async function deleteAddress(addressId: number) {
    if (!window.confirm(t.profile.deleteConfirm)) return;
    setAddressActionId(addressId);
    setError("");
    setMessage("");
    try {
      const result = await api.deleteCustomerAddress(addressId);
      if (!result.ok || !result.data.addresses) {
        setError(result.data.error ?? t.profile.addressDeleteError);
        return;
      }
      setAddresses(result.data.addresses);
      setMessage(t.profile.addressDeleted);
    } catch {
      setError(t.profile.addressDeleteError);
    } finally {
      setAddressActionId(null);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setError("");
    setMessage("");
    try {
      const result = await api.signOut();
      if (!result.ok) {
        setError(result.data.error ?? t.profile.signOutError);
        return;
      }
      setSignedInPhone(null);
      setName("");
      setAddresses([]);
      setLoadedPhone(null);
      window.dispatchEvent(new Event(CUSTOMER_SIGNED_OUT_EVENT));
      setMessage(t.profile.signedOut);
    } catch {
      setError(t.profile.signOutError);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <section className="mx-auto min-h-[65vh] max-w-3xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="profile-title">
      <div className="rounded-3xl border border-[#e9e1ef] bg-white/90 p-6 shadow-[0_18px_50px_rgba(58,20,98,0.10)] sm:p-10">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]">
            <UserRound size={22} />
          </span>
          <div>
            <h1 id="profile-title" className="serif text-3xl sm:text-4xl">{t.profile.heading}</h1>
            <p className="mt-2 text-sm leading-6 text-[#766b7d]">{t.profile.description}</p>
            <Link href="/orders" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#712a82] transition hover:text-[#54205c]">
              {t.orders.myOrders} <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {sessionLoading || (signedInPhone && loadedPhone !== signedInPhone) ? (
          <p className="mt-8 text-sm text-[#766b7d]" role="status">{t.profile.loading}</p>
        ) : !signedInPhone ? (
          <div className="mt-8 rounded-2xl bg-[#f9f6fb] p-5">
            <p className="text-sm text-[#51465a]">{t.profile.signInPrompt}</p>
            {message && <p className="mt-3 text-sm text-[#637544]" role="status">{message}</p>}
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="btn-shine mt-5 rounded-full bg-[#712a82] px-6 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c]"
            >
              {t.profile.signIn}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8">
            <form onSubmit={saveProfile} className="grid gap-5">
              <div className="grid gap-2">
                <span className="text-xs font-bold text-[#51465a]">{t.profile.phone}</span>
                <div className="rounded-lg border border-[#e9e1ef] bg-[#f9f6fb] px-3 py-3 text-sm text-[#766b7d]">
                  +91 {signedInPhone}
                </div>
              </div>
              <label className="grid gap-2 text-xs font-bold text-[#51465a]">
                {t.profile.name}
                <input
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={fieldClass}
                  placeholder={t.profile.namePlaceholder}
                />
              </label>
              <button
                type="submit"
                disabled={saving || signingOut || addressSaving}
                className="btn-shine inline-flex w-fit items-center gap-2 rounded-full bg-[#712a82] px-6 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={15} /> {saving ? t.profile.saving : t.profile.save}
              </button>
            </form>

            <section className="grid gap-4 border-t border-[#e9e1ef] pt-6" aria-labelledby="saved-addresses-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="saved-addresses-title" className="serif text-2xl">{t.profile.addresses}</h2>
                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={() => { setShowAddressForm(true); setError(""); setMessage(""); }}
                    className="rounded-full border border-[#712a82] px-4 py-2 text-[10px] font-bold text-[#712a82] transition hover:bg-[#f4eff7]"
                  >
                    {t.profile.addAddress}
                  </button>
                )}
              </div>

              {showAddressForm && (
                <div className="rounded-2xl bg-[#f9f6fb] p-4 sm:p-5">
                  <CustomerAddressForm
                    onSave={addAddress}
                    onCancel={() => setShowAddressForm(false)}
                    saving={addressSaving}
                  />
                </div>
              )}

              {addresses.length === 0 ? (
                <p className="rounded-xl bg-[#f9f6fb] p-4 text-sm text-[#766b7d]">{t.profile.noAddresses}</p>
              ) : (
                <div className="grid gap-3">
                  {addresses.map((address: CustomerAddress) => (
                    <article key={address.id} className="rounded-2xl border border-[#e9e1ef] p-4">
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-[#712a82]" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#51465a]">{address.label}</h3>
                            {address.isDefault && (
                              <span className="rounded-full bg-[#eef5e9] px-2 py-1 text-[9px] font-bold text-[#637544]">
                                {t.profile.defaultAddress}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-5 text-[#766b7d]">{address.formattedAddress}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {!address.isDefault && (
                              <button
                                type="button"
                                disabled={addressActionId !== null}
                                onClick={() => void makeDefault(address.id)}
                                className="rounded-full border border-[#e9e1ef] px-3 py-1.5 text-[9px] font-bold text-[#51465a] disabled:opacity-60"
                              >
                                {t.profile.makeDefault}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={addressActionId !== null}
                              onClick={() => void deleteAddress(address.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#e9e1ef] px-3 py-1.5 text-[9px] font-bold text-[#815287] disabled:opacity-60"
                            >
                              <Trash2 size={11} /> {t.profile.deleteAddress}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {error && <p role="alert" className="rounded-lg bg-[#fbefeb] px-3 py-2 text-sm text-[#815287]">{error}</p>}
            {message && <p role="status" className="text-sm text-[#637544]">{message}</p>}

            <button
              type="button"
              onClick={signOut}
              disabled={saving || signingOut || addressSaving || addressActionId !== null}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[#e9e1ef] px-6 py-3 text-xs font-bold text-[#51465a] transition hover:border-[#712a82] hover:text-[#712a82] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={15} /> {signingOut ? t.profile.signingOut : t.profile.signOut}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

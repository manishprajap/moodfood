"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, MapPin, Package, Save, Trash2, UserRound } from "lucide-react";
import { api, type CustomerAddress, type CustomerAddressInput } from "@/lib/storefront-api";
import { CUSTOMER_SIGNED_OUT_EVENT, useStorefront } from "./context";
import { CustomerAddressForm } from "./CustomerAddressForm";

const fieldClass =
  "w-full rounded-sm border border-[#e0e0e0] bg-[#fafafa] px-4 py-3 text-sm text-[#35153b] outline-none transition disabled:cursor-not-allowed disabled:text-[#8a8190] enabled:bg-white enabled:focus:border-[#712a82] enabled:focus:shadow-[0_0_0_3px_rgba(113,42,130,0.12)]";

// Extra labels used by the new layout (kept here so i18n.ts needs no changes)
const copy = {
  en: {
    hello: "Hello,",
    customer: "Customer",
    accountSettings: "Account Settings",
    profileInfo: "Profile Information",
    manageAddresses: "Manage Addresses",
    personalInfo: "Personal Information",
    mobileNumber: "Mobile Number",
    edit: "Edit",
    cancel: "Cancel",
  },
  hi: {
    hello: "नमस्ते,",
    customer: "ग्राहक",
    accountSettings: "खाता सेटिंग",
    profileInfo: "प्रोफ़ाइल जानकारी",
    manageAddresses: "पते प्रबंधित करें",
    personalInfo: "व्यक्तिगत जानकारी",
    mobileNumber: "मोबाइल नंबर",
    edit: "बदलें",
    cancel: "रद्द करें",
  },
} as const;

type Tab = "profile" | "addresses";

export function ProfilePage() {
  const { t, language, signedInPhone, sessionLoading, setSignedInPhone, setAccountOpen } = useStorefront();
  const c = copy[language === "hi" ? "hi" : "en"];
  const router = useRouter();

  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("profile");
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
        setSavedName(profile.name);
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

  function selectTab(next: Tab) {
    setTab(next);
    setError("");
    setMessage("");
  }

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
      setSavedName(result.data.profile.name);
      setEditing(false);
      setMessage(t.profile.saved);
    } catch {
      setError(t.profile.saveError);
    } finally {
      setSaving(false);
    }
  }

  function toggleEditing() {
    if (editing) setName(savedName);
    setEditing(!editing);
    setError("");
    setMessage("");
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
      setSavedName("");
      setEditing(false);
      setAddresses([]);
      setLoadedPhone(null);
      window.dispatchEvent(new Event(CUSTOMER_SIGNED_OUT_EVENT));
      router.replace("/");
    } catch {
      setError(t.profile.signOutError);
    } finally {
      setSigningOut(false);
    }
  }

  const busy = saving || signingOut || addressSaving || addressActionId !== null;
  const initial = savedName.trim().charAt(0).toUpperCase();
  const isLoading = sessionLoading || Boolean(signedInPhone && loadedPhone !== signedInPhone);

  const navItem = (active: boolean) =>
    `flex w-full items-center px-6 py-3 text-left text-sm transition ${
      active
        ? "bg-[#f4eff7] font-bold text-[#712a82]"
        : "font-medium text-[#51465a] hover:bg-[#f9f6fb] hover:text-[#712a82]"
    }`;

  // Loading / signed-out states
  if (isLoading || !signedInPhone) {
    return (
      <section className="mx-auto min-h-[65vh] max-w-3xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="profile-title">
        <div className="rounded-xl border border-[#e9e1ef] bg-white p-6 shadow-[0_8px_30px_rgba(58,20,98,0.08)] sm:p-10">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f4eff7] text-[#712a82]">
              <UserRound size={22} />
            </span>
            <div>
              <h1 id="profile-title" className="serif text-3xl sm:text-4xl">{t.profile.heading}</h1>
              <p className="mt-2 text-sm leading-6 text-[#766b7d]">{t.profile.description}</p>
            </div>
          </div>
          {isLoading ? (
            <p className="mt-8 text-sm text-[#766b7d]" role="status">{t.profile.loading}</p>
          ) : (
            <div className="mt-8 rounded-lg bg-[#f9f6fb] p-5">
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
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-[65vh] w-full max-w-[1100px] px-5 py-8 sm:px-8 sm:py-12" aria-labelledby="profile-title">
      <h1 id="profile-title" className="sr-only">{t.profile.heading}</h1>

      <div className="grid items-start gap-5 lg:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="grid gap-4">
          <div className="flex items-center gap-4 rounded-sm border border-[#e9e1ef] bg-white p-4 shadow-[0_2px_8px_rgba(58,20,98,0.06)]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#d7b96f] text-lg font-extrabold text-[#2d1119]">
              {initial || <UserRound size={22} />}
            </span>
            <div className="min-w-0">
              <p className="text-xs text-[#766b7d]">{c.hello}</p>
              <p className="truncate text-base font-bold text-[#35153b]">{savedName || c.customer}</p>
            </div>
          </div>

          <nav
            className="overflow-hidden rounded-sm border border-[#e9e1ef] bg-white shadow-[0_2px_8px_rgba(58,20,98,0.06)]"
            aria-label={c.accountSettings}
          >
            <Link
              href="/orders"
              className="flex items-center gap-4 border-b border-[#e9e1ef] px-6 py-4 text-sm font-extrabold tracking-wide text-[#766b7d] transition hover:text-[#712a82]"
            >
              <Package size={18} className="text-[#712a82]" />
              <span className="flex-1">{t.orders.myOrders}</span>
              <ChevronRight size={18} />
            </Link>

            <div className="border-b border-[#e9e1ef] pb-2">
              <div className="flex items-center gap-4 px-6 py-4 text-sm font-extrabold tracking-wide text-[#766b7d]">
                <UserRound size={18} className="text-[#712a82]" />
                {c.accountSettings}
              </div>
              <button type="button" onClick={() => selectTab("profile")} className={navItem(tab === "profile")} aria-current={tab === "profile" ? "page" : undefined}>
                <span className="pl-10">{c.profileInfo}</span>
              </button>
              <button type="button" onClick={() => selectTab("addresses")} className={navItem(tab === "addresses")} aria-current={tab === "addresses" ? "page" : undefined}>
                <span className="pl-10">{c.manageAddresses}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={signOut}
              disabled={busy}
              className="flex w-full items-center gap-4 px-6 py-4 text-left text-sm font-extrabold tracking-wide text-[#766b7d] transition hover:text-[#712a82] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={18} className="text-[#712a82]" />
              {signingOut ? t.profile.signingOut : t.profile.signOut}
            </button>
          </nav>
        </aside>

        {/* Main panel */}
        <div className="min-h-[420px] rounded-sm border border-[#e9e1ef] bg-white p-6 shadow-[0_2px_8px_rgba(58,20,98,0.06)] sm:p-8">
          {error && <p role="alert" className="mb-5 rounded-sm bg-[#fbefeb] px-3 py-2 text-sm text-[#815287]">{error}</p>}
          {message && <p role="status" className="mb-5 rounded-sm bg-[#eef5e9] px-3 py-2 text-sm text-[#637544]">{message}</p>}

          {tab === "profile" ? (
            <form onSubmit={saveProfile} className="grid gap-8">
              <div className="grid gap-4">
                <div className="flex items-center gap-5">
                  <h2 className="text-lg font-bold text-[#35153b]">{c.personalInfo}</h2>
                  <button
                    type="button"
                    onClick={toggleEditing}
                    disabled={saving}
                    className="text-sm font-bold text-[#712a82] transition hover:text-[#54205c] disabled:opacity-60"
                  >
                    {editing ? c.cancel : c.edit}
                  </button>
                </div>
                <label className="grid max-w-sm gap-2 text-xs font-bold text-[#51465a]">
                  {t.profile.name}
                  <input
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={120}
                    disabled={!editing}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={fieldClass}
                    placeholder={t.profile.namePlaceholder}
                  />
                </label>
                {editing && (
                  <button
                    type="submit"
                    disabled={busy}
                    className="btn-shine inline-flex w-fit items-center gap-2 rounded-sm bg-[#712a82] px-8 py-3 text-xs font-extrabold text-white transition hover:bg-[#54205c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save size={15} /> {saving ? t.profile.saving : t.profile.save}
                  </button>
                )}
              </div>

              <div className="grid gap-4">
                <h2 className="text-lg font-bold text-[#35153b]">{c.mobileNumber}</h2>
                <div className="max-w-sm rounded-sm border border-[#e0e0e0] bg-[#fafafa] px-4 py-3 text-sm text-[#8a8190]">
                  +91 {signedInPhone}
                </div>
              </div>
            </form>
          ) : (
            <section className="grid gap-5" aria-labelledby="saved-addresses-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="saved-addresses-title" className="text-lg font-bold text-[#35153b]">{c.manageAddresses}</h2>
                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={() => { setShowAddressForm(true); setError(""); setMessage(""); }}
                    className="rounded-sm border border-[#712a82] px-5 py-2.5 text-[11px] font-extrabold text-[#712a82] transition hover:bg-[#f4eff7]"
                  >
                    + {t.profile.addAddress}
                  </button>
                )}
              </div>

              {showAddressForm && (
                <div className="rounded-sm bg-[#f9f6fb] p-4 sm:p-5">
                  <CustomerAddressForm
                    onSave={addAddress}
                    onCancel={() => setShowAddressForm(false)}
                    saving={addressSaving}
                  />
                </div>
              )}

              {addresses.length === 0 ? (
                <p className="rounded-sm bg-[#f9f6fb] p-4 text-sm text-[#766b7d]">{t.profile.noAddresses}</p>
              ) : (
                <div className="grid gap-3">
                  {addresses.map((address: CustomerAddress) => (
                    <article key={address.id} className="rounded-sm border border-[#e9e1ef] p-4">
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-[#712a82]" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[#51465a]">{address.label}</h3>
                            {address.isDefault && (
                              <span className="rounded-sm bg-[#eef5e9] px-2 py-1 text-[9px] font-bold text-[#637544]">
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
                                className="rounded-sm border border-[#e9e1ef] px-3 py-1.5 text-[10px] font-bold text-[#51465a] disabled:opacity-60"
                              >
                                {t.profile.makeDefault}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={addressActionId !== null}
                              onClick={() => void deleteAddress(address.id)}
                              className="inline-flex items-center gap-1 rounded-sm border border-[#e9e1ef] px-3 py-1.5 text-[10px] font-bold text-[#815287] disabled:opacity-60"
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
          )}
        </div>
      </div>
    </section>
  );
}
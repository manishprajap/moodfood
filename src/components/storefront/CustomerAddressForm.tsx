"use client";

import { useEffect, useState } from "react";
import { api, type CustomerAddressInput, type LocationOption } from "@/lib/storefront-api";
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
  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [countries, setCountries] = useState<LocationOption[]>([]);
  const [states, setStates] = useState<LocationOption[]>([]);
  const [cities, setCities] = useState<LocationOption[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [locationError, setLocationError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.countries(controller.signal)
      .then(setCountries)
      .catch(() => {
        if (!controller.signal.aborted) setLocationError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCountries(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!countryId) return;

    const controller = new AbortController();
    api.states(Number(countryId), controller.signal)
      .then(setStates)
      .catch(() => {
        if (!controller.signal.aborted) setLocationError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingStates(false);
      });
    return () => controller.abort();
  }, [countryId]);

  useEffect(() => {
    if (!stateId) return;

    const controller = new AbortController();
    api.cities(Number(stateId), controller.signal)
      .then(setCities)
      .catch(() => {
        if (!controller.signal.aborted) setLocationError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCities(false);
      });
    return () => controller.abort();
  }, [stateId]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!countryId || !stateId || !cityId) return;
    void onSave({
      label,
      addressLine1,
      addressLine2,
      countryId: Number(countryId),
      stateId: Number(stateId),
      cityId: Number(cityId),
      postalCode,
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
          {addressText.country}
          <select
            required
            value={countryId}
            onChange={(event) => {
              setCountryId(event.target.value);
              setStateId("");
              setCityId("");
              setLoadingStates(Boolean(event.target.value));
              setLoadingCities(false);
              setStates([]);
              setCities([]);
            }}
            disabled={loadingCountries}
            className={fieldClass}
          >
            <option value="">{loadingCountries ? addressText.loadingCountries : addressText.countryPlaceholder}</option>
            {countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
          {addressText.state}
          <select
            required
            value={stateId}
            onChange={(event) => {
              setStateId(event.target.value);
              setCityId("");
              setLoadingCities(Boolean(event.target.value));
              setCities([]);
            }}
            disabled={!countryId || loadingStates}
            className={fieldClass}
          >
            <option value="">{loadingStates ? addressText.loadingStates : addressText.statePlaceholder}</option>
            {states.map((state) => <option key={state.id} value={state.id}>{state.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
          {addressText.city}
          <select
            required
            value={cityId}
            onChange={(event) => setCityId(event.target.value)}
            disabled={!stateId || loadingCities}
            className={fieldClass}
          >
            <option value="">{loadingCities ? addressText.loadingCities : addressText.cityPlaceholder}</option>
            {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-[10px] font-bold text-[#51465a]">
          {addressText.postalCode}
          <input
            required
            minLength={3}
            maxLength={12}
            pattern="[A-Za-z0-9 -]+"
            autoComplete="postal-code"
            value={postalCode}
            onChange={(event) => setPostalCode(event.target.value)}
            className={fieldClass}
            placeholder={addressText.postalCodePlaceholder}
          />
        </label>
      </div>
      {locationError && <p role="alert" className="text-[10px] text-[#815287]">{addressText.locationLoadError}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving || loadingCountries || !countryId || !stateId || !cityId}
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

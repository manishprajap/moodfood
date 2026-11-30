"use client";

import CmsSection from "./CmsSection";

export default function WhyUsSection() {
  return (
    <CmsSection
      endpoint="/api/cms/why-us"
      title="Why us"
      description="The reasons customers choose Mood Food. Each entry appears as a card on the storefront."
      addLabel="Add reason"
      primaryKey="title"
      secondaryKey="description"
      fields={[
        { key: "title", label: "Title", required: true, placeholder: "Cooked fresh to order" },
        { key: "description", label: "Description", type: "textarea", required: true },
        { key: "icon", label: "Icon name (optional)", placeholder: "e.g. flame, truck, leaf" },
      ]}
    />
  );
}
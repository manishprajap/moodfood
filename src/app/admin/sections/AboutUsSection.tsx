"use client";

import CmsSection from "./CmsSection";

export default function AboutUsSection() {
  return (
    <CmsSection
      endpoint="/api/cms/about-us"
      title="About us"
      description="Tell your story in blocks, such as who you are, your mission and your kitchen. Blocks show in the order you set."
      addLabel="Add block"
      primaryKey="title"
      secondaryKey="body"
      fields={[
        {
          key: "title",
          label: "Heading",
          required: true,
          placeholder: "About Mood Food",
        },
        {
          key: "body",
          label: "Text",
          type: "textarea",
          required: true,
        },
        {
          key: "imageUrl",
          label: "Image",
          type: "image",
        },
      ]}
    />
  );
}
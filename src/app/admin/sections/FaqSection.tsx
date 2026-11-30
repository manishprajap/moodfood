"use client";

import CmsSection from "./CmsSection";

export default function FaqSection() {
  return (
    <CmsSection
      endpoint="/api/cms/faq"
      title="FAQ"
      description="Answer the questions customers ask most. Entries show on the storefront FAQ page."
      addLabel="Add question"
      primaryKey="question"
      secondaryKey="answer"
      fields={[
        { key: "question", label: "Question", required: true, placeholder: "How long does delivery take?" },
        { key: "answer", label: "Answer", type: "textarea", required: true },
      ]}
    />
  );
}
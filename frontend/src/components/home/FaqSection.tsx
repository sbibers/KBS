import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FadeIn } from "@/components/animation/FadeIn";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Frequently asked questions (Home, before the closing call-to-action).
 * Content lives in the locale files under home.faq.items as
 * [{ "question": "...", "answer": "..." }]. The section is hidden while the
 * list is empty. <details> works without JavaScript and is fully indexable.
 */
export const FaqSection = () => {
  const { t } = useTranslation();
  const raw = t("home.faq.items", { returnObjects: true });
  const items = (Array.isArray(raw) ? raw : []).filter(
    (item): item is FaqItem => Boolean(item && typeof item.question === "string" && typeof item.answer === "string")
  );
  if (items.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <Section fullBleed id="faq" className="bg-surface">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <FadeIn className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel>{t("home.faq.badge")}</SectionLabel>
          <h2 className="mt-5 max-w-xl text-balance text-3xl font-extrabold leading-tight text-on-surface sm:text-5xl">
            {t("home.faq.title")}
          </h2>
        </FadeIn>
        <FadeIn delay={0.06} className="divide-y divide-space-800/10 border-y border-space-800/10">
          {items.map((item) => (
            <details key={item.question} className="group py-2">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-xl py-4 text-start text-lg font-bold text-on-surface marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className="mt-1 shrink-0 text-green-600 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="whitespace-pre-line pb-5 leading-8 text-on-surface-variant">{item.answer}</p>
            </details>
          ))}
        </FadeIn>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </Section>
  );
};

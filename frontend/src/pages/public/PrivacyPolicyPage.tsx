import { useTranslation } from "react-i18next";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/animation/FadeIn";
import { officialContact, PRIVACY_POLICY_LAST_UPDATED } from "@/content/officialContent";
import { formatDate } from "@/utils/localized";
import { useSeo } from "@/hooks/useSeo";

interface PolicySection {
  title: string;
  body?: string;
  items?: string[];
  email?: boolean;
}

export const PrivacyPolicyPage = () => {
  const { t, i18n } = useTranslation();
  useSeo(t("seo.privacy.title"), t("seo.privacy.description"));
  // The approved policy text names this exact address.
  const email = officialContact.email;
  const sections = t("privacy.sections", { returnObjects: true }) as PolicySection[];

  return (
    <div>
      <div className="relative overflow-hidden bg-space-950 pb-14 pt-36 sm:pb-16 sm:pt-44">
        <div aria-hidden="true" className="bg-grid-fawn absolute inset-0 opacity-20" />
        <div className="relative mx-auto w-full max-w-3xl px-5 sm:px-8">
          <h1 className="text-4xl font-extrabold text-white sm:text-5xl">{t("privacy.title")}</h1>
          <p className="mt-4 text-sm font-semibold text-white/65">
            {t("privacy.lastUpdated", { date: formatDate(PRIVACY_POLICY_LAST_UPDATED, i18n.language) })}
          </p>
        </div>
      </div>

      <Section fullBleed className="bg-surface" contentClassName="max-w-3xl">
        <FadeIn>
          <p className="text-lg leading-8 text-on-surface">{t("privacy.intro")}</p>
          <div className="mt-10 space-y-10">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-2xl font-extrabold text-on-surface">{section.title}</h2>
                {section.body && <p className="mt-3 leading-8 text-on-surface-variant">{section.body}</p>}
                {section.items && (
                  <ul className="mt-4 list-disc space-y-2 ps-6 leading-8 text-on-surface-variant marker:text-green-600">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {section.email && (
                  <p className="mt-2">
                    <a href={`mailto:${email}`} dir="ltr" className="font-bold text-green-700 underline underline-offset-2 hover:text-green-800">
                      {email}
                    </a>
                  </p>
                )}
              </section>
            ))}
          </div>
        </FadeIn>
      </Section>
    </div>
  );
};

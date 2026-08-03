import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Mail, Phone, MapPin, Globe2 } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
import { SocialIcon, type SocialNetwork } from "@/components/shared/SocialIcon";
import { settingsApi } from "@/api/settings.api";
import { pick } from "@/utils/localized";
import { officialContact } from "@/content/officialContent";

const menuLinks = [
  { to: "/", key: "home" },
  { to: "/services", key: "services" },
  { to: "/projects", key: "projects" },
  { to: "/news", key: "news" },
  { to: "/careers", key: "careers" },
];

export const Footer = () => {
  const { t, i18n } = useTranslation();
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });

  const email = settings?.email || "Khalil@kbs.jo";
  const phones = [officialContact.phone];
  const address = settings
    ? pick(settings.addressEn || "", settings.addressAr || "", i18n.language)
    : "";

  const socials: Array<{ label: string; href: string; network: SocialNetwork }> = [
    {
      label: "LinkedIn",
      href: settings?.linkedin || officialContact.socials.linkedin,
      network: "linkedin",
    },
    {
      label: "Facebook",
      href: settings?.facebook || officialContact.socials.facebook,
      network: "facebook",
    },
    {
      label: "Instagram",
      href: settings?.instagram || officialContact.socials.instagram,
      network: "instagram",
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-space-900 text-white">
      <div className="ambient-orb pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-green-500/8 blur-3xl" />
      <div className="ambient-orb ambient-orb-delayed pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-fawn-400/8 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">{t("brand.message")}</p>
            <Link to="/contact" className="mt-6 inline-block">
              <Button size="sm">{t("nav.contact")}</Button>
            </Link>
          </div>

          <div>
            <h4 className="text-lg font-bold text-fawn-400">{t("footer.menu")}</h4>
            <ul className="mt-5 space-y-3">
              {menuLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex rounded-sm text-sm text-white/65 transition-[color,transform] duration-300 hover:translate-x-0.5 hover:text-white motion-reduce:transform-none rtl:hover:-translate-x-0.5"
                  >
                    {t(`nav.${link.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {socials.length > 0 && (
            <div>
              <h4 className="text-lg font-bold text-fawn-400">{t("footer.socials")}</h4>
              <ul className="mt-5 space-y-2.5">
                {socials.map(({ label, href, network }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} — ${t("contact.opensNewTab")}`}
                      className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.035] p-2.5 text-white/70 transition-[border-color,background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-green-400/30 hover:bg-white/[0.07] hover:text-white motion-reduce:transform-none"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-green-400 transition-[background-color,color] duration-300 group-hover:bg-green-400 group-hover:text-space-950">
                        <SocialIcon network={network} size={17} strokeWidth={2} />
                      </span>
                      <span className="flex-1 text-sm font-semibold">{label}</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="text-white/30 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-green-400 motion-reduce:transform-none rtl:group-hover:-translate-x-0.5"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="text-lg font-bold text-fawn-400">{t("footer.contactInfo")}</h4>
            <ul className="mt-5 space-y-3 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-green-400" />
                <span>{address || officialContact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-green-400" />
                <a href={`mailto:${email}`} className="rounded-sm transition-colors duration-300 hover:text-white">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe2 size={16} className="shrink-0 text-green-400" />
                <a
                  href={`https://${officialContact.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-sm transition-colors duration-300 hover:text-white"
                >
                  {officialContact.website}
                </a>
              </li>
              {phones.map((phone) => (
                <li key={phone} className="flex items-center gap-2.5">
                  <Phone size={16} className="shrink-0 text-green-400" />
                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="rounded-sm transition-colors duration-300 hover:text-white"
                    dir="ltr"
                  >
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {t("brand.fullName")}. {t("footer.rights")}
          </p>
          <p className="italic text-fawn-400/80">{t("brand.tagline")}</p>
        </div>
      </div>
    </footer>
  );
};

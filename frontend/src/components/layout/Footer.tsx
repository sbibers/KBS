import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Globe2 } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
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

  const socials = [
    { label: "LinkedIn", href: settings?.linkedin },
    { label: "Facebook", href: settings?.facebook },
    { label: "Instagram", href: settings?.instagram },
  ].filter((s): s is { label: string; href: string } => !!s.href);

  return (
    <footer className="bg-space-900 text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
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
                  <Link to={link.to} className="text-sm text-white/65 transition-colors hover:text-white">
                    {t(`nav.${link.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {socials.length > 0 && (
            <div>
              <h4 className="text-lg font-bold text-fawn-400">{t("footer.socials")}</h4>
              <ul className="mt-5 space-y-3">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-white/65 transition-colors hover:text-white"
                    >
                      {social.label}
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
                <a href={`mailto:${email}`} className="hover:text-white">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe2 size={16} className="shrink-0 text-green-400" />
                <a href={`https://${officialContact.website}`} target="_blank" rel="noreferrer" className="hover:text-white">
                  {officialContact.website}
                </a>
              </li>
              {phones.map((phone) => (
                <li key={phone} className="flex items-center gap-2.5">
                  <Phone size={16} className="shrink-0 text-green-400" />
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-white" dir="ltr">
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

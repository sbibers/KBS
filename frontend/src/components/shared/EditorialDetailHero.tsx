import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { LocalizedLink } from "@/components/routing/LocalizedLink";

interface EditorialDetailHeroProps {
  image?: string | null;
  imageAlt: string;
  title: string;
  eyebrow: string;
  /** Unprefixed path; the current language prefix is added automatically. */
  backTo: string;
  backLabel: string;
  meta?: ReactNode;
  fallback?: ReactNode;
  children?: ReactNode;
}

/** Full-width editorial hero used by public detail pages. */
export const EditorialDetailHero = ({
  image,
  imageAlt,
  title,
  eyebrow,
  backTo,
  backLabel,
  meta,
  fallback,
  children,
}: EditorialDetailHeroProps) => (
  <header className="relative flex min-h-[68svh] items-end overflow-hidden bg-space-950 sm:min-h-[72svh] lg:min-h-[84vh]">
    {image ? (
      <MediaImage
        src={image}
        alt={imageAlt}
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
    ) : (
      <div className="absolute inset-0 flex items-center justify-center bg-space-900">{fallback}</div>
    )}

    <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/55 to-space-950/30" />
    {/* Light photos would otherwise wash out the white header text. */}
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-52 bg-linear-to-b from-space-950/85 via-space-950/45 to-transparent" />
    <div className="bg-grid-fawn absolute inset-0 opacity-15" />

    <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-36 sm:px-8 sm:pb-20 sm:pt-44">
      <LocalizedLink
        to={backTo}
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-space-950/40 px-4 py-2 text-sm font-semibold text-white/90 backdrop-blur-md transition-colors hover:border-green-400/60 hover:text-green-300"
      >
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {backLabel}
      </LocalizedLink>

      <div className="mt-8 max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-400">{eyebrow}</span>
          {meta}
        </div>
        <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.08] text-white drop-shadow-sm sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
      </div>
    </div>
  </header>
);

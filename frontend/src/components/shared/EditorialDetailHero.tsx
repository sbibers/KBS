import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";

interface EditorialDetailHeroProps {
  image?: string | null;
  imageAlt: string;
  title: string;
  eyebrow: string;
  backTo: string;
  backLabel: string;
  meta?: ReactNode;
  fallback?: ReactNode;
}

/** Full-width editorial hero shared by public service, project, and report details. */
export const EditorialDetailHero = ({
  image,
  imageAlt,
  title,
  eyebrow,
  backTo,
  backLabel,
  meta,
  fallback,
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

    <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/45 to-space-950/15" />
    <div className="bg-grid-fawn absolute inset-0 opacity-15" />

    <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-36 sm:px-8 sm:pb-20 sm:pt-44">
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-space-950/25 px-4 py-2 text-sm font-semibold text-white/85 backdrop-blur-md transition-colors hover:border-green-400/60 hover:text-green-300"
      >
        <ArrowLeft size={16} className="rtl:rotate-180" />
        {backLabel}
      </Link>

      <div className="mt-8 max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-400">{eyebrow}</span>
          {meta}
        </div>
        <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.08] text-white sm:text-6xl lg:text-7xl">
          {title}
        </h1>
      </div>
    </div>
  </header>
);

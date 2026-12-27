import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MediaImage } from "@/components/ui/MediaImage";
import { premiumEase } from "@/components/animation/motionPresets";
import { assetUrl } from "@/api/axios";
import { usePageHero } from "@/hooks/usePageHero";
import type { PageHeroKey } from "@/types/models";
import { cn } from "@/utils/cn";

interface HeroBannerProps {
  image: string;
  /** Page whose hero image an administrator can replace; omit for fixed artwork. */
  page?: Exclude<PageHeroKey, "HOME">;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  align?: "start" | "center";
  containerClassName?: string;
  imageClassName?: string;
}

/**
 * Full-bleed photo hero used at the top of every public page, matching the
 * Home page's hero. Sits under the floating fixed navbar (top padding
 * clears it) with a dark gradient scrim for text legibility.
 */
export const HeroBanner = ({
  image,
  page,
  title,
  subtitle,
  children,
  align = "start",
  containerClassName,
  imageClassName,
}: HeroBannerProps) => {
  const isCenter = align === "center";
  const reduceMotion = useReducedMotion();
  const { hero } = usePageHero(page);
  const selectedImage = page && hero?.media?.fileType?.startsWith("image/") ? assetUrl(hero.media.url) : null;

  return (
    <div
      className={cn(
        "relative flex min-h-[68svh] items-end overflow-hidden bg-space-950 sm:min-h-[72svh] lg:min-h-[86vh]",
        containerClassName
      )}
    >
      <MediaImage
        src={selectedImage ?? image}
        alt=""
        loading="eager"
        fetchPriority="high"
        className={cn("absolute inset-0 h-full w-full object-cover", imageClassName)}
      />
      <div className="absolute inset-0 bg-linear-to-t from-space-950 via-space-950/60 to-space-950/25" />
      {/* Keeps the transparent header readable on light photos. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-48 bg-linear-to-b from-space-950/75 to-transparent" />
      <div className="bg-grid-fawn absolute inset-0 opacity-20" />
      <div className="ambient-orb pointer-events-none absolute -right-20 top-28 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />
      <div className="ambient-orb ambient-orb-delayed pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-fawn-400/10 blur-3xl" />

      <div
        className={cn(
          "relative mx-auto w-full max-w-7xl px-5 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48",
          isCenter && "text-center"
        )}
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.75, ease: premiumEase }}
          className={cn("max-w-2xl", isCenter && "mx-auto")}
        >
          <h1 className="mt-4 text-balance text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            {title}
          </h1>
          {subtitle && <p className="mt-4 text-balance text-lg leading-relaxed text-white/75">{subtitle}</p>}
          {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
        </motion.div>
      </div>
    </div>
  );
};

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { FadeIn } from "@/components/animation/FadeIn";

export const Section = ({ className, ...rest }: HTMLAttributes<HTMLElement>) => (
  <section className={cn("mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24", className)} {...rest} />
);

export const EyebrowPill = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <span
    className={cn(
      "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider",
      light ? "border-white/15 text-white/80" : "border-outline-variant text-on-surface-variant"
    )}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
    {children}
  </span>
);

export const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "start";
  light?: boolean;
}) => (
  <FadeIn className={cn("mx-auto max-w-2xl", align === "center" ? "text-center" : "text-start")}>
    {eyebrow && (
      <span className="inline-block">
        <EyebrowPill light={light}>{eyebrow}</EyebrowPill>
      </span>
    )}
    <h2 className={cn("mt-4 text-balance text-3xl font-extrabold sm:text-4xl", light ? "text-white" : "text-space-900")}>
      {title}
    </h2>
    {subtitle && (
      <p className={cn("mt-4 text-balance leading-relaxed", light ? "text-white/70" : "text-space-800/65")}>
        {subtitle}
      </p>
    )}
  </FadeIn>
);

export const PageHero = ({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) => (
  <div className="relative overflow-hidden bg-space-900">
    <div className="bg-grid-fawn absolute inset-0 opacity-40" />
    <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-green-500/10 blur-3xl" />
    <div className="relative mx-auto max-w-5xl px-5 pt-32 pb-20 text-center sm:px-8 sm:pt-40 sm:pb-28">
      <FadeIn>
        {eyebrow && (
          <span className="inline-block">
            <EyebrowPill light>{eyebrow}</EyebrowPill>
          </span>
        )}
        <h1 className="mt-4 text-balance text-4xl font-extrabold text-white sm:text-5xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-4 max-w-2xl text-balance text-white/70">{subtitle}</p>}
        {children}
      </FadeIn>
    </div>
  </div>
);

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { EyebrowPill } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn } from "@/components/animation/FadeIn";
import { cn } from "@/utils/cn";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  /** If set, renders `title` as plain text and wraps this phrase in the brand emphasis style instead. */
  emphasis?: { before: string; word: string; after?: string };
  subtitle?: string;
  align?: "start" | "center";
  action?: { label: string; to: string };
  className?: string;
}

export const SectionHeader = ({
  eyebrow,
  title,
  emphasis,
  subtitle,
  align = "center",
  action,
  className,
}: SectionHeaderProps) => {
  const isCenter = align === "center";

  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <FadeIn className={cn(isCenter ? "mx-auto max-w-2xl text-center" : "max-w-2xl")}>
        {eyebrow && (
          <span className="inline-block">
            <EyebrowPill>{eyebrow}</EyebrowPill>
          </span>
        )}
        {emphasis ? (
          <EmphasisHeading
            className="mt-4 text-3xl sm:text-4xl"
            before={emphasis.before}
            emphasis={emphasis.word}
            after={emphasis.after}
          />
        ) : (
          <h2 className="mt-4 text-balance text-3xl font-extrabold text-on-surface sm:text-4xl">{title}</h2>
        )}
        {subtitle && <p className="mt-4 text-balance leading-relaxed text-on-surface-variant">{subtitle}</p>}
      </FadeIn>

      {action && (
        <Link
          to={action.to}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-green-700 hover:text-green-600"
        >
          {action.label}
          <ArrowRight size={16} className="rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
};

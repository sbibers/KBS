import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  fullBleed?: boolean;
  contentClassName?: string;
}

export const Section = ({
  className,
  contentClassName,
  fullBleed = false,
  children,
  ...rest
}: SectionProps) => {
  if (fullBleed) {
    return (
      <section className={cn("w-full py-16 sm:py-24", className)} {...rest}>
        <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", contentClassName)}>{children}</div>
      </section>
    );
  }

  return (
    <section className={cn("mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24", className)} {...rest}>
      {children}
    </section>
  );
};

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

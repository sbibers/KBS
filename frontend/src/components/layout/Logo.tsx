import { cn } from "@/utils/cn";
import logoMark from "@/assets/images/logo_mark.png";
import logoMarkWebp from "@/assets/images/logo_mark.webp";
import logoFull from "@/assets/images/logo.png";
import logoFullWebp from "@/assets/images/logo.webp";

const ALT_TEXT = "KBS - Khalil A. Business Solutions Enterprise Logo";

interface LogoProps {
  /** "light" = sitting on a dark brand surface (navbar/footer/sidebar): gets a white backing chip + light wordmark.
   *  "dark" = sitting on a light surface: no chip needed, navy wordmark. */
  variant?: "light" | "dark";
  className?: string;
  showWordmark?: boolean;
}

export const Logo = ({ variant = "light", className, showWordmark = true }: LogoProps) => {
  const isLight = variant === "light";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg p-1",
          isLight && "bg-white shadow-sm"
        )}
      >
        <picture>
          <source srcSet={logoMarkWebp} type="image/webp" />
          <img
            src={logoMark}
            alt={ALT_TEXT}
            width={238}
            height={237}
            decoding="async"
            className="h-full w-full object-contain"
          />
        </picture>
      </span>
      {showWordmark && (
        <span className={cn("text-lg font-extrabold tracking-tight", isLight ? "text-white" : "text-space-900")}>
          KBS
        </span>
      )}
    </div>
  );
};

/**
 * Full lockup (mark + wordmark + tagline) for prominent, spacious placements
 * (hero, login screen). The source asset is ink-on-transparent in the brand's
 * navy, so on dark brand surfaces it sits on a light card to stay readable.
 */
export const LogoFull = ({ className }: { className?: string }) => (
  <div className={cn("inline-flex items-center justify-center rounded-2xl bg-white px-6 py-5 shadow-premium", className)}>
    <picture>
      <source srcSet={logoFullWebp} type="image/webp" />
      <img
        src={logoFull}
        alt={ALT_TEXT}
        width={711}
        height={271}
        decoding="async"
        className="h-auto w-full max-w-xs object-contain"
      />
    </picture>
  </div>
);

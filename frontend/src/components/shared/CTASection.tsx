import { ArrowRight } from "lucide-react";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { Section } from "@/components/ui/Section";
import { EmphasisHeading } from "@/components/ui/EmphasisHeading";
import { FadeIn } from "@/components/animation/FadeIn";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/MediaImage";

interface CTASectionProps {
  image: string;
  titleBefore: string;
  titleEmphasis: string;
  titleAfter?: string;
  subtitle?: string;
  ctaLabel: string;
  ctaTo: string;
  sectionClassName?: string;
  editorial?: boolean;
}

/** Reusable full-bleed photo CTA block, used at the bottom of every public page. */
export const CTASection = ({
  image,
  titleBefore,
  titleEmphasis,
  titleAfter,
  subtitle,
  ctaLabel,
  ctaTo,
  sectionClassName = "bg-surface",
  editorial = false,
}: CTASectionProps) => (
  <Section fullBleed className={`${sectionClassName} py-0 sm:py-0`} contentClassName="max-w-none px-0 sm:px-0">
    <FadeIn>
      <div
        className={`premium-panel relative flex items-center overflow-hidden ${
          editorial
            ? "min-h-[clamp(24rem,58svh,34rem)] sm:min-h-[clamp(28rem,58svh,34rem)] lg:min-h-[34rem]"
            : "min-h-[clamp(20rem,52svh,28rem)] sm:min-h-[clamp(23rem,52svh,28rem)] lg:min-h-[28rem]"
        }`}
      >
        <MediaImage
          src={image}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover ${
            editorial ? "object-[72%_center] sm:object-[68%_center]" : ""
          }`}
        />
        <div
          className={
            editorial
              ? "absolute inset-0 bg-space-950/65 lg:bg-transparent lg:bg-linear-to-r lg:from-space-950/75 lg:via-space-950/35 lg:to-transparent"
              : "absolute inset-0 bg-space-950/70"
          }
        />
        {!editorial && (
          <>
            <div className="ambient-orb pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />
            <div className="ambient-orb ambient-orb-delayed pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-fawn-400/10 blur-3xl" />
          </>
        )}

        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="max-w-xl">
            <EmphasisHeading
              light
              className="text-3xl sm:text-5xl"
              before={titleBefore}
              emphasis={titleEmphasis}
              after={titleAfter}
            />
            {subtitle && <p className="mt-5 leading-relaxed text-white/75">{subtitle}</p>}
            <LocalizedLink to={ctaTo} className="mt-7 inline-block">
              <Button size="lg" tabIndex={-1}>
                {ctaLabel}
                <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
              </Button>
            </LocalizedLink>
          </div>
        </div>
      </div>
    </FadeIn>
  </Section>
);

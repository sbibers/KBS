import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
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
}: CTASectionProps) => (
  <Section fullBleed className={sectionClassName}>
    <FadeIn>
      <div className="premium-panel group relative flex min-h-[24rem] items-center overflow-hidden rounded-2xl">
        <MediaImage
          src={image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.025]"
        />
        <div className="absolute inset-0 bg-space-950/70" />
        <div className="ambient-orb pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />
        <div className="ambient-orb ambient-orb-delayed pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-fawn-400/10 blur-3xl" />

        <div className="relative max-w-xl p-8 sm:p-14">
          <EmphasisHeading
            light
            className="text-3xl sm:text-5xl"
            before={titleBefore}
            emphasis={titleEmphasis}
            after={titleAfter}
          />
          {subtitle && <p className="mt-5 leading-relaxed text-white/75">{subtitle}</p>}
          <Link to={ctaTo} className="mt-7 inline-block">
            <Button size="lg">
              {ctaLabel}
              <ArrowRight size={18} className="rtl:rotate-180" />
            </Button>
          </Link>
        </div>
      </div>
    </FadeIn>
  </Section>
);

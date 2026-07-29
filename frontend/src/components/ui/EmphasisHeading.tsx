import type { ElementType } from "react";
import { cn } from "@/utils/cn";

interface EmphasisHeadingProps {
  before: string;
  emphasis: string;
  after?: string;
  as?: ElementType;
  light?: boolean;
  className?: string;
}

/**
 * Renders a headline with one emphasized phrase, e.g. "Proven <Results> Across
 * Industries". The reference design used an elegant italic serif for the
 * emphasis; this project's brand type is Cairo-only (no serif, no true
 * italic face), so the same "pull the eye to one phrase" effect is achieved
 * with Cairo's synthesized italic plus a lighter weight and the brand green.
 */
export const EmphasisHeading = ({
  before,
  emphasis,
  after,
  as: Tag = "h2",
  light = false,
  className,
}: EmphasisHeadingProps) => (
  <Tag className={cn("text-balance font-extrabold leading-[1.15]", light ? "text-white" : "text-space-900", className)}>
    {before}
    <span className={cn("font-light italic", light ? "text-green-400" : "text-green-600")}>{emphasis}</span>
    {after}
  </Tag>
);

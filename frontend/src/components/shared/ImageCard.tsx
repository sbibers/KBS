import type { ReactNode } from "react";
import { StaggerChild } from "@/components/animation/FadeIn";
import { cn } from "@/utils/cn";

interface ImageCardProps {
  image: string;
  title: string;
  description?: string;
  badge?: ReactNode;
  className?: string;
  imageClassName?: string;
}

/** Generic photo card: image with optional badge, title, and description. */
export const ImageCard = ({ image, title, description, badge, className, imageClassName }: ImageCardProps) => (
  <StaggerChild className={className}>
    <div className="group h-full overflow-hidden rounded-3xl bg-surface-container-lowest shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-premium-sm">
      <div className={cn("relative h-56 w-full overflow-hidden", imageClassName)}>
        <img
          src={image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {badge && <div className="absolute top-4 rtl:right-4 ltr:left-4">{badge}</div>}
      </div>
      <div className="p-6">
        <h3 className="text-lg font-bold text-on-surface">{title}</h3>
        {description && <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">{description}</p>}
      </div>
    </div>
  </StaggerChild>
);

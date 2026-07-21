import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export const Card = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-3xl border border-space-800/8 bg-white shadow-card",
      className
    )}
    {...rest}
  />
);

export const Badge = ({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "danger" | "gold";
  children: React.ReactNode;
}) => {
  const tones: Record<string, string> = {
    neutral: "bg-space-800/8 text-space-800",
    success: "bg-green-100 text-green-700",
    warning: "bg-fawn-100 text-fawn-700",
    danger: "bg-red-100 text-red-700",
    gold: "bg-fawn-100 text-fawn-700",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>
      {children}
    </span>
  );
};

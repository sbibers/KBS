import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export const SectionLabel = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <div className={cn("flex items-center gap-3", light ? "text-white/65" : "text-on-surface-variant")}>
    <span className={cn("h-px w-9 shrink-0", light ? "bg-green-400" : "bg-green-600")} />
    <span className="text-xs font-bold uppercase tracking-[0.2em]">{children}</span>
  </div>
);

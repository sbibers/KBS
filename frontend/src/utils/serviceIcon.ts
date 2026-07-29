import { Calculator, Landmark, Code2, Briefcase, type LucideIcon } from "lucide-react";

export type ServiceCategory = "accounting" | "tax" | "programming" | "generic";

export const pickServiceCategory = (title: string): ServiceCategory => {
  const t = title.toLowerCase();
  if (t.includes("tax")) return "tax";
  if (t.includes("system")) return "programming";
  if (t.includes("account")) return "accounting";
  if (t.includes("program") || t.includes("software") || t.includes("tech")) return "programming";
  return "generic";
};

const icons: Record<ServiceCategory, LucideIcon> = {
  accounting: Calculator,
  tax: Landmark,
  programming: Code2,
  generic: Briefcase,
};

export const pickServiceIcon = (title: string): LucideIcon => icons[pickServiceCategory(title)];

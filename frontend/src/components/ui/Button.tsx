import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-green-500 text-white shadow-premium-sm hover:bg-green-600 hover:shadow-premium-sm focus-visible:outline-green-600",
  secondary:
    "bg-space-800 text-white shadow-card hover:bg-space-700 hover:shadow-premium-sm focus-visible:outline-space-700",
  outline:
    "border border-space-800/15 text-space-800 hover:bg-space-800/5 hover:shadow-card focus-visible:outline-space-700",
  ghost: "text-space-800 hover:bg-space-800/5 focus-visible:outline-space-700",
  danger: "bg-red-600 text-white shadow-card hover:bg-red-700 hover:shadow-premium-sm focus-visible:outline-red-700",
};

const sizes: Record<Size, string> = {
  sm: "text-sm px-3.5 py-2 gap-1.5",
  md: "text-sm px-5 py-2.5 gap-2",
  lg: "text-base px-7 py-3.5 gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-semibold",
          "transition-[color,background-color,border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
          "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985]",
          "disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60 motion-reduce:transform-none motion-reduce:transition-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...rest}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          icon
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

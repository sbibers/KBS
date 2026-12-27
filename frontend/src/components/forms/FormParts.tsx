import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { LocalizedLink } from "@/components/routing/LocalizedLink";
import { RequiredMark } from "@/components/ui/Field";
import { cn } from "@/utils/cn";

/** "Fields marked with * are required." shown at the top of every public form. */
export const RequiredLegend = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  return (
    <p className={cn("text-xs text-on-surface-variant", className)}>
      <span aria-hidden="true" className="font-bold text-red-600">* </span>
      {t("forms.requiredLegend")}
    </p>
  );
};

/** Schema for the mandatory privacy consent checkbox. */
export const privacyConsentSchema = (t: (key: string) => string) =>
  z.boolean().refine((value) => value === true, { message: t("forms.privacyRequired") });

interface PrivacyConsentProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  error?: string;
}

/** Required "I agree to the Privacy Policy" checkbox placed before every submit button. */
export const PrivacyConsent = forwardRef<HTMLInputElement, PrivacyConsentProps>(({ error, id, ...rest }, ref) => {
  const { t } = useTranslation();
  const fieldId = id ?? "privacyConsent";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={fieldId}
          type="checkbox"
          aria-invalid={!!error}
          aria-required="true"
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border accent-green-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600",
            error ? "border-red-500" : "border-space-800/30"
          )}
          {...rest}
        />
        <label htmlFor={fieldId} className="cursor-pointer text-sm leading-6 text-space-800">
          {t("forms.privacyConsentBefore")}
          <LocalizedLink
            to="/privacy-policy"
            target="_blank"
            rel="noopener"
            className="font-semibold text-green-700 underline underline-offset-2 hover:text-green-800"
          >
            {t("forms.privacyConsentLink")}
          </LocalizedLink>
          {t("forms.privacyConsentAfter")}
          <RequiredMark />
        </label>
      </div>
      {error && (
        <span id={`${fieldId}-error`} role="alert" className="ps-8 text-xs font-medium text-red-600">
          {error}
        </span>
      )}
    </div>
  );
});
PrivacyConsent.displayName = "PrivacyConsent";

/** Form-level message: validation summary, server error, or success. */
export const FormAlert = ({ tone, children }: { tone: "error" | "success"; children: ReactNode }) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={cn(
      "flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-medium",
      tone === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-800"
    )}
  >
    {tone === "error" ? (
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
    ) : (
      <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
    )}
    <div>{children}</div>
  </div>
);

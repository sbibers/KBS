import { type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes, forwardRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/utils/cn";

/** Red asterisk for required fields, with a spoken "required" for screen readers. */
export const RequiredMark = () => {
  const { t } = useTranslation();
  return (
    <>
      <span aria-hidden="true" className="ms-0.5 text-red-600">*</span>
      <span className="sr-only"> ({t("forms.required")})</span>
    </>
  );
};

interface FieldWrapperProps {
  label?: string;
  error?: string;
  hint?: string;
  htmlFor?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  labelClassName?: string;
}

export const FieldWrapper = ({
  label,
  error,
  hint,
  htmlFor,
  required,
  children,
  className,
  labelClassName,
}: FieldWrapperProps) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    {label && (
      <label htmlFor={htmlFor} className={cn("text-sm font-semibold text-space-800", labelClassName)}>
        {label}
        {required && <RequiredMark />}
      </label>
    )}
    {children}
    {hint && !error && (
      <span id={htmlFor ? `${htmlFor}-hint` : undefined} className="text-xs text-space-800/50">
        {hint}
      </span>
    )}
    {error && (
      <span id={htmlFor ? `${htmlFor}-error` : undefined} className="text-xs font-medium text-red-600" role="alert">
        {error}
      </span>
    )}
  </div>
);

const baseFieldClasses =
  "w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-space-900 placeholder:text-space-900/35 transition-[border-color,box-shadow,background-color] duration-300 ease-out focus:border-green-500/60 focus:outline-none focus:ring-2 focus:ring-green-500/30 motion-reduce:transition-none";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  labelClassName?: string;
  /** Icon/button rendered inside the field on the trailing edge (e.g. a password show/hide toggle). */
  endAdornment?: ReactNode;
}

// `required` only marks the field visually and for assistive technology;
// validation messages come from the form schema, not the browser bubble.
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className, labelClassName, endAdornment, required, ...rest }, ref) => {
    const fieldId = id ?? (typeof rest.name === "string" ? rest.name : undefined);
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={fieldId} labelClassName={labelClassName} required={required}>
        <div className="relative">
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={!!error}
            aria-required={required || undefined}
            aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
            className={cn(
              baseFieldClasses,
              error ? "border-red-400" : "border-space-800/12",
              endAdornment && "pe-11",
              className
            )}
            {...rest}
          />
          {endAdornment && (
            <div className="absolute inset-y-0 inset-e-0 flex items-center pe-3.5">{endAdornment}</div>
          )}
        </div>
      </FieldWrapper>
    );
  }
);
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className, rows = 5, required, ...rest }, ref) => {
    const fieldId = id ?? (typeof rest.name === "string" ? rest.name : undefined);
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={fieldId} required={required}>
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          aria-invalid={!!error}
          aria-required={required || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(baseFieldClasses, "resize-y", error ? "border-red-400" : "border-space-800/12", className)}
          {...rest}
        />
      </FieldWrapper>
    );
  }
);
Textarea.displayName = "Textarea";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, className, children, required, ...rest }, ref) => {
    const fieldId = id ?? (typeof rest.name === "string" ? rest.name : undefined);
    return (
      <FieldWrapper label={label} error={error} hint={hint} htmlFor={fieldId} required={required}>
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-required={required || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(baseFieldClasses, "appearance-none", error ? "border-red-400" : "border-space-800/12", className)}
          {...rest}
        >
          {children}
        </select>
      </FieldWrapper>
    );
  }
);
Select.displayName = "Select";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, id, className, ...rest }, ref) => {
    const fieldId = id ?? (typeof rest.name === "string" ? rest.name : undefined);
    return (
      <label htmlFor={fieldId} className="flex items-center gap-2.5 text-sm font-medium text-space-800">
        <input
          ref={ref}
          id={fieldId}
          type="checkbox"
          className={cn(
            "h-4.5 w-4.5 rounded border-space-800/25 text-green-500 focus:ring-green-500/40",
            className
          )}
          {...rest}
        />
        {label}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { Service } from "@/types/models";
import { pick } from "@/utils/localized";
import { RequiredMark } from "./Field";

interface ServicePickerProps {
  services: Service[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  emptyOption?: string;
  error?: string;
  language: string;
  required?: boolean;
}

export const ServicePicker = ({
  services,
  value,
  onChange,
  label,
  placeholder,
  emptyOption,
  error,
  language,
  required = false,
}: ServicePickerProps) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const fieldId = useId();
  const listId = `${fieldId}-listbox`;
  const options = emptyOption
    ? [{ value: "", label: emptyOption }, ...services.map((service) => ({
        value: String(service.id),
        label: pick(service.titleEn, service.titleAr, language),
      }))]
    : services.map((service) => ({
        value: String(service.id),
        label: pick(service.titleEn, service.titleAr, language),
      }));
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  const openList = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setActiveIndex(index);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(activeIndex);
      else openList();
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      if (event.key === "Home") setActiveIndex(0);
      else if (event.key === "End") setActiveIndex(options.length - 1);
      else {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((current) => (current + direction + options.length) % options.length);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label id={`${fieldId}-label`} className="text-sm font-semibold text-space-800">
        {label}
        {required && <RequiredMark />}
      </label>
      <button
        type="button"
        role="combobox"
        aria-labelledby={`${fieldId}-label`}
        aria-controls={listId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={!!error}
        aria-required={required || undefined}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        aria-activedescendant={open ? `${fieldId}-option-${activeIndex}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`group flex w-full items-center justify-between gap-3 rounded-xl border bg-surface/70 px-4 py-2.5 text-start text-sm transition-all duration-200 hover:border-space-800/20 hover:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/30 ${
          error ? "border-red-400" : open ? "border-green-500/60 bg-white shadow-premium-sm" : "border-space-800/10"
        }`}
      >
        <span className={selectedOption ? "truncate font-medium text-space-900" : "truncate text-space-900/55"}>
          {selectedOption?.label ?? placeholder}
        </span>
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${open ? "bg-green-100 text-green-700" : "bg-white text-space-800/55 group-hover:text-green-700"}`}>
          <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-space-800/10 bg-white p-2 shadow-premium">
          <ul id={listId} role="listbox" aria-labelledby={`${fieldId}-label`} className="max-h-72 space-y-1 overflow-y-auto overscroll-contain pe-1">
            {options.map((option, index) => {
              const selected = option.value === value;
              const active = index === activeIndex;
              return (
                <li
                  key={option.value || "empty"}
                  id={`${fieldId}-option-${index}`}
                  role="option"
                  aria-selected={selected}
                  onPointerMove={() => setActiveIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    choose(index);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm transition-colors ${
                    selected
                      ? "bg-green-50 font-semibold text-green-800"
                      : active
                        ? "bg-space-50 text-space-950"
                        : "text-space-800 hover:bg-space-50"
                  }`}
                >
                  <span>{option.label}</span>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${selected ? "bg-green-600 text-white" : "text-transparent"}`}>
                    <Check size={14} strokeWidth={3} />
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {error && <span id={`${fieldId}-error`} className="text-xs font-medium text-red-600" role="alert">{error}</span>}
    </div>
  );
};

import { useEffect, useRef } from "react";
import { useInView, animate, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { formatNumber } from "@/utils/localized";
import { premiumEase } from "./motionPresets";

interface CounterProps {
  value: string;
  className?: string;
}

const parseValue = (raw: string) => {
  const match = raw.match(/-?\d[\d,.]*/);
  if (!match) return { number: null, prefix: "", suffix: raw };
  const numberPart = match[0];
  const number = parseFloat(numberPart.replace(/,/g, ""));
  const index = raw.indexOf(numberPart);
  return {
    number: Number.isFinite(number) ? number : null,
    prefix: raw.slice(0, index),
    suffix: raw.slice(index + numberPart.length),
  };
};

export const Counter = ({ value, className }: CounterProps) => {
  const { i18n } = useTranslation();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const { number, prefix, suffix } = parseValue(value);

  useEffect(() => {
    if (!isInView || number === null) return;

    const updateDisplay = (latest: number) => {
      const rounded = Number.isInteger(number) ? Math.round(latest) : Math.round(latest * 10) / 10;
      if (ref.current) {
        ref.current.textContent = `${prefix}${formatNumber(rounded, i18n.language)}${suffix}`;
      }
    };

    if (reduceMotion) {
      updateDisplay(number);
      return;
    }

    const controls = animate(0, number, {
      duration: 1.45,
      ease: premiumEase,
      onUpdate: updateDisplay,
    });
    return () => controls.stop();
  }, [isInView, number, prefix, suffix, i18n.language, reduceMotion]);

  if (number === null) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    );
  }

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatNumber(0, i18n.language)}
      {suffix}
    </span>
  );
};

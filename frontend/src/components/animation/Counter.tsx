import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";
import { useTranslation } from "react-i18next";
import { formatNumber } from "@/utils/localized";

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
  const { number, prefix, suffix } = parseValue(value);
  const [display, setDisplay] = useState(number === null ? "" : "0");

  useEffect(() => {
    if (!isInView || number === null) return;
    const controls = animate(0, number, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const rounded = Number.isInteger(number) ? Math.round(latest) : Math.round(latest * 10) / 10;
        setDisplay(formatNumber(rounded, i18n.language));
      },
    });
    return () => controls.stop();
  }, [isInView, number, i18n.language]);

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
      {display}
      {suffix}
    </span>
  );
};

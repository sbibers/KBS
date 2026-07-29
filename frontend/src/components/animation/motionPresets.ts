import type { Variants } from "framer-motion";

export const premiumEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const revealVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.995 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.03,
      staggerChildren: 0.08,
    },
  },
};

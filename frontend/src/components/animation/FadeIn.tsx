import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { premiumEase, revealVariants, staggerContainer } from "./motionPresets";

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}

export const FadeIn = ({ children, delay = 0, y = 20, className, once = true }: FadeInProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once, amount: 0.18, margin: "0px 0px -6% 0px" }}
      variants={{
        hidden: { opacity: 0, y, scale: 0.995 },
        visible: { opacity: 1, y: 0, scale: 1 },
      }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.72, delay, ease: premiumEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerGroup = ({ children, className }: { children: ReactNode; className?: string }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -5% 0px" }}
      variants={reduceMotion ? undefined : staggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerChild = ({ children, className }: { children: ReactNode; className?: string }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={reduceMotion ? undefined : revealVariants}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.64, ease: premiumEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

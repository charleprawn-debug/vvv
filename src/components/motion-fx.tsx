import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface MotionProps { children: ReactNode; className?: string; delay?: number; strength?: number }
const ease = [0.22, 1, 0.36, 1] as const;

export function Tilt({ children, className = "" }: MotionProps) {
  return <div className={className}>{children}</div>;
}

export function Reveal({ children, className = "", delay = 0 }: MotionProps) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: Math.min(delay, 0.3), ease }}>{children}</motion.div>;
}

export function RevealOnView({ children, className = "", delay = 0 }: MotionProps) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, delay: Math.min(delay, 0.3), ease }}>{children}</motion.div>;
}

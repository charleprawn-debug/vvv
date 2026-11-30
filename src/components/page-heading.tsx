import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function PageHeading({ title, description, image, eyebrow, children }: { title: string; description: string; image: string; eyebrow: string; children?: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <section className="relative mb-6 overflow-hidden rounded-[1.75rem] border border-white/[0.07] bg-card">
      <motion.img src={image} alt="" aria-hidden="true" loading="eager" className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
        initial={reduce ? false : { scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/20" />
      <motion.div className="relative z-10 max-w-xl px-5 py-8 sm:px-8 sm:py-12"
        initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <p className="mb-3 text-xs font-semibold text-primary-glow">{eyebrow}</p>
        <h1 className="text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
        {children && <div className="mt-5 flex flex-wrap items-center gap-3">{children}</div>}
      </motion.div>
    </section>
  );
}

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export function PageHeading({ title, description, image: _image, eyebrow, children }: { title: string; description: string; image: string; eyebrow: string; children?: ReactNode }) {
  return <section className="relative mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white"><div className="sky-dots pointer-events-none absolute inset-0 opacity-30" /><motion.div className="relative z-10 max-w-2xl px-5 py-7 sm:px-8 sm:py-9" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}><p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-primary">{eyebrow}</p><h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">{title}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">{description}</p>{children && <div className="mt-5 flex flex-wrap items-center gap-3">{children}</div>}</motion.div></section>;
}

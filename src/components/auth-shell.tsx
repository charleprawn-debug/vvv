import { Link } from "wouter";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Check } from "lucide-react";

const points = ["Free to join, always", "Rewards credited in minutes", "Cash out in USDT"];

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_minmax(520px,46%)]">
      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">
        <Link href="/"><BrandLogo size="sm" /></Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-muted-foreground">{footer}</div>}
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Winzy</p>
      </div>
      <aside className="relative m-3 hidden overflow-hidden rounded-[2rem] bg-ink p-12 text-white lg:flex lg:flex-col">
        <div className="sky-dots absolute inset-0 opacity-25" />
        <div className="absolute -bottom-40 -end-40 h-[30rem] w-[30rem] rounded-full bg-sky-500/30 blur-3xl" />
        <div className="relative mt-auto">
          <p className="font-display text-5xl font-extrabold leading-[1.05]">Small moments.<br /><span className="text-sky-300">Real rewards.</span></p>
          <ul className="mt-8 space-y-3">{points.map((p) => <li key={p} className="flex items-center gap-3 text-white/75"><span className="grid h-6 w-6 place-items-center rounded-full bg-sky-400 text-ink"><Check className="h-3.5 w-3.5" /></span>{p}</li>)}</ul>
          <div className="mt-12 flex items-center gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"><div className="flex -space-x-2">{["S", "O", "L"].map((x) => <span key={x} className="grid h-9 w-9 place-items-center rounded-full bg-sky-300 text-sm font-extrabold text-ink ring-2 ring-ink">{x}</span>)}</div><p className="text-sm text-white/70"><span className="font-bold text-white">85,000+ people</span> earn with Winzy</p></div>
        </div>
      </aside>
    </div>
  );
}

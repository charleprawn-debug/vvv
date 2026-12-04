import { Link } from "wouter";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Check, ShieldCheck, Sparkles, Wallet } from "lucide-react";

const points = [["Earn with confidence", ShieldCheck], ["Rewards credited clearly", Sparkles], ["Cash out in USDT", Wallet]] as const;
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(390px,44%)]">
    <div className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16"><Link href="/"><BrandLogo size="sm" /></Link><div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10"><div className="mb-8 lg:hidden"><p className="text-sm font-extrabold text-primary">Welcome to Winzy</p><p className="mt-2 text-sm text-muted-foreground">A clearer way to earn from your free time.</p></div><h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>{subtitle && <p className="mt-2 leading-6 text-muted-foreground">{subtitle}</p>}<div className="mt-8">{children}</div>{footer && <div className="mt-8 text-sm text-muted-foreground">{footer}</div>}</div><p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Winzy</p></div>
    <aside className="relative m-4 hidden overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-primary to-sky-400 p-10 text-white lg:flex lg:flex-col lg:p-12"><div className="sky-dots absolute inset-0 opacity-30" /><div className="relative flex items-center justify-between"><BrandLogo size="sm" tone="light" /><span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Rewards made simple</span></div><div className="relative mt-auto"><p className="max-w-md text-5xl font-extrabold leading-[1.04]">A better way to use your free time.</p><p className="mt-5 max-w-sm text-base leading-7 text-blue-100">Discover games, surveys and apps you actually want to try.</p><ul className="mt-8 space-y-3">{points.map(([text, Icon]) => <li key={text} className="flex items-center gap-3 text-sm font-semibold text-white/90"><span className="grid h-8 w-8 place-items-center rounded-full bg-white/15"><Icon className="h-4 w-4" /></span>{text}</li>)}</ul></div></aside>
  </div>;
}

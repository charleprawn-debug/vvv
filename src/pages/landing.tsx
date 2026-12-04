import { Link } from "wouter";
import { useState } from "react";
import { ArrowRight, Check, ClipboardList, Gamepad2, Menu, ShieldCheck, Sparkles, Wallet, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";

const highlights = [
  { icon: Gamepad2, title: "Games", text: "Play and earn" },
  { icon: ClipboardList, title: "Surveys", text: "Share your opinion" },
  { icon: Zap, title: "Apps", text: "Discover new rewards" },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/"><BrandLogo size="sm" /></Link>
        <nav className="hidden items-center gap-2 text-sm font-semibold text-muted-foreground md:flex">
          <a href="#ways" className="rounded-lg px-3 py-2 transition-colors hover:bg-secondary hover:text-primary">Ways to earn</a>
          <Link href="/login"><Button variant="ghost" className="font-bold text-slate-600">Sign in</Button></Link>
          <Link href="/register"><Button className="rounded-xl bg-primary px-5 font-bold shadow-brand">Join free</Button></Link>
        </nav>
        <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-border text-slate-700 md:hidden" aria-label="Menu">{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {menuOpen && <div className="border-t border-border bg-white px-4 py-3 md:hidden"><div className="grid grid-cols-2 gap-2"><Link href="/login"><Button variant="outline" className="w-full rounded-xl">Sign in</Button></Link><Link href="/register"><Button className="w-full rounded-xl">Join free</Button></Link></div></div>}
    </header>

    <main>
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="pointer-events-none absolute -start-24 -top-24 h-72 w-72 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -end-24 bottom-0 h-80 w-80 rounded-full bg-cyan-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_.9fr] lg:gap-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-primary"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Trusted rewards platform</div>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">Turn your free time into <span className="text-primary">real rewards.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-500 sm:text-lg">Play games, answer surveys and discover new apps. Everything you earn stays in one simple wallet.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/register"><Button size="lg" className="group h-13 w-full rounded-xl bg-primary px-7 font-extrabold shadow-brand sm:w-auto">Start earning free <ArrowRight className="ms-2 h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" /></Button></Link><Link href="/login"><Button size="lg" variant="outline" className="h-13 w-full rounded-xl border-border px-7 font-bold text-slate-700 sm:w-auto">I have an account</Button></Link></div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-bold text-slate-500"><span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> Secure</span><span className="flex items-center gap-1.5"><Wallet className="h-4 w-4 text-primary" /> USDT payouts</span><span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" /> Free to join</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-sm rounded-[2rem] border border-blue-100 bg-gradient-to-br from-[#004fc7] via-[#075fd7] to-[#078fd8] p-6 text-white shadow-brand-lg sm:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgba(255,255,255,.28),transparent_35%)]" />
            <div className="relative"><BrandLogo size="md" tone="light" /><p className="mt-16 text-sm font-semibold text-blue-100">Your earning space</p><p className="mt-2 text-3xl font-extrabold">Simple. Clear. Rewarding.</p><div className="mt-8 space-y-3">{highlights.map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/15"><Icon className="h-4 w-4" /></span><div><p className="text-sm font-extrabold">{title}</p><p className="text-xs text-blue-100">{text}</p></div></div>)}</div><div className="mt-8 flex items-center gap-2 text-xs font-bold text-blue-100"><Sparkles className="h-4 w-4" /> One wallet for every reward</div></div>
          </div>
        </div>
      </section>

      <section id="ways" className="px-4 py-12 sm:px-6 sm:py-16"><div className="mx-auto max-w-6xl"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-extrabold text-primary">Ways to earn</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Choose what fits your day.</h2></div><p className="max-w-md text-sm leading-6 text-slate-500">Clear opportunities, one focused space, and a wallet that keeps everything together.</p></div><div className="mt-7 grid gap-3 sm:grid-cols-3">{highlights.map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-primary"><Icon className="h-5 w-5" /></span><div><h3 className="font-extrabold text-slate-950">{title}</h3><p className="mt-1 text-xs text-slate-500">{text}</p></div></div>)}</div></div></section>
    </main>

    <footer className="border-t border-border bg-white px-4 py-6 sm:px-6"><div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><BrandLogo size="sm" /><p className="mt-1 text-xs text-slate-500">Small moments. Real rewards.</p></div><div className="flex flex-wrap gap-4 text-sm font-bold text-slate-500"><Link href="/login" className="hover:text-primary">Sign in</Link><Link href="/register" className="hover:text-primary">Join free</Link><Link href="/privacy" className="hover:text-primary">Privacy</Link><Link href="/terms" className="hover:text-primary">Terms</Link></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} Winzy</p></div></footer>
  </div>;
}

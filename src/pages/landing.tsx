import { Link } from "wouter";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Gamepad2, ClipboardList, Clapperboard, Coins, Menu, X, ShieldCheck, Zap, Smartphone, Gift, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BrandLogo } from "@/components/brand-logo";

const ways = [
  { icon: Gamepad2, title: "Play games", text: "Reach a level, get credited. Pick from hand-picked titles that actually pay.", span: "md:col-span-2", tag: "Most popular" },
  { icon: ClipboardList, title: "Answer surveys", text: "Five minutes of your opinion, straight into your wallet.", span: "", tag: "" },
  { icon: Clapperboard, title: "Watch & try", text: "Short videos and app trials for spare moments.", span: "", tag: "" },
  { icon: Gift, title: "Invite friends", text: "Bring people you know and earn alongside them every time they complete an offer.", span: "md:col-span-2", tag: "Bonus" },
];

const steps = [
  { t: "Sign up in 30 seconds", d: "Just an email and a username. No card, no fees, ever." },
  { t: "Pick what you enjoy", d: "Games, surveys or quick tasks — every offer shows exactly what it pays." },
  { t: "Cash out in USDT", d: "Request a payout to your wallet as soon as you reach the minimum." },
];

const faqs = [
  { q: "Is Winzy free?", a: "Yes. Creating an account and completing offers costs nothing. You never pay to earn." },
  { q: "How do I get paid?", a: "Your earnings land in your Winzy wallet. When you're ready, request a withdrawal in USDT to your own wallet address." },
  { q: "How long do rewards take to appear?", a: "Most offers credit within minutes. Some partners need to confirm completion first, which can take a little longer." },
  { q: "Can I use Winzy on my phone?", a: "Absolutely. Winzy is built mobile-first, so everything works just as well on your phone as on a laptop." },
];

const ticker = ["+$2.40 · Sara completed a survey", "+$11.00 · Omar reached level 20", "+$0.80 · Lina watched a video", "+$6.50 · Yousef tried a new app", "+$25.00 · Maya cashed out", "+$3.20 · Adam finished a quiz"];

export default function Landing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 glass border-b border-border/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/"><BrandLogo size="sm" /></Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground md:flex">
            <a href="#ways" className="hover:text-foreground">Ways to earn</a>
            <a href="#steps" className="hover:text-foreground">How it works</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link href="/login"><Button variant="ghost" className="rounded-full font-bold">Sign in</Button></Link>
            <Link href="/register"><Button className="rounded-full bg-ink px-5 font-bold text-white hover:bg-ink/90">Join free</Button></Link>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-full border border-border bg-white md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
        {open && (
          <div className="border-t border-border bg-white px-5 pb-6 pt-3 md:hidden">
            {[["#ways", "Ways to earn"], ["#steps", "How it works"], ["#faq", "FAQ"]].map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-border/60 py-3.5 font-semibold">{l}</a>)}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link href="/login"><Button variant="outline" className="h-12 w-full rounded-full font-bold">Sign in</Button></Link>
              <Link href="/register"><Button className="h-12 w-full rounded-full bg-ink font-bold text-white">Join free</Button></Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative px-5 pb-16 pt-12 sm:px-8 sm:pt-20 lg:pb-24">
          <div className="sky-dots pointer-events-none absolute inset-x-0 top-0 h-[520px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-sky-700 ring-1 ring-sky-200"><span className="h-2 w-2 rounded-full bg-mint" /> Payouts sent every day</span>
              <h1 className="mt-6 text-[2.75rem] font-extrabold leading-[1.02] text-ink sm:text-6xl lg:text-7xl">
                Your free time<br />is worth <span className="relative inline-block"><span className="relative z-10">something.</span><span className="absolute inset-x-0 bottom-1 -z-0 h-4 rounded-full bg-sky-200 sm:h-5" /></span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">Winzy pays you for the small things — a game, a survey, a quick video. Collect it all in one wallet and cash out in USDT whenever you like.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/register"><Button size="lg" className="sky-gradient shadow-brand h-14 w-full rounded-full border-0 px-8 text-base font-extrabold sm:w-auto">Start earning — it's free <ArrowRight className="ms-2 h-5 w-5 rtl:rotate-180" /></Button></Link>
                <Link href="/login"><Button size="lg" variant="outline" className="h-14 w-full rounded-full border-2 border-ink/10 bg-white px-8 text-base font-bold sm:w-auto">I have an account</Button></Link>
              </div>
              <div className="mt-10 grid max-w-md grid-cols-3 divide-x divide-border rtl:divide-x-reverse">
                {[["85K+", "members"], ["$1.2M", "paid out"], ["4.8★", "rating"]].map(([v, l]) => <div key={l} className="px-4 first:ps-0"><p className="font-display text-2xl font-extrabold text-ink">{v}</p><p className="text-xs font-semibold text-muted-foreground">{l}</p></div>)}
              </div>
            </div>

            {/* Visual */}
            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-sky-200 via-sky-100 to-transparent blur-2xl" />
              <div className="relative rounded-[2.25rem] border border-white bg-white p-3 shadow-[0_40px_80px_-40px_rgba(3,105,161,.45)]">
                <div className="rounded-[1.75rem] bg-ink p-6 text-white">
                  <div className="flex items-center justify-between"><BrandLogo size="sm" tone="light" /><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-sky-300">WALLET</span></div>
                  <p className="mt-8 text-xs font-semibold text-white/50">Balance</p>
                  <p className="font-display text-5xl font-extrabold tracking-tight">$84.<span className="text-sky-300">20</span></p>
                  <div className="mt-5 flex h-16 items-end gap-1.5">{[30, 45, 28, 60, 52, 75, 68, 90, 82, 100].map((h, i) => <div key={i} className="flex-1 rounded-t-md bg-sky-400/80" style={{ height: `${h}%`, opacity: .35 + i * .065 }} />)}</div>
                </div>
                <div className="space-y-2 p-3">
                  {[{ i: Gamepad2, n: "Dragon Quest — Level 15", v: "+$4.50" }, { i: ClipboardList, n: "Lifestyle survey", v: "+$1.20" }, { i: Coins, n: "Cash out to USDT", v: "Sent", ok: true }].map((r) => (
                    <div key={r.n} className="flex items-center gap-3 rounded-2xl bg-sky-soft/70 p-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sky-600 shadow-sm"><r.i className="h-5 w-5" /></span>
                      <p className="flex-1 text-sm font-bold">{r.n}</p>
                      <span className={`text-sm font-extrabold ${r.ok ? "text-mint" : "text-sky-600"}`}>{r.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="drift absolute -right-3 -top-5 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-sky-100 sm:-right-8"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Today</p><p className="font-display text-lg font-extrabold text-mint">+$12.80</p></div>
            </div>
          </div>
        </section>

        {/* Ticker */}
        <div className="overflow-hidden border-y border-border bg-white py-4" dir="ltr">
          <div className="marquee flex w-max gap-10 whitespace-nowrap text-sm font-semibold text-muted-foreground">
            {[...ticker, ...ticker].map((x, i) => <span key={i} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-sky-400" />{x}</span>)}
          </div>
        </div>

        {/* Ways */}
        <section id="ways" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <h2 className="max-w-xl text-4xl font-extrabold text-ink sm:text-5xl">Four ways to fill your wallet.</h2>
              <p className="max-w-sm text-muted-foreground">Mix and match. Every offer shows the reward up front, so you always know what a task is worth.</p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {ways.map((w, i) => (
                <div key={w.title} className={`group relative overflow-hidden rounded-[1.75rem] p-7 sm:p-8 ${w.span} ${i === 0 ? "bg-ink text-white" : i === 3 ? "sky-gradient" : "surface"}`}>
                  <div className="flex items-start justify-between">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${i === 0 ? "bg-sky-400 text-ink" : i === 3 ? "bg-white/20 text-white" : "bg-sky-soft text-sky-600"}`}><w.icon className="h-6 w-6" /></span>
                    {w.tag && <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${i === 0 ? "bg-white/10 text-sky-300" : "bg-white/20 text-white"}`}>{w.tag}</span>}
                  </div>
                  <h3 className="mt-10 text-2xl font-bold">{w.title}</h3>
                  <p className={`mt-2 max-w-md text-sm leading-relaxed ${i === 0 ? "text-white/60" : i === 3 ? "text-white/85" : "text-muted-foreground"}`}>{w.text}</p>
                  <ArrowUpRight className={`absolute bottom-7 end-7 h-6 w-6 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 ${i === 0 || i === 3 ? "text-white/40" : "text-sky-300"}`} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section id="steps" className="scroll-mt-20 bg-white px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-sm font-bold text-sky-600">How it works</p>
              <h2 className="mt-3 text-4xl font-extrabold text-ink sm:text-5xl">From sign-up to payout in three steps.</h2>
              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {[{ i: ShieldCheck, t: "Secure account" }, { i: Zap, t: "Fast crediting" }, { i: Smartphone, t: "Works on any phone" }].map((x) => <div key={x.t} className="flex items-center gap-2.5 rounded-2xl bg-sky-soft px-4 py-3 text-sm font-bold"><x.i className="h-4 w-4 text-sky-600" />{x.t}</div>)}
              </div>
            </div>
            <ol className="relative space-y-4">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-5 rounded-[1.75rem] border border-border p-6 sm:p-8">
                  <span className="font-display text-5xl font-extrabold leading-none text-sky-200">{i + 1}</span>
                  <div><h3 className="text-xl font-bold text-ink">{s.t}</h3><p className="mt-2 leading-relaxed text-muted-foreground">{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-4xl font-extrabold text-ink sm:text-5xl">Questions, answered.</h2>
            <Accordion type="single" collapsible className="mt-10 space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`f${i}`} className="surface border px-6">
                  <AccordionTrigger className="py-5 text-start text-base font-bold hover:no-underline">{f.q}</AccordionTrigger>
                  <AccordionContent className="pb-5 leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-ink px-7 py-14 text-center text-white sm:px-14 sm:py-20">
            <div className="sky-dots absolute inset-0 opacity-30" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-4xl font-extrabold sm:text-5xl">Your first reward is a few minutes away.</h2>
              <ul className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/70">{["Free forever", "No card needed", "Cash out in USDT"].map((x) => <li key={x} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sky-300" />{x}</li>)}</ul>
              <Link href="/register"><Button size="lg" className="mt-9 h-14 rounded-full bg-sky-400 px-9 text-base font-extrabold text-ink hover:bg-sky-300">Create my account <ArrowRight className="ms-2 h-5 w-5 rtl:rotate-180" /></Button></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div><BrandLogo size="sm" /><p className="mt-3 text-sm text-muted-foreground">Small moments, real rewards.</p></div>
          <div className="flex gap-6 text-sm font-semibold text-muted-foreground"><Link href="/login" className="hover:text-foreground">Sign in</Link><Link href="/register" className="hover:text-foreground">Join free</Link><a href="#faq" className="hover:text-foreground">FAQ</a></div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Winzy</p>
        </div>
      </footer>
    </div>
  );
}

import { Link } from "wouter";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, ClipboardList, Gamepad2, Gift, Menu, ShieldCheck, Sparkles, Wallet, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import heroImg from "@/assets/winzy-hero.jpg";
import gamesImg from "@/assets/winzy-games.jpg";
import friendsImg from "@/assets/winzy-friends.jpg";

const ways = [
  { icon: Gamepad2, title: "Play games", text: "Complete levels and earn rewards from carefully selected games." },
  { icon: ClipboardList, title: "Answer surveys", text: "Share your opinion in a few minutes and get paid." },
  { icon: Zap, title: "Try new apps", text: "Discover useful apps and earn for your time." },
  { icon: Gift, title: "Invite friends", text: "Grow together and earn when your friends participate." },
];
const faqs = [
  ["Is Winzy free?", "Yes. Joining Winzy and completing available activities is completely free."],
  ["How do I get paid?", "Your rewards go to your Winzy wallet and can be withdrawn in USDT."],
  ["How fast are rewards credited?", "Most activities are credited within minutes, depending on partner confirmation."],
  ["Can I use Winzy on my phone?", "Yes. Winzy is designed mobile-first and works on modern phones and computers."],
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/"><BrandLogo size="sm" /></Link>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
          <a href="#ways" className="transition-colors hover:text-primary">Ways to earn</a>
          <a href="#how" className="transition-colors hover:text-primary">How it works</a>
          <a href="#faq" className="transition-colors hover:text-primary">FAQ</a>
        </nav>
        <div className="hidden items-center gap-2 md:flex"><Link href="/login"><Button variant="ghost" className="font-bold text-slate-600">Sign in</Button></Link><Link href="/register"><Button className="rounded-xl bg-primary px-5 font-bold shadow-brand">Join free</Button></Link></div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-border text-slate-700 md:hidden" aria-label="Menu">{menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {menuOpen && <div className="border-t border-border bg-white px-4 py-3 md:hidden"><div className="space-y-1">{[["#ways", "Ways to earn"], ["#how", "How it works"], ["#faq", "FAQ"]].map(([href, label]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-bold text-slate-700 hover:bg-secondary">{label}</a>)}</div><div className="mt-3 grid grid-cols-2 gap-2"><Link href="/login"><Button variant="outline" className="w-full rounded-xl">Sign in</Button></Link><Link href="/register"><Button className="w-full rounded-xl">Join free</Button></Link></div></div>}
    </header>

    <main>
      <section className="relative overflow-hidden border-b border-border bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[.95fr_1.05fr] lg:gap-16 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-primary"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Trusted rewards platform</div>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-[1.06] tracking-tight text-slate-950 sm:text-6xl">Turn your free time into <span className="text-primary">real rewards.</span></h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-500 sm:text-lg">Play games, answer surveys and discover new apps. One simple wallet for everything you earn.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/register"><Button size="lg" className="group h-13 w-full rounded-xl bg-primary px-7 font-extrabold shadow-brand sm:w-auto">Start earning free <ArrowRight className="ms-2 h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" /></Button></Link><Link href="/login"><Button size="lg" variant="outline" className="h-13 w-full rounded-xl border-border px-7 font-bold text-slate-700 sm:w-auto">I have an account</Button></Link></div>
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-6 text-xs font-bold text-slate-500"><span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> Secure</span><span className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-primary" /> Fast credit</span><span className="flex items-center gap-1.5"><Wallet className="h-4 w-4 text-primary" /> USDT payouts</span></div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .75, delay: .1 }} className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -inset-4 rounded-[2.2rem] bg-blue-50" /><div className="relative overflow-hidden rounded-[1.75rem] border border-blue-100 bg-slate-100 shadow-2xl"><img src={heroImg} alt="Winzy rewards" className="aspect-[4/3] w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" /><div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/20 bg-white/95 p-3 shadow-lg backdrop-blur"><div><p className="text-[10px] font-bold text-slate-500">Wallet balance</p><p className="text-xl font-extrabold text-slate-950">$84.20 <span className="text-xs text-primary">USDT</span></p></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-700">+ $4.50 today</span></div></div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-border bg-slate-50/70 px-4 py-5 sm:px-6"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-bold text-slate-500 sm:justify-between"><span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Curated opportunities</span><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Secure account</span><span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" /> One simple wallet</span><span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-500" /> No card required</span></div></section>

      <section id="ways" className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24"><div className="mx-auto max-w-6xl"><div className="max-w-xl"><p className="text-sm font-extrabold text-primary">Ways to earn</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">Simple choices. Clear rewards.</h2><p className="mt-4 leading-7 text-slate-500">Choose what fits your day. Every opportunity is presented clearly before you start.</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{ways.map(({ icon: Icon, title, text }, index) => <motion.div whileHover={{ y: -4 }} key={title} className={`rounded-2xl border p-5 ${index === 0 ? "border-primary/25 bg-blue-50" : "border-border bg-white"}`}><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-100 text-primary"><Icon className="h-5 w-5" /></span><h3 className="mt-5 font-extrabold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></motion.div>)}</div></div></section>

      <section id="how" className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 sm:py-24"><div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16"><div className="overflow-hidden rounded-2xl border border-border"><img src={friendsImg} alt="People earning together" className="aspect-[4/3] w-full object-cover" /></div><div><p className="text-sm font-extrabold text-primary">How it works</p><h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">From your first click to your first payout.</h2><div className="mt-8 space-y-5">{[["01", "Create your account", "Sign up with your email. No card and no complicated setup."], ["02", "Choose an opportunity", "Pick a game, survey or app that matches your interests."], ["03", "Withdraw your rewards", "Track your balance and cash out to your own USDT wallet."]].map(([number, title, text]) => <div key={number} className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-sm font-extrabold text-white">{number}</span><div><h3 className="font-extrabold text-slate-950">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{text}</p></div></div>)}</div></div></div></section>

      <section id="faq" className="scroll-mt-20 border-t border-border bg-slate-50/70 px-4 py-16 sm:px-6 sm:py-24"><div className="mx-auto max-w-4xl"><div className="text-center"><p className="text-sm font-extrabold text-primary">FAQ</p><h2 className="mt-3 text-3xl font-extrabold text-slate-950 sm:text-5xl">Questions, answered.</h2></div><div className="mt-10 space-y-3">{faqs.map(([question, answer]) => <details key={question} className="group rounded-2xl border border-border bg-white px-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-extrabold text-slate-900"><span>{question}</span><ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" /></summary><p className="border-t border-border pb-5 pt-4 text-sm leading-6 text-slate-500">{answer}</p></details>)}</div></div></section>

      <section className="px-4 py-12 sm:px-6 sm:py-20"><div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-6 py-9 text-white shadow-brand sm:flex-row sm:items-center sm:px-10"><div><h2 className="text-2xl font-extrabold sm:text-3xl">Your next reward is waiting.</h2><p className="mt-2 text-sm text-blue-100">Join free and explore opportunities made for you.</p></div><Link href="/register"><Button size="lg" className="w-full rounded-xl bg-white font-extrabold text-primary hover:bg-blue-50 sm:w-auto">Create my account <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" /></Button></Link></div></section>
    </main>
    <footer className="border-t border-border bg-white px-4 py-8 sm:px-6"><div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><BrandLogo size="sm" /><p className="mt-2 text-xs text-slate-500">Small moments. Real rewards.</p></div><div className="flex gap-5 text-sm font-bold text-slate-500"><Link href="/login" className="hover:text-primary">Sign in</Link><Link href="/register" className="hover:text-primary">Join free</Link><a href="#faq" className="hover:text-primary">FAQ</a></div><p className="text-xs text-slate-400">© {new Date().getFullYear()} Winzy</p></div></footer>
  </div>;
}

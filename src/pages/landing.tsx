import { Link } from "wouter";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView, animate, useMotionValue } from "framer-motion";
import { useEffect } from "react";
import { ArrowRight, Gamepad2, ClipboardList, Clapperboard, Gift, Menu, X, ShieldCheck, Zap, Wallet, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BrandLogo } from "@/components/brand-logo";
import heroImg from "@/assets/winzy-hero.jpg";
import gamesImg from "@/assets/winzy-games.jpg";
import friendsImg from "@/assets/winzy-friends.jpg";

const ease = [0.22, 1, 0.36, 1] as const;
const up = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };

function InView({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} className={className}>{children}</motion.div>;
}

function Counter({ to, prefix = "", decimals = 2 }: { to: number; prefix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const v = useMotionValue(0);
  const [txt, setTxt] = useState((0).toFixed(decimals));
  useEffect(() => { if (!inView) return; const c = animate(v, to, { duration: 1.8, ease }); const u = v.on("change", (x) => setTxt(x.toFixed(decimals))); return () => { c.stop(); u(); }; }, [inView]);
  return <span ref={ref} className="num">{prefix}{txt}</span>;
}

const ways = [
  { icon: Gamepad2, title: "Play games", text: "Hit a level, get credited. Titles picked because they actually pay out." },
  { icon: ClipboardList, title: "Answer surveys", text: "A few minutes of your opinion, straight into your wallet." },
  { icon: Clapperboard, title: "Watch & try", text: "Short videos and app trials for the spare moments in your day." },
  { icon: Gift, title: "Invite friends", text: "Earn alongside the people you bring, every time they complete an offer." },
];
const steps = [
  { t: "Create your account", d: "Email and a username. No card, no fees, ever." },
  { t: "Pick what you enjoy", d: "Every offer shows exactly what it pays before you start." },
  { t: "Cash out in USDT", d: "Send your balance to your own wallet once you reach the minimum." },
];
const faqs = [
  { q: "Is Winzy free?", a: "Yes. Creating an account and completing offers costs nothing. You never pay to earn." },
  { q: "How do I get paid?", a: "Earnings land in your Winzy wallet. When you're ready, request a withdrawal in USDT to your own wallet address." },
  { q: "How long do rewards take to appear?", a: "Most offers credit within minutes. Some partners confirm completion first, which can take a little longer." },
  { q: "Does it work on my phone?", a: "Yes. Winzy is built for phones first, and works just as well on a laptop." },
];
const marquee = ["Games", "Surveys", "App trials", "Videos", "Referrals", "USDT payouts", "Daily offers", "Boosted rewards"];

export default function Landing() {
  const [open, setOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <motion.header initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease }} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl border border-white/[0.08] bg-background/70 px-4 backdrop-blur-xl sm:h-16 sm:px-6">
          <Link href="/"><BrandLogo size="sm" /></Link>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground md:flex">
            <a href="#ways" className="transition-colors hover:text-foreground">Ways to earn</a>
            <a href="#steps" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#faq" className="transition-colors hover:text-foreground">FAQ</a>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link href="/login"><Button variant="ghost" className="rounded-xl font-bold">Sign in</Button></Link>
            <Link href="/register"><Button className="rounded-xl bg-primary px-5 font-bold text-primary-foreground hover:bg-primary/90">Join free</Button></Link>
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/[0.08] bg-card p-4 md:hidden">
            {[["#ways", "Ways to earn"], ["#steps", "How it works"], ["#faq", "FAQ"]].map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-white/[0.06] py-3.5 font-semibold">{l}</a>)}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/login"><Button variant="outline" className="h-12 w-full rounded-xl font-bold">Sign in</Button></Link>
              <Link href="/register"><Button className="h-12 w-full rounded-xl font-bold">Join free</Button></Link>
            </div>
          </motion.div>
        )}
      </motion.header>

      <main>
        {/* Hero */}
        <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden">
          <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0">
            <motion.img initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease }} src={heroImg} alt="Player earning rewards on his phone" width={1024} height={1280} className="h-full w-full object-cover object-[65%_30%] lg:object-[80%_30%]" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10 lg:bg-gradient-to-r lg:from-background lg:via-background/80 lg:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

          <motion.div style={{ y: textY }} className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pb-20 pt-28 sm:px-8 lg:justify-center lg:pb-0">
            <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-2xl">
              <motion.span variants={up} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-sky-300 backdrop-blur"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" /><span className="relative h-2 w-2 rounded-full bg-mint" /></span> Payouts sent every day</motion.span>
              <motion.h1 variants={up} className="mt-6 text-[2.9rem] font-extrabold leading-[0.98] tracking-tight sm:text-7xl lg:text-[5.5rem]">Play more.<br /><span className="text-sky-400">Get paid</span> for it.</motion.h1>
              <motion.p variants={up} className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">Games, surveys and quick tasks that pay real money. Everything lands in one wallet you can cash out in USDT.</motion.p>
              <motion.div variants={up} className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/register"><Button size="lg" className="group h-14 w-full rounded-xl px-8 text-base font-extrabold sm:w-auto">Start earning free <ArrowRight className="ms-2 h-5 w-5 transition-transform group-hover:translate-x-1 rtl:rotate-180" /></Button></Link>
                <Link href="/login"><Button size="lg" variant="outline" className="h-14 w-full rounded-xl border-white/15 bg-white/[0.03] px-8 text-base font-bold backdrop-blur sm:w-auto">I have an account</Button></Link>
              </motion.div>
              <motion.div variants={up} className="mt-10 flex items-center gap-6 text-sm text-muted-foreground">
                {[{ i: ShieldCheck, t: "Secure" }, { i: Zap, t: "Fast credit" }, { i: Wallet, t: "USDT payouts" }].map((x) => <span key={x.t} className="flex items-center gap-2"><x.i className="h-4 w-4 text-sky-400" />{x.t}</span>)}
              </motion.div>
            </motion.div>

            {/* floating cards */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.9, ease }} className="absolute end-8 top-36 hidden xl:block">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="w-64 rounded-2xl border border-white/10 bg-card/80 p-4 backdrop-blur-xl">
                <p className="text-xs text-muted-foreground">Wallet balance</p>
                <p className="mt-1 font-display text-3xl font-extrabold">$<Counter to={84.2} /></p>
                <div className="mt-3 flex h-10 items-end gap-1">{[30, 45, 28, 60, 52, 75, 68, 90, 82, 100].map((h, i) => <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 1.1 + i * 0.05, duration: 0.6, ease }} className="flex-1 rounded-sm bg-sky-400" style={{ opacity: 0.3 + i * 0.07 }} />)}</div>
              </motion.div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2, duration: 0.9, ease }} className="absolute bottom-24 end-24 hidden xl:block">
              <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-card/80 p-3 pe-5 backdrop-blur-xl">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint/15 text-mint"><Gamepad2 className="h-5 w-5" /></span>
                <div><p className="text-sm font-bold">Level 15 reached</p><p className="text-xs text-muted-foreground">Dragon Quest</p></div>
                <span className="ms-3 font-extrabold text-mint">+$4.50</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        {/* Marquee */}
        <div className="relative border-y border-white/[0.06] bg-card/40 py-5">
          <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
            <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} className="flex shrink-0 gap-12 pe-12">
              {[...marquee, ...marquee].map((m, i) => <span key={i} className="flex items-center gap-12 whitespace-nowrap font-display text-xl font-bold text-muted-foreground/70 sm:text-2xl">{m}<Star className="h-4 w-4 fill-sky-400 text-sky-400" /></span>)}
            </motion.div>
          </div>
        </div>

        {/* Ways */}
        <section id="ways" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-7xl">
            <InView className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <motion.h2 variants={up} className="max-w-xl text-4xl font-extrabold tracking-tight sm:text-6xl">Four ways to fill your wallet.</motion.h2>
              <motion.p variants={up} className="max-w-sm text-muted-foreground">Mix and match. Every offer shows its reward up front, so you always know what a task is worth.</motion.p>
            </InView>
            <InView className="mt-14 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
              <motion.div variants={up} className="group relative min-h-[420px] overflow-hidden rounded-3xl lg:row-span-2">
                <img src={gamesImg} alt="Playing a mobile game with a controller" loading="lazy" width={1280} height={832} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-9">
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Most popular</span>
                  <h3 className="mt-4 text-3xl font-extrabold sm:text-4xl">Play games, earn per level.</h3>
                  <p className="mt-2 max-w-md text-muted-foreground">{ways[0].text}</p>
                </div>
              </motion.div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {ways.slice(1).map((w) => (
                  <motion.div key={w.title} variants={up} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} className="rounded-3xl border border-white/[0.07] bg-card p-7 transition-colors hover:border-sky-500/40">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-400"><w.icon className="h-6 w-6" /></span>
                    <h3 className="mt-8 text-xl font-bold">{w.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
                  </motion.div>
                ))}
                <motion.div variants={up} className="flex flex-col justify-between rounded-3xl bg-primary p-7 text-primary-foreground">
                  <p className="text-sm font-bold opacity-80">Average offer credit</p>
                  <p className="mt-6 font-display text-5xl font-extrabold">~<Counter to={5} decimals={0} /> min</p>
                </motion.div>
              </div>
            </InView>
          </div>
        </section>

        {/* Steps with image */}
        <section id="steps" className="scroll-mt-24 px-5 pb-24 sm:px-8 lg:pb-32">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <InView>
              <motion.div variants={up} className="relative overflow-hidden rounded-3xl">
                <img src={friendsImg} alt="Friends earning together on their phones" loading="lazy" width={1280} height={832} className="aspect-[4/3] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                <div className="absolute bottom-5 start-5 end-5 flex items-center justify-between rounded-2xl border border-white/10 bg-card/80 p-4 backdrop-blur-xl">
                  <div><p className="text-xs text-muted-foreground">Withdrawal</p><p className="font-bold">Sent to USDT wallet</p></div>
                  <span className="flex items-center gap-1.5 rounded-full bg-mint/15 px-3 py-1 text-sm font-bold text-mint"><Check className="h-4 w-4" /> Done</span>
                </div>
              </motion.div>
            </InView>
            <InView>
              <motion.p variants={up} className="text-sm font-bold text-sky-400">How it works</motion.p>
              <motion.h2 variants={up} className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">From sign-up to payout in three steps.</motion.h2>
              <ol className="mt-10 space-y-2">
                {steps.map((s, i) => (
                  <motion.li key={s.t} variants={up} className="group flex gap-5 rounded-2xl p-5 transition-colors hover:bg-card">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-sky-500/30 font-display font-extrabold text-sky-400 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">{i + 1}</span>
                    <div><h3 className="text-lg font-bold">{s.t}</h3><p className="mt-1 text-muted-foreground">{s.d}</p></div>
                  </motion.li>
                ))}
              </ol>
            </InView>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-white/[0.06] px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <InView><motion.h2 variants={up} className="text-4xl font-extrabold tracking-tight sm:text-5xl">Questions, answered.</motion.h2><motion.p variants={up} className="mt-4 text-muted-foreground">Anything else? Reach us from your account settings.</motion.p></InView>
            <InView>
              <Accordion type="single" collapsible className="space-y-3">
                {faqs.map((f, i) => (
                  <motion.div key={f.q} variants={up}>
                    <AccordionItem value={`f${i}`} className="rounded-2xl border border-white/[0.07] bg-card px-6">
                      <AccordionTrigger className="py-5 text-start text-base font-bold hover:no-underline">{f.q}</AccordionTrigger>
                      <AccordionContent className="pb-5 leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </InView>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-24 sm:px-8">
          <InView>
            <motion.div variants={up} className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-sky-500/20 bg-card px-7 py-16 text-center sm:px-14 sm:py-24">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }} className="pointer-events-none absolute -top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[conic-gradient(from_0deg,transparent,hsl(199_89%_48%/.25),transparent_40%)]" />
              <div className="relative">
                <h2 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight sm:text-6xl">Your first reward is minutes away.</h2>
                <ul className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">{["Free forever", "No card needed", "Cash out in USDT"].map((x) => <li key={x} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sky-400" />{x}</li>)}</ul>
                <Link href="/register"><Button size="lg" className="group mt-10 h-14 rounded-xl px-9 text-base font-extrabold">Create my account <ArrowRight className="ms-2 h-5 w-5 transition-transform group-hover:translate-x-1 rtl:rotate-180" /></Button></Link>
              </div>
            </motion.div>
          </InView>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div><BrandLogo size="sm" /><p className="mt-3 text-sm text-muted-foreground">Small moments, real rewards.</p></div>
          <div className="flex gap-6 text-sm font-semibold text-muted-foreground"><Link href="/login" className="hover:text-foreground">Sign in</Link><Link href="/register" className="hover:text-foreground">Join free</Link><a href="#faq" className="hover:text-foreground">FAQ</a></div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Winzy</p>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useGetDashboardStats, useGetBalance, useListPlatforms, useGetMe } from "@workspace/api-client-react";
import { ArrowUpRight, CheckCircle2, ChevronRight, Clock3, ExternalLink, Gamepad2, LayoutGrid, Sparkles, TrendingUp, WalletCards, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Layout } from "@/components/layout";
import { Reveal } from "@/components/motion-fx";

const money = (value?: string | number | null) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(value ?? 0));
function buildOfferUrl(template: string, userId: number) { return template.replace(/\{USER_ID\}/g, String(userId)).replace(/\[USER_ID\]/g, String(userId)).replace(/%7BUSER_ID%7D/g, String(userId)); }

export default function Dashboard() {
  const { data: stats_, isLoading: statsLoading } = useGetDashboardStats();
  const { data: balanceData, isLoading: balanceLoading } = useGetBalance();
  const { data: platformsData } = useListPlatforms();
  const { data: user } = useGetMe();
  const [featuredPlatform, setFeaturedPlatform] = useState<any>(null);
  useEffect(() => { const list = platformsData?.platforms ?? []; setFeaturedPlatform(list.find((p: any) => p.placement === "homepage" && p.isEnabled && p.apiEndpoint) ?? list.find((p: any) => p.isEnabled && p.apiEndpoint) ?? null); }, [platformsData]);
  const offerUrl = featuredPlatform && user?.id ? buildOfferUrl(featuredPlatform.apiEndpoint, user.id) : featuredPlatform?.apiEndpoint;

  const platforms: any[] = (platformsData?.platforms ?? []).filter((p: any) => p.isEnabled && p.apiEndpoint);
  const boosts = ["+20% Boost", "Hot", "New", "+10% Boost"];
  const stats = [
    { label: "All-time earned", value: stats_?.totalEarned, icon: TrendingUp, color: "text-emerald-400" },
    { label: "Withdrawn", value: stats_?.totalWithdrawn, icon: CheckCircle2, color: "text-foreground" },
    { label: "In review", value: stats_?.pendingWithdrawals, icon: Clock3, color: "text-amber-400" },
  ];

  return <Layout><div className="space-y-5">
    <section className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
      <div className="balance-glow relative overflow-hidden rounded-xl border border-white/[0.07] p-5 sm:p-6">
        <div className="sky-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom_right,black,transparent_70%)]" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><WalletCards className="h-4 w-4 text-sky-400" />Wallet balance</p>
            {balanceLoading ? <Skeleton className="mt-3 h-11 w-44 bg-white/10" /> : <p className="num mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl">${money(balanceData?.balance)} <span className="text-base font-bold text-sky-400">USDT</span></p>}
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/platforms"><Button className="h-10 rounded-lg bg-sky-500 px-4 font-bold text-white hover:bg-sky-400"><Gamepad2 className="me-2 h-4 w-4" />Earn</Button></Link>
            <Link href="/withdraw"><Button variant="outline" className="h-10 rounded-lg border-white/10 bg-white/5 px-4 font-bold text-white hover:bg-white/10 hover:text-white">Cash out <ArrowUpRight className="ms-1.5 h-4 w-4" /></Button></Link>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 divide-x divide-white/[0.07] overflow-hidden rounded-xl border border-white/[0.07] bg-card rtl:divide-x-reverse">
        {stats.map((m) => <div key={m.label} className="flex min-w-0 flex-col justify-between gap-3 p-4">
          <m.icon className={`h-4 w-4 ${m.color}`} />
          <div className="min-w-0"><p className="truncate text-[11px] font-semibold text-muted-foreground">{m.label}</p>{statsLoading ? <Skeleton className="mt-1 h-6 w-16 bg-white/10" /> : <p className={`num truncate text-xl font-extrabold ${m.color}`}>${money(m.value)}</p>}</div>
        </div>)}
      </div>
    </section>

    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">Offers for you <span className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />Live</span></h2>
        <Link href="/transactions" className="flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground">History <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" /></Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {!platformsData ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[118px] rounded-xl bg-card" />) : platforms.length === 0 ? <div className="col-span-full rounded-xl border border-dashed border-white/10 bg-card p-6 text-center text-sm text-muted-foreground">New offerwalls are on the way.</div> : platforms.map((p: any, i: number) => {
          const active = featuredPlatform?.id === p.id;
          return <button key={p.id} type="button" onClick={() => setFeaturedPlatform(p)} className={`offer-card relative flex flex-col items-start gap-3 rounded-xl border border-white/[0.07] bg-card p-4 text-start ${active ? "active-ring" : ""}`}>
            <span className="absolute end-2.5 top-2.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-400">{boosts[i % boosts.length]}</span>
            <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-lg bg-elevated">{p.logoUrl ? <img src={p.logoUrl} alt="" className="h-full w-full object-cover" /> : <span className="text-sm font-extrabold text-sky-400">{p.name.slice(0, 2).toUpperCase()}</span>}</span>
            <span className="w-full min-w-0"><span className="block truncate text-sm font-bold">{p.name}</span><span className="block truncate text-[11px] text-muted-foreground">{p.description || "Games, surveys & tasks"}</span></span>
          </button>;
        })}
      </div>
    </section>

    <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-bold"><LayoutGrid className="h-4 w-4 shrink-0 text-sky-400" /><span className="truncate">{featuredPlatform?.name ?? "Offerwall"}</span></p>
        {offerUrl && <a href={offerUrl} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-sky-400 hover:bg-elevated">Open <ExternalLink className="h-3 w-3" /></a>}
      </div>
      {featuredPlatform && offerUrl ? <iframe key={featuredPlatform.id} src={offerUrl} className="block w-full border-0 bg-background" style={{ height: "min(680px, 75vh)" }} allow="fullscreen" title={featuredPlatform.name} /> : !platformsData ? <div className="space-y-3 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg bg-elevated" />)}</div> : <div className="grid min-h-[260px] place-items-center p-8 text-center"><div><Zap className="mx-auto h-7 w-7 text-sky-400" /><p className="mt-3 font-bold">Pick an offerwall above to start</p><Link href="/platforms"><Button className="mt-4 rounded-lg bg-sky-500 font-bold text-white hover:bg-sky-400"><Sparkles className="me-2 h-4 w-4" />All offerwalls</Button></Link></div></div>}
    </section>
  </div></Layout>;
}

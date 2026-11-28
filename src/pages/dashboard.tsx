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
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: balanceData, isLoading: balanceLoading } = useGetBalance();
  const { data: platformsData } = useListPlatforms();
  const { data: user } = useGetMe();
  const [featuredPlatform, setFeaturedPlatform] = useState<any>(null);
  useEffect(() => { const list = platformsData?.platforms ?? []; setFeaturedPlatform(list.find((p: any) => p.placement === "homepage" && p.isEnabled && p.apiEndpoint) ?? list.find((p: any) => p.isEnabled && p.apiEndpoint) ?? null); }, [platformsData]);
  const offerUrl = featuredPlatform && user?.id ? buildOfferUrl(featuredPlatform.apiEndpoint, user.id) : featuredPlatform?.apiEndpoint;
  const metrics = [
    { label: "Available now", value: balanceData?.balance, icon: WalletCards, tone: "red" },
    { label: "All-time earned", value: stats?.totalEarned, icon: TrendingUp, tone: "dark" },
    { label: "Withdrawn", value: stats?.totalWithdrawn, icon: CheckCircle2, tone: "soft" },
    { label: "In review", value: stats?.pendingWithdrawals, icon: Clock3, tone: "soft" },
  ];

  return <Layout><div className="space-y-6">
    <Reveal><section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink p-6 text-white sm:p-8">
        <div className="sky-dots absolute inset-0 opacity-25" />
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between"><p className="text-sm font-semibold text-white/60">Wallet balance</p><span className="rounded-full bg-sky-400/15 px-3 py-1 text-[11px] font-bold text-sky-300">USDT</span></div>
          {balanceLoading ? <Skeleton className="mt-4 h-14 w-48 bg-white/10" /> : <p className="mt-3 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">${money(balanceData?.balance)}</p>}
          <p className="mt-2 text-sm text-white/50">Hi {user?.username ?? "there"} — ready for your next reward?</p>
          <div className="mt-8 flex flex-wrap gap-3 sm:mt-auto sm:pt-8">
            <Link href="/platforms"><Button className="h-12 rounded-full bg-sky-400 px-6 font-extrabold text-ink hover:bg-sky-300"><Gamepad2 className="me-2 h-4 w-4" />Start earning</Button></Link>
            <Link href="/withdraw"><Button variant="outline" className="h-12 rounded-full border-white/20 bg-transparent px-6 font-bold text-white hover:bg-white/10 hover:text-white">Cash out <ArrowUpRight className="ms-2 h-4 w-4" /></Button></Link>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {metrics.slice(1).concat([]).map((metric) => <div key={metric.label} className="surface flex flex-col p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-soft text-sky-600"><metric.icon className="h-5 w-5" /></span><p className="mt-auto pt-6 text-xs font-semibold text-muted-foreground">{metric.label}</p>{statsLoading ? <Skeleton className="mt-1 h-7 w-20" /> : <p className="font-display text-2xl font-extrabold text-ink">${money(metric.value)}</p>}</div>)}
        <Link href="/transactions" className="surface flex flex-col p-5 transition-colors hover:border-sky-300"><span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-sky-300"><Clock3 className="h-5 w-5" /></span><p className="mt-auto pt-6 text-xs font-semibold text-muted-foreground">Full history</p><p className="flex items-center gap-1 font-display text-lg font-extrabold text-ink">View all <ChevronRight className="h-4 w-4 rtl:rotate-180" /></p></Link>
      </div>
    </section></Reveal>

    <Reveal delay={.08}><section className="surface overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-soft text-sky-600"><LayoutGrid className="h-5 w-5" /></span><div><h2 className="flex items-center gap-2 text-lg font-bold">Offers for you <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Live</span></h2><p className="text-xs text-muted-foreground">{featuredPlatform?.name ?? "Choose an offerwall to get started"}</p></div></div>
        <div className="flex items-center gap-2"><Link href="/platforms"><Button variant="outline" size="sm" className="h-9 rounded-full text-xs font-bold">All offerwalls</Button></Link>{offerUrl && <a href={offerUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full px-3 py-2 text-xs font-bold text-sky-700 hover:bg-sky-soft">Open <ExternalLink className="h-3 w-3" /></a>}</div>
      </div>
      {featuredPlatform && offerUrl ? <iframe key={featuredPlatform.id} src={offerUrl} className="w-full border-0" style={{ height: "min(680px, 75vh)" }} allow="fullscreen" title={featuredPlatform.name} /> : <div className="grid min-h-[380px] place-items-center px-6 py-14 text-center"><div><span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sky-soft text-sky-600"><Zap className="h-7 w-7" /></span><h3 className="mt-5 text-lg font-bold">No offers loaded yet</h3><p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Pick an offerwall and your tasks will appear right here.</p><Link href="/platforms"><Button className="sky-gradient mt-6 rounded-full border-0 px-6 font-bold"><Sparkles className="me-2 h-4 w-4" />Browse offerwalls</Button></Link></div></div>}
    </section></Reveal>
  </div></Layout>;
}

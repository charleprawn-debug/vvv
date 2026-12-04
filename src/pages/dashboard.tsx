import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useGetBalance, useListPlatforms, useGetMe } from "@workspace/api-client-react";
import { ArrowUpRight, Gamepad2, LayoutGrid, Maximize2, Minimize2, Sparkles, WalletCards, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Layout } from "@/components/layout";

const money = (value?: string | number | null) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(value ?? 0));
function buildOfferUrl(template: string, userId: number) { return template.replace(/\{USER_ID\}/g, String(userId)).replace(/\[USER_ID\]/g, String(userId)).replace(/%7BUSER_ID%7D/g, String(userId)); }

export default function Dashboard() {
  const { data: balanceData, isLoading: balanceLoading } = useGetBalance();
  const { data: platformsData } = useListPlatforms();
  const { data: user } = useGetMe();
  const [featuredPlatform, setFeaturedPlatform] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const list = platformsData?.platforms ?? [];
    setFeaturedPlatform(list.find((p: any) => p.placement === "homepage" && p.isEnabled && p.apiEndpoint) ?? list.find((p: any) => p.isEnabled && p.apiEndpoint) ?? null);
  }, [platformsData]);

  const offerUrl = featuredPlatform && user?.id ? buildOfferUrl(featuredPlatform.apiEndpoint, user.id) : featuredPlatform?.apiEndpoint;

  return <Layout><div className="space-y-6">
    <section><div className="balance-glow relative overflow-hidden rounded-2xl p-5 text-white sm:p-7"><div className="sky-dots pointer-events-none absolute inset-0 opacity-20" /><div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="flex items-center gap-2 text-xs font-bold text-blue-100"><WalletCards className="h-4 w-4" /> Wallet balance</p>{balanceLoading ? <Skeleton className="mt-3 h-11 w-44 bg-white/20" /> : <p className="num mt-2 text-4xl font-extrabold sm:text-5xl">${money(balanceData?.balance)} <span className="text-base text-blue-100">USDT</span></p>}<p className="mt-2 text-xs text-blue-100">Available to withdraw when you reach the minimum.</p></div><div className="flex gap-2"><Link href="/platforms"><Button className="h-10 rounded-xl bg-white px-4 font-extrabold text-primary hover:bg-blue-50"><Gamepad2 className="me-2 h-4 w-4" />Earn now</Button></Link><Link href="/withdraw"><Button variant="outline" className="h-10 rounded-xl border-white/30 bg-white/10 px-4 font-bold text-white hover:bg-white/20 hover:text-white">Cash out <ArrowUpRight className="ms-1 h-4 w-4" /></Button></Link></div></div></div></section>
    <section className={`${isExpanded ? "fixed inset-0 z-50 flex flex-col rounded-none" : "overflow-hidden rounded-2xl"} border border-border bg-white shadow-sm`}><div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5"><p className="flex min-w-0 items-center gap-2 text-sm font-extrabold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-primary"><LayoutGrid className="h-4 w-4" /></span><span className="truncate">{featuredPlatform?.name ?? "Your earning space"}</span></p>{offerUrl && <button type="button" onClick={() => setIsExpanded((expanded) => !expanded)} className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-primary hover:bg-blue-50" title={isExpanded ? "Restore frame" : "Expand frame"} aria-label={isExpanded ? "Restore frame" : "Expand frame"}>{isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}{isExpanded ? "Restore" : "Expand"}</button>}</div>{featuredPlatform && offerUrl ? <iframe key={featuredPlatform.id} src={offerUrl} className={isExpanded ? "min-h-0 w-full flex-1 border-0 bg-white" : "block min-h-[520px] w-full border-0 bg-white"} style={isExpanded ? undefined : { height: "min(820px, 82vh)" }} allow="fullscreen" title={featuredPlatform.name} /> : <div className="grid min-h-[280px] place-items-center p-8 text-center"><div><Zap className="mx-auto h-8 w-8 text-primary" /><p className="mt-3 font-extrabold text-slate-900">Choose an opportunity to begin</p><Link href="/platforms"><Button className="mt-4 rounded-xl bg-primary font-bold"><Sparkles className="me-2 h-4 w-4" />Browse opportunities</Button></Link></div></div>}</section>
  </div></Layout>;
}

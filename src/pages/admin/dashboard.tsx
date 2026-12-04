import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Activity, ArrowDownUp, ArrowRight, Clock3, Gamepad2, Percent, RotateCcw,
  Save, TrendingUp, UserPlus, Users, Wallet, RefreshCw,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { AdminLayout as Layout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { customFetch } from "@/lib/api-client/custom-fetch";

const palette = ["#1268d6", "#15a58a", "#ed9b32", "#7959dc", "#e15c72", "#2d9ac4"];
const ranges = [7, 30, 90, 365] as const;
type Range = (typeof ranges)[number];
type AdminAnalytics = {
  days: number;
  daily: { date: string; earnings: number; withdrawals: number; newUsers: number; transactions: number }[];
  sources: { name: string; amount: number; count: number }[];
  totals: { earnings: number; withdrawals: number; newUsers: number; transactions: number };
};
type RewardSettings = { defaultRewardSharePercent: number; updatedAt: string | null };

const money = (value: string | number | null | undefined) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed)
    ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parsed)
    : "0.00";
};
const dayLabel = (value: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${value}T00:00:00`));

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-white px-3 py-2.5 text-xs shadow-xl">
      <p className="mb-1 font-bold text-slate-800">{label}</p>
      {payload.map((point: any) => (
        <p key={point.dataKey} className="py-0.5 font-semibold" style={{ color: point.color }}>
          {point.name}: {point.dataKey === "newUsers" || point.dataKey === "transactions" ? Number(point.value).toLocaleString() : `${money(point.value)} USDT`}
        </p>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [range, setRange] = useState<Range>(30);
  const [defaultShare, setDefaultShare] = useState("90");
  const [savingShare, setSavingShare] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const queryClient = useQueryClient();
  const statsQuery = useGetAdminStats({ query: { refetchInterval: 60_000 } });
  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics", range],
    queryFn: () => customFetch<AdminAnalytics>(`/api/dashboard/admin-analytics?days=${range}`),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
  const rewardSettingsQuery = useQuery({
    queryKey: ["admin-reward-settings"],
    queryFn: () => customFetch<RewardSettings>("/api/admin/reward-settings"),
  });
  useEffect(() => {
    if (rewardSettingsQuery.data) setDefaultShare(String(rewardSettingsQuery.data.defaultRewardSharePercent));
  }, [rewardSettingsQuery.data]);
  const stats = statsQuery.data;
  const analytics = analyticsQuery.data;

  const cards = [
    { label: "Registered users", value: stats?.totalUsers?.toLocaleString(), sub: `${stats?.activeUsers ?? 0} active accounts`, icon: Users, tone: "blue" },
    { label: "New today", value: stats?.newUsersToday?.toLocaleString(), sub: "Accounts created today", icon: UserPlus, tone: "violet" },
    { label: "Wallet balance", value: `${money(stats?.totalBalanceInSystem)} USDT`, sub: "Across all user wallets", icon: Wallet, tone: "amber" },
    { label: "Withdrawn all time", value: `${money(stats?.totalWithdrawnAllTime)} USDT`, sub: `${stats?.withdrawalsToday ?? 0} requests today`, icon: ArrowDownUp, tone: "green" },
    { label: "Awaiting review", value: stats?.pendingWithdrawals?.toLocaleString(), sub: "Pending withdrawal requests", icon: Clock3, tone: "rose" },
    { label: "Live offerwalls", value: stats?.totalPlatforms?.toLocaleString(), sub: "Connected reward sources", icon: Gamepad2, tone: "cyan" },
  ];
  const toneClass: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100", violet: "bg-violet-50 text-violet-700 ring-violet-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100", green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100", cyan: "bg-cyan-50 text-cyan-700 ring-cyan-100",
  };

  const resetChartView = () => {
    setRange(30);
    void queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
  };
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
    void queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
  };
  const saveDefaultShare = async () => {
    const value = Number(defaultShare);
    if (!defaultShare.trim() || !Number.isFinite(value) || value < 0 || value > 100 || Math.round(value * 100) !== value * 100) {
      setShareMessage("Enter a percentage from 0 to 100 with up to 2 decimal places.");
      return;
    }
    setSavingShare(true);
    setShareMessage("");
    try {
      const saved = await customFetch<RewardSettings>("/api/admin/reward-settings", {
        method: "PATCH",
        body: JSON.stringify({ defaultRewardSharePercent: value }),
      });
      queryClient.setQueryData(["admin-reward-settings"], saved);
      setDefaultShare(String(saved.defaultRewardSharePercent));
      setShareMessage("Default share saved successfully.");
    } catch {
      setShareMessage("Could not save the default share. Please try again.");
    } finally {
      setSavingShare(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-[1500px] space-y-6">
        <section className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live system overview
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Admin dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">A live view of users, rewards, withdrawals, and platform activity.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={refresh} className="gap-2 rounded-xl">
              <RefreshCw className={`h-4 w-4 ${analyticsQuery.isFetching || statsQuery.isFetching ? "animate-spin" : ""}`} /> Refresh data
            </Button>
            <Link href="/admin/users"><Button size="sm" className="gap-2 rounded-xl">Manage users <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </section>

        <Card className="overflow-hidden rounded-2xl border-blue-100 bg-gradient-to-br from-white to-blue-50/60 shadow-sm">
          <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700"><Percent className="h-5 w-5" /></div>
              <div>
                <h2 className="font-extrabold text-slate-900">Default user reward share</h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">Applied to every offerwall unless that platform has its own override. Changes affect new postbacks only; past transactions keep their recorded share.</p>
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[330px]">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input aria-label="Default user reward share percentage" type="number" min="0" max="100" step="0.01" value={defaultShare} onChange={(event) => setDefaultShare(event.target.value)} className="pr-9 font-bold" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">%</span>
                </div>
                <Button onClick={saveDefaultShare} disabled={savingShare || rewardSettingsQuery.isLoading} className="gap-2 rounded-xl">
                  <Save className="h-4 w-4" /> {savingShare ? "Saving…" : "Save share"}
                </Button>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">Example: 1.00 USDT gross → <b className="text-blue-700">{(Number(defaultShare || 0) / 100).toFixed(2)} USDT</b> user credit</span>
                {shareMessage && <span role="status" className={shareMessage.startsWith("Could") || shareMessage.startsWith("Enter") ? "text-rose-600" : "text-emerald-700"}>{shareMessage}</span>}
              </div>
            </div>
          </CardContent>
        </Card>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((item) => (
            <Card key={item.label} className="rounded-2xl border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{item.label}</p>
                  {statsQuery.isLoading ? <Skeleton className="mt-3 h-8 w-28" /> : <p className="mt-2 truncate text-2xl font-extrabold tracking-tight text-slate-900">{item.value ?? "—"}</p>}
                  <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
                </div>
                <div className={`rounded-xl p-2.5 ring-1 ${toneClass[item.tone]}`}><item.icon className="h-5 w-5" /></div>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          <Card className="rounded-2xl border-slate-200/80 shadow-sm xl:col-span-2">
            <CardHeader className="gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-extrabold"><TrendingUp className="h-4 w-4 text-blue-600" /> Rewards & withdrawals</CardTitle>
                <p className="mt-1 text-xs text-slate-500">Completed rewards (net of reversals) and withdrawal requests, from ledger records.</p>
              </div>
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
                {ranges.map((days) => <button key={days} onClick={() => setRange(days)} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${range === days ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{days === 365 ? "1Y" : `${days}D`}</button>)}
                <button title="Reset chart range to 30 days; accounting history is preserved" onClick={resetChartView} className="ml-1 inline-flex items-center gap-1 rounded-lg border-l border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:text-blue-700"><RotateCcw className="h-3.5 w-3.5" /><span className="hidden sm:inline">Reset</span></button>
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-5 sm:p-5">
              <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-slate-600">
                <span><b className="text-blue-700">{money(analytics?.totals.earnings)}</b> USDT earned in period</span>
                <span><b className="text-emerald-700">{money(analytics?.totals.withdrawals)}</b> USDT requested</span>
              </div>
              {analyticsQuery.isLoading ? <Skeleton className="h-[280px] w-full rounded-xl" /> : analyticsQuery.isError ? <div className="flex h-[280px] items-center justify-center text-sm text-rose-600">Could not load analytics. Refresh to try again.</div> : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={analytics?.daily ?? []} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="earningsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1268d6" stopOpacity={0.22} /><stop offset="95%" stopColor="#1268d6" stopOpacity={0.01} /></linearGradient>
                      <linearGradient id="withdrawalsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#15a58a" stopOpacity={0.18} /><stop offset="95%" stopColor="#15a58a" stopOpacity={0.01} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#edf1f6" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={dayLabel} minTickGap={24} tick={{ fontSize: 11, fill: "#78869b" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#78869b" }} axisLine={false} tickLine={false} tickFormatter={(value) => Number(value).toLocaleString()} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area type="monotone" dataKey="earnings" name="Earnings" stroke="#1268d6" strokeWidth={2.5} fill="url(#earningsFill)" activeDot={{ r: 4 }} />
                    <Area type="monotone" dataKey="withdrawals" name="Withdrawals" stroke="#15a58a" strokeWidth={2.5} fill="url(#withdrawalsFill)" activeDot={{ r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
              <p className="mt-2 text-[11px] text-slate-400">Reset changes the displayed time range only; it never deletes financial records.</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="border-b border-slate-100 p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Gamepad2 className="h-4 w-4 text-blue-600" /> Earnings by source</CardTitle>
              <p className="mt-1 text-xs text-slate-500">Offerwall attribution for the selected period.</p>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              {!analytics?.sources.length ? <div className="flex h-[170px] items-center justify-center text-sm text-slate-400">No attributed earnings in this period.</div> : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart><Pie data={analytics.sources} dataKey="amount" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={3} stroke="white" strokeWidth={2}>{analytics.sources.map((source, index) => <Cell key={source.name} fill={palette[index % palette.length]} />)}</Pie><Tooltip formatter={(value: any) => [`${money(value)} USDT`, "Rewards"]} contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 12 }} /></PieChart>
                  </ResponsiveContainer>
                  <div className="mt-2 space-y-2">
                    {analytics.sources.slice(0, 6).map((source, index) => (
                      <div key={source.name} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: palette[index % palette.length] }} /><span className="truncate font-semibold text-slate-600">{source.name}</span></div>
                        <span className="shrink-0 font-bold text-slate-800">{money(source.amount)} <span className="font-medium text-slate-400">USDT</span></span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          <Card className="rounded-2xl border-slate-200/80 shadow-sm xl:col-span-2">
            <CardHeader className="border-b border-slate-100 p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Users className="h-4 w-4 text-blue-600" /> New registrations</CardTitle>
              <p className="mt-1 text-xs text-slate-500">Daily sign-ups for the selected period.</p>
            </CardHeader>
            <CardContent className="p-3 pt-5 sm:p-5">
              {analyticsQuery.isLoading ? <Skeleton className="h-[210px] w-full rounded-xl" /> : (
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={analytics?.daily ?? []} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#edf1f6" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={dayLabel} minTickGap={24} tick={{ fontSize: 11, fill: "#78869b" }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#78869b" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="newUsers" name="New users" fill="#7959dc" radius={[4, 4, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-200/80 shadow-sm">
            <CardHeader className="border-b border-slate-100 p-4 sm:p-5">
              <CardTitle className="flex items-center gap-2 text-base font-extrabold"><Activity className="h-4 w-4 text-blue-600" /> Operations center</CardTitle>
              <p className="mt-1 text-xs text-slate-500">Shortcuts to important review queues.</p>
            </CardHeader>
            <CardContent className="space-y-2 p-4 sm:p-5">
              <Link href="/admin/withdrawals"><div className="flex items-center justify-between rounded-xl border p-3 transition hover:border-blue-200 hover:bg-blue-50/50"><span className="flex items-center gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-700"><ArrowDownUp className="h-4 w-4" /></span><span><b className="block text-sm">Withdrawals</b><small className="text-slate-500">{stats?.pendingWithdrawals ?? 0} pending review</small></span></span><ArrowRight className="h-4 w-4 text-slate-400" /></div></Link>
              <Link href="/admin/users"><div className="flex items-center justify-between rounded-xl border p-3 transition hover:border-blue-200 hover:bg-blue-50/50"><span className="flex items-center gap-3"><span className="rounded-lg bg-violet-50 p-2 text-violet-700"><Users className="h-4 w-4" /></span><span><b className="block text-sm">Users & activity</b><small className="text-slate-500">Search, review, and manage accounts</small></span></span><ArrowRight className="h-4 w-4 text-slate-400" /></div></Link>
              <Link href="/admin/verifications"><div className="flex items-center justify-between rounded-xl border p-3 transition hover:border-blue-200 hover:bg-blue-50/50"><span className="flex items-center gap-3"><span className="rounded-lg bg-amber-50 p-2 text-amber-700"><Clock3 className="h-4 w-4" /></span><span><b className="block text-sm">Verification codes</b><small className="text-slate-500">Review account verification activity</small></span></span><ArrowRight className="h-4 w-4 text-slate-400" /></div></Link>
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500"><span className="inline-flex items-center gap-2 font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Admin data refreshes automatically</span><p className="mt-1">Dashboard metrics refresh every minute.</p></div>
            </CardContent>
          </Card>
        </section>
      </div>
    </Layout>
  );
}

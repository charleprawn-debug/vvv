import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Wallet, ReceiptText, ArrowUpFromLine, Sparkles, UserRound, ShieldCheck, Languages, ChevronDown } from "lucide-react";
import { removeToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { BrandLogo, BrandMark } from "@/components/brand-logo";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const translations = {
  en: { dashboard: "Home", balance: "Wallet", transactions: "History", withdraw: "Cash out", platforms: "Earn", settings: "Account", adminPanel: "Admin", logout: "Sign out", loading: "Getting things ready…", hi: "Hi" },
  ar: { dashboard: "الرئيسية", balance: "المحفظة", transactions: "السجل", withdraw: "سحب", platforms: "اربح", settings: "حسابي", adminPanel: "الإدارة", logout: "تسجيل الخروج", loading: "جارٍ التحضير…", hi: "أهلاً" },
} as const;

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe();
  const [language, setLanguage] = useState<"en" | "ar">(() => (localStorage.getItem("winzy-language") as "en" | "ar") || "ar");
  useEffect(() => { localStorage.setItem("winzy-language", language); document.documentElement.lang = language; document.documentElement.dir = language === "ar" ? "rtl" : "ltr"; window.dispatchEvent(new Event("winzy-language-change")); }, [language]);
  useEffect(() => { if (!isLoading && !user) setLocation("/login"); }, [isLoading, user, setLocation]);
  const t = useMemo(() => translations[language], [language]);
  if (isLoading || !user) return <div className="grid min-h-screen place-items-center bg-background"><div className="text-center"><BrandMark className="mx-auto h-12 w-12 animate-pulse" /><p className="mt-4 text-sm font-semibold text-muted-foreground">{t.loading}</p></div></div>;
  const handleLogout = () => { removeToken(); queryClient.clear(); setLocation("/login"); };
  const navItems = [
    { href: "/dashboard", label: t.dashboard, icon: LayoutDashboard },
    { href: "/platforms", label: t.platforms, icon: Sparkles },
    { href: "/balance", label: t.balance, icon: Wallet },
    { href: "/withdraw", label: t.withdraw, icon: ArrowUpFromLine },
    { href: "/transactions", label: t.transactions, icon: ReceiptText },
    { href: "/settings", label: t.settings, icon: UserRound },
  ];
  const isAdmin = user.isAdmin || user.isSuperAdmin;
  const displayName = (user.username || user.email || "").split("@")[0];
  const initial = displayName.slice(0, 2).toUpperCase();
  return <div className="min-h-screen bg-background text-foreground">
    <header className="app-topnav glass"><div className="mx-auto flex h-[68px] max-w-6xl items-center gap-4 px-4 sm:px-6"><Link href="/dashboard"><BrandLogo size="sm" /></Link><nav className="mx-auto hidden items-center gap-1 rounded-xl border border-border bg-white p-1 lg:flex">{navItems.map((item) => <Link key={item.href} href={item.href}><span className={`pill-link ${location === item.href ? "is-active" : ""}`}><item.icon className="h-4 w-4" />{item.label}</span></Link>)}</nav><div className="ms-auto flex items-center gap-2 lg:ms-0"><Button variant="ghost" size="sm" onClick={() => setLanguage(language === "en" ? "ar" : "en")} className="h-9 gap-1.5 rounded-lg px-2.5 text-xs font-bold text-muted-foreground hover:bg-secondary"><Languages className="h-4 w-4" />{language === "en" ? "عربي" : "EN"}</Button><DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="flex items-center gap-2 rounded-xl border border-border bg-white py-1 ps-1 pe-2.5 text-sm font-bold shadow-sm hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={language === "ar" ? "قائمة الحساب" : "Account menu"}><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-xs font-extrabold text-primary">{initial}</span><span className="hidden max-w-[110px] truncate sm:inline">{displayName}</span><ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /></button></DropdownMenuTrigger><DropdownMenuContent align="end" sideOffset={8} className="w-56 rounded-xl p-1.5"><DropdownMenuLabel className="px-2 py-2"><span className="block truncate text-sm font-bold text-foreground">{displayName}</span><span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">{user.email}</span></DropdownMenuLabel><DropdownMenuSeparator />{isAdmin && <><DropdownMenuItem onSelect={() => setLocation("/admin/dashboard")} className="cursor-pointer gap-2 rounded-lg"><ShieldCheck className="h-4 w-4" />{t.adminPanel}</DropdownMenuItem><DropdownMenuSeparator /></>}<DropdownMenuItem onSelect={() => setLocation("/settings")} className="cursor-pointer gap-2 rounded-lg"><UserRound className="h-4 w-4" />{language === "ar" ? "حسابي" : "My account"}</DropdownMenuItem><DropdownMenuItem onSelect={handleLogout} className="cursor-pointer gap-2 rounded-lg text-red-600 focus:text-red-700"><LogOut className="h-4 w-4" />{t.logout}</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></div></header>
    <PayoutTicker />
    <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-14 lg:pt-9"><p className="mb-5 text-sm font-semibold text-muted-foreground lg:hidden">{t.hi}, <span className="text-foreground">{displayName}</span></p>{children}</main>
    <nav className="dock lg:hidden">{navItems.slice(0, 5).map((item) => <Link key={item.href} href={item.href} className="flex flex-1"><span className={`dock-item ${location === item.href ? "is-active" : ""}`}><item.icon className="h-5 w-5" />{item.label}</span></Link>)}</nav>
  </div>;
}

const payouts = [["Alex99", "15.00"], ["nora.k", "8.40"], ["ghostrider", "32.10"], ["Sami_07", "5.25"], ["lunaplays", "12.00"], ["Kareem", "21.75"]];
function PayoutTicker() { return <div className="overflow-hidden border-b border-border bg-white" dir="ltr"><div className="marquee flex w-max gap-8 py-2 text-xs">{[...payouts, ...payouts].map(([name, amount], i) => <span key={i} className="flex items-center gap-2 whitespace-nowrap text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /><span className="font-semibold text-foreground">{name}</span> cashed out <span className="num font-bold text-emerald-600">${amount} USDT</span></span>)}</div></div>; }

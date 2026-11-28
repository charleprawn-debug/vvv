import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Wallet, ReceiptText, ArrowUpFromLine, Sparkles, UserRound, ShieldCheck, Languages, ChevronDown } from "lucide-react";
import { removeToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useEffect, useMemo, useState } from "react";
import { BrandLogo, BrandMark } from "@/components/brand-logo";

const translations = {
  en: { dashboard: "Home", balance: "Wallet", transactions: "History", withdraw: "Cash out", platforms: "Earn", settings: "Account", adminPanel: "Admin", logout: "Sign out", loading: "Getting things ready…", hi: "Hi" },
  ar: { dashboard: "الرئيسية", balance: "المحفظة", transactions: "السجل", withdraw: "سحب", platforms: "اربح", settings: "حسابي", adminPanel: "الإدارة", logout: "تسجيل الخروج", loading: "جارٍ التحضير…", hi: "أهلاً" },
} as const;

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe();
  const [language, setLanguage] = useState<"en" | "ar">(() => (localStorage.getItem("winzy-language") as "en" | "ar") || "en");
  useEffect(() => { localStorage.setItem("winzy-language", language); document.documentElement.lang = language; document.documentElement.dir = language === "ar" ? "rtl" : "ltr"; }, [language]);
  useEffect(() => { if (!isLoading && !user) setLocation("/login"); }, [isLoading, user, setLocation]);
  const t = useMemo(() => translations[language], [language]);

  if (isLoading || !user) return (
    <div className="grid min-h-screen place-items-center bg-background">
      <div className="text-center"><BrandMark className="mx-auto h-12 w-12 animate-pulse" /><p className="mt-4 text-sm font-semibold text-muted-foreground">{t.loading}</p></div>
    </div>
  );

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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="app-topnav glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-[72px]">
          <Link href="/dashboard"><BrandLogo size="sm" /></Link>
          <nav className="mx-auto hidden items-center gap-1 rounded-xl border border-white/[0.07] bg-card/80 p-1 lg:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span className={`pill-link ${location === item.href ? "is-active" : ""}`}><item.icon className="h-4 w-4" />{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <Button variant="ghost" size="sm" onClick={() => setLanguage(language === "en" ? "ar" : "en")} className="h-9 gap-1.5 rounded-lg px-3 text-xs font-bold text-muted-foreground hover:bg-elevated">
              <Languages className="h-4 w-4" />{language === "en" ? "عربي" : "EN"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-card py-1 ps-1 pe-2.5 text-sm font-bold hover:bg-elevated">
                  <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-sky-500 to-emerald-500 text-[11px] font-extrabold text-white">{initial}<span className="absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-emerald-400" /></span>
                  <span className="hidden max-w-[120px] truncate sm:inline">{displayName}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-2xl p-2">
                <DropdownMenuLabel className="px-2 py-2"><p className="text-sm font-bold">{displayName}</p></DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-xl" onClick={() => setLocation("/settings")}><UserRound className="me-2 h-4 w-4" />{t.settings}</DropdownMenuItem>
                {isAdmin && <DropdownMenuItem className="rounded-xl" onClick={() => setLocation("/admin/dashboard")}><ShieldCheck className="me-2 h-4 w-4" />{t.adminPanel}</DropdownMenuItem>}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-xl text-destructive focus:text-destructive" onClick={handleLogout}><LogOut className="me-2 h-4 w-4" />{t.logout}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <PayoutTicker />

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:pb-14 lg:pt-10">
        <p className="mb-5 text-sm font-semibold text-muted-foreground lg:hidden">{t.hi}, <span className="text-foreground">{displayName}</span></p>
        {children}
      </main>

      <nav className="dock lg:hidden">
        {navItems.slice(0, 5).map((item) => (
          <Link key={item.href} href={item.href} className="flex flex-1">
            <span className={`dock-item ${location === item.href ? "is-active" : ""}`}><item.icon className="h-5 w-5" />{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

const payouts = [
  ["Alex99", "15.00"], ["nora.k", "8.40"], ["ghostrider", "32.10"], ["Sami_07", "5.25"], ["lunaplays", "12.00"],
  ["Kareem", "21.75"], ["pixelfox", "6.80"], ["Maya_x", "45.00"], ["ozzy", "9.60"], ["Rami.dev", "18.30"],
];
function PayoutTicker() {
  const items = [...payouts, ...payouts];
  return (
    <div className="overflow-hidden border-b border-white/[0.07] bg-card/60" dir="ltr">
      <div className="marquee flex w-max gap-8 py-2 text-xs">
        {items.map(([name, amt], i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="font-semibold text-foreground">{name}</span> cashed out <span className="num font-bold text-emerald-400">${amt} USDT</span>
          </span>
        ))}
      </div>
    </div>
  );
}

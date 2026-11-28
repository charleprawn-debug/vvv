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
  const initial = user.username?.slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="app-topnav glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-[72px]">
          <Link href="/dashboard"><BrandLogo size="sm" /></Link>
          <nav className="mx-auto hidden items-center gap-1 rounded-full border border-border bg-white/70 p-1 lg:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span className={`pill-link ${location === item.href ? "is-active" : ""}`}><item.icon className="h-4 w-4" />{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <Button variant="ghost" size="sm" onClick={() => setLanguage(language === "en" ? "ar" : "en")} className="h-9 gap-1.5 rounded-full px-3 text-xs font-bold text-muted-foreground hover:bg-sky-soft">
              <Languages className="h-4 w-4" />{language === "en" ? "عربي" : "EN"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full border border-border bg-white py-1 ps-1 pe-2.5 text-sm font-bold hover:border-sky-300">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-xs font-extrabold text-sky-300">{initial}</span>
                  <span className="hidden max-w-[110px] truncate sm:inline">{user.username}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-2xl p-2">
                <DropdownMenuLabel className="px-2 py-2"><p className="text-sm font-bold">{user.username}</p><p className="truncate text-xs font-medium text-muted-foreground">{user.email}</p></DropdownMenuLabel>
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

      <main className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 lg:pb-14 lg:pt-10">
        <p className="mb-5 text-sm font-semibold text-muted-foreground lg:hidden">{t.hi}, <span className="text-foreground">{user.username}</span> 👋</p>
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

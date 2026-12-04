import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Clock3, Database, Loader2, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import { AdminLayout as Layout } from "@/components/admin-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetMe } from "@workspace/api-client-react";
import { customFetch } from "@/lib/api-client/custom-fetch";
import { useToast } from "@/hooks/use-toast";

type PreparedReset = {
  challengeToken: string;
  expiresAt: string;
  delaySeconds: number;
  preservePlatforms: boolean;
};
type ResetResult = {
  message: string;
  deletedUsers: number;
  preservedAdminAccounts: number;
  preservedPlatforms: boolean;
};
type ActiveChallenge = {
  token: string;
  readyAt: number;
  expiresAt: number;
};

export default function AdminDatabaseReset() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: user, isLoading: userLoading } = useGetMe();
  const [challenge, setChallenge] = useState<ActiveChallenge | null>(null);
  const [understood, setUnderstood] = useState(false);
  const [preservePlatforms, setPreservePlatforms] = useState(false);
  const [now, setNow] = useState(Date.now());

  const prepareMutation = useMutation({
    mutationFn: (preserve: boolean) => customFetch<PreparedReset>("/api/admin/database-reset/prepare", {
      method: "POST",
      body: JSON.stringify({ preservePlatforms: preserve }),
    }),
    onSuccess: (prepared) => {
      const readyAt = Date.now() + prepared.delaySeconds * 1000;
      setChallenge({ token: prepared.challengeToken, readyAt, expiresAt: Date.parse(prepared.expiresAt) });
      setPreservePlatforms(prepared.preservePlatforms);
      setUnderstood(false);
      setNow(Date.now());
      toast({ title: "Safety timer started", description: "Wait 15 seconds before final confirmation." });
    },
    onError: (error: any) => toast({ variant: "destructive", title: "Could not start reset", description: error?.data?.error ?? error?.message ?? "Please try again." }),
  });

  const resetMutation = useMutation({
    mutationFn: (challengeToken: string) => customFetch<ResetResult>("/api/admin/database-reset/confirm", {
      method: "POST",
      body: JSON.stringify({ challengeToken }),
    }),
    onSuccess: async (result) => {
      setChallenge(null);
      setUnderstood(false);
      await queryClient.invalidateQueries();
      toast({
        title: "Database reset completed",
        description: `${result.deletedUsers} non-admin account(s) removed; ${result.preservedAdminAccounts} admin account(s) preserved.${result.preservedPlatforms ? " Offerwall, postback, secret, and reward-share settings were also preserved." : " Offerwall settings were cleared."}`,
      });
    },
    onError: (error: any) => {
      setChallenge(null);
      setUnderstood(false);
      toast({ variant: "destructive", title: "Reset was not completed", description: error?.data?.error ?? error?.message ?? "Start a new safety timer and try again." });
    },
  });

  useEffect(() => {
    if (!challenge) return;
    const timer = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [challenge]);

  const remainingMs = challenge ? Math.max(0, challenge.readyAt - now) : 0;
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const progress = challenge ? Math.min(100, Math.max(0, ((15_000 - remainingMs) / 15_000) * 100)) : 0;
  const isExpired = Boolean(challenge && now >= challenge.expiresAt);
  const canConfirm = Boolean(challenge && remainingMs <= 0 && !isExpired && understood && !resetMutation.isPending);

  if (!userLoading && !user?.isSuperAdmin) {
    return <Layout><div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-800">هذه الصفحة متاحة للمشرف الأعلى فقط. / Super admin access only.</div></Layout>;
  }

  return <Layout>
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-2xl border bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-rose-700"><Database className="h-4 w-4" /> Critical system action</div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">تصفير بيانات قاعدة البيانات</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">يحذف هذا الإجراء بيانات التطبيق ويعيد تسلسلات الجداول التي تم مسحها إلى البداية. تبقى سجلات وحسابات المشرفين كما هي، ويمكنك اختيار الاحتفاظ بإعدادات المنصات كاملةً. تحذف حسابات المستخدمين غير المشرفين، ولا يمكن التراجع عن العملية.</p>
      </section>

      <Card className="overflow-hidden rounded-2xl border-rose-200 shadow-sm">
        <CardHeader className="border-b border-rose-100 bg-rose-50/70 p-5">
          <CardTitle className="flex items-center gap-2 text-base font-extrabold text-rose-900"><AlertTriangle className="h-5 w-5" /> ماذا سيحدث؟ / What will be cleared?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <ul className="list-disc space-y-2 ps-5 text-sm leading-6 text-slate-700">
            <li>حذف سجلات المستخدمين غير الإداريين، الأرصدة، الأرباح، العمليات، السحوبات، ورموز التحقق وإعادة تعيين كلمة المرور.</li>
            <li>إعدادات المنصات (بيانات postback والمفاتيح السرية والنسب الخاصة بها والنسبة العامة) تُحذف أو تُحفظ حسب اختيارك أدناه.</li>
            <li>تُحذف الوثائق القانونية المخصصة وسجل إصداراتها؛ وقد يعيد التطبيق إنشاء نصوص قانونية افتراضية عند طلبها لاحقاً.</li>
            <li>تبقى حسابات الإدارة وصفوفها، وكذلك جداول/سجل ترحيلات قاعدة البيانات.</li>
          </ul>
          <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 ${preservePlatforms ? "border-blue-200 bg-blue-50 text-blue-950" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
            <input type="checkbox" className="mt-1 h-4 w-4 accent-blue-600" checked={preservePlatforms} disabled={Boolean(challenge) || prepareMutation.isPending} onChange={(event) => setPreservePlatforms(event.target.checked)} />
            <span><b className="block">الاحتفاظ بإعدادات المنصات</b><span className="mt-0.5 block text-xs opacity-80">يحفظ المنصات وبيانات postback والـ secrets والـ parameters، بالإضافة إلى نسب المنصات والنسبة العامة. بقية البيانات ستُصفّر كالمعتاد.</span></span>
          </label>
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><p>تُتاح العملية للمشرف الأعلى فقط، ويتحقق الخادم من انتظار 15 ثانية ومن رمز تأكيد لمرة واحدة مرتبط بخيار الاحتفاظ قبل تنفيذ المسح داخل معاملة قاعدة بيانات.</p></div>

          {!challenge ? <Button variant="destructive" className="h-11 rounded-xl gap-2" onClick={() => prepareMutation.mutate(preservePlatforms)} disabled={prepareMutation.isPending || userLoading || !user?.isSuperAdmin}>
            {prepareMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock3 className="h-4 w-4" />} ابدأ مهلة الأمان 15 ثانية
          </Button> : <div className="space-y-4 rounded-2xl border border-rose-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-extrabold text-slate-900">{isExpired ? "انتهت صلاحية التأكيد" : remainingMs > 0 ? "انتظر قبل التأكيد النهائي" : "انتهت المهلة — راجع اختيارك ثم أكّد"}</p><p className="mt-1 text-xs text-slate-500">{isExpired ? "ابدأ مهلة جديدة للمتابعة." : "يبقى رمز التأكيد صالحاً لخمس دقائق فقط."}</p></div><Badge variant="outline" className="rounded-full px-3 py-1 font-mono text-sm">{isExpired ? "منتهية" : remainingMs > 0 ? `${remainingSeconds} ثانية` : "جاهز"}</Badge></div>
            <div role="progressbar" aria-label="مهلة التأكيد" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} className="h-3 overflow-hidden rounded-full bg-rose-100"><div className="h-full rounded-full bg-rose-600 transition-[width] duration-100" style={{ width: `${progress}%` }} /></div>
            {!isExpired && <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700"><input type="checkbox" className="mt-1 h-4 w-4 accent-rose-600" checked={understood} onChange={(event) => setUnderstood(event.target.checked)} />أفهم أن هذا الإجراء دائم ويحذف بيانات المستخدمين والإعدادات المذكورة أعلاه، مع الإبقاء على حسابات الإدارة.</label>}
            <div className="flex flex-wrap gap-2"><Button variant="outline" className="rounded-xl" onClick={() => { setChallenge(null); setUnderstood(false); }} disabled={resetMutation.isPending}><RotateCcw className="me-2 h-4 w-4" />إلغاء</Button>{isExpired ? <Button variant="destructive" className="rounded-xl" onClick={() => prepareMutation.mutate(preservePlatforms)} disabled={prepareMutation.isPending}><Clock3 className="me-2 h-4 w-4" />ابدأ مهلة جديدة</Button> : <Button variant="destructive" className="rounded-xl" onClick={() => challenge && resetMutation.mutate(challenge.token)} disabled={!canConfirm}>{resetMutation.isPending ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Trash2 className="me-2 h-4 w-4" />}{resetMutation.isPending ? "جارٍ التصفير…" : "تأكيد تصفير قاعدة البيانات"}</Button>}</div>
          </div>}
        </CardContent>
      </Card>
    </div>
  </Layout>;
}

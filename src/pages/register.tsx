import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { setToken } from "@/lib/auth";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShieldCheck } from "lucide-react";
import { customFetch } from "@/lib/api-client/custom-fetch";
import type { AuthResponse } from "@/lib/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LegalDocument } from "@/pages/legal-document";

type LegalDocumentsResponse = { documents: LegalDocument[] };
const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  username: z.string().min(3, "Name must be at least 3 characters").max(30),
  password: z.string().min(8, "Min 8 characters"),
  acceptedLegal: z.boolean().refine((value) => value, "You must agree to continue"),
});
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const legalQuery = useQuery({
    queryKey: ["legal-documents"],
    queryFn: () => customFetch<LegalDocumentsResponse>("/api/legal-documents"),
    staleTime: 60_000,
  });
  const privacy = legalQuery.data?.documents.find((document) => document.key === "privacy");
  const terms = legalQuery.data?.documents.find((document) => document.key === "terms");
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", username: "", password: "", acceptedLegal: false },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormValues) => {
      if (!privacy || !terms) throw new Error("The current legal documents are not available yet.");
      return customFetch<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: data.email,
          username: data.username,
          password: data.password,
          acceptedLegal: data.acceptedLegal,
          privacyVersion: privacy.version,
          termsVersion: terms.version,
        }),
      });
    },
    onSuccess: (response) => {
      setToken(response.token);
      toast({ title: "Welcome to Winzy!" });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      if (error?.status === 409) {
        form.setValue("acceptedLegal", false, { shouldValidate: true });
        void queryClient.invalidateQueries({ queryKey: ["legal-documents"] });
      }
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: error?.data?.error || error?.message,
      });
    },
  });

  const accepted = form.watch("acceptedLegal");
  const legalReady = Boolean(privacy && terms && !legalQuery.isError);

  return (
    <AuthShell title="Create your account" subtitle="Takes 30 seconds. No card needed." footer={<>Already a member? <Link href="/login"><span className="auth-link">Sign in</span></Link></>}>
      <Form {...form}>
        <form autoComplete="on" onSubmit={form.handleSubmit((data) => registerMutation.mutate(data))} className="space-y-4">
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem><FormLabel className="text-sm font-bold text-foreground">Email</FormLabel><FormControl><Input placeholder="you@example.com" autoComplete="email" {...field} className="auth-input" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="username" render={({ field }) => (
            <FormItem><FormLabel className="text-sm font-bold text-foreground">Name</FormLabel><FormControl><Input placeholder="Your name" {...field} autoComplete="username" className="auth-input" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem><FormLabel className="text-sm font-bold text-foreground">Password</FormLabel><FormControl><Input type="password" placeholder="Min. 8 characters" autoComplete="new-password" {...field} className="auth-input" /></FormControl><FormMessage /></FormItem>
          )} />

          <FormField control={form.control} name="acceptedLegal" render={({ field }) => (
            <FormItem className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-start gap-3">
                <FormControl><Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} aria-label="I agree to the Terms of Use and Privacy Policy" className="mt-0.5" /></FormControl>
                <div className="space-y-1">
                  <div className="text-sm font-semibold leading-6 text-slate-700">أوافق على <Link href="/terms"><span className="auth-link">شروط الاستخدام</span></Link> و<Link href="/privacy"><span className="auth-link">سياسة الخصوصية</span></Link> <span className="block text-xs font-normal text-slate-500">I agree to the <Link href="/terms"><span className="auth-link">Terms of Use</span></Link> and <Link href="/privacy"><span className="auth-link">Privacy Policy</span></Link>.</span></div>
                  {!accepted && <p className="text-[11px] text-slate-500">يجب تحديد المربع للموافقة والمتابعة. / You must check this box to continue.</p>}
                </div>
              </div>
              <FormMessage className="mt-2" />
              {legalQuery.isError && <p className="mt-2 text-xs font-semibold text-rose-600">تعذر تحميل الوثائق القانونية الحالية. حدّث الصفحة وحاول مرة أخرى. / Unable to load the current legal documents. Refresh and try again.</p>}
              {legalReady && <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400"><ShieldCheck className="h-3 w-3" /> By registering, you accept versions {terms.version} and {privacy.version}.</p>}
            </FormItem>
          )} />

          <Button type="submit" className="sky-gradient shadow-brand h-12 w-full rounded-full border-0 text-base font-extrabold" disabled={registerMutation.isPending || !accepted || !legalReady}>
            {registerMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Free Account"}
          </Button>
        </form>
      </Form>
    </AuthShell>
  );
}

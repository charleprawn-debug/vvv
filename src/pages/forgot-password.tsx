import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useForgotPassword } from "@workspace/api-client-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const { toast } = useToast();
  const forgotPasswordMutation = useForgotPassword();
  const [success, setSuccess] = useState(false);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (data: ForgotPasswordFormValues) => {
    forgotPasswordMutation.mutate({ data }, {
      onSuccess: () => {
        setSuccess(true);
        toast({
          title: "Email sent",
          description: "Check your inbox for reset instructions.",
        });
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Failed to send reset email",
          description: error.data?.error || error.message || "An error occurred",
        });
      },
    });
  };

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link." footer={<>Remembered it? <Link href="/login"><span className="auth-link">Back to sign in</span></Link></>}>
        {success ? (
          <div className="text-center space-y-6">
            <div className="rounded-2xl bg-sky-soft p-5 ring-1 ring-sky-500/20">
              <p className="font-semibold text-sky-300">We've sent a password reset link to your email.</p>
            </div>
            <Link href="/login">
              <Button variant="outline" className="h-12 w-full rounded-full font-bold">Return to Login</Button>
            </Link>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-bold text-foreground">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" {...field} className="auth-input" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="sky-gradient shadow-brand h-12 w-full rounded-full border-0 text-base font-extrabold"
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? <Loader2 className="animate-spin h-5 w-5" /> : "Send Reset Link"}
              </Button>
            </form>
          </Form>
        )}
    </AuthShell>
  );
}

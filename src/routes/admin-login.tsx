import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { verifyAdminAccess } from "@/lib/clippora.functions";
import { adminAccessDeniedMessage } from "@/lib/admin-rules";
import { authenticationErrorMessage, emailSchema, signInSchema } from "@/lib/auth-rules";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin-login")({
  head: () => ({ meta: [
    { title: "Owner Admin Login — Clippora" },
    { name: "description", content: "Secure owner-only sign in for the Clippora Admin Dashboard." },
    { property: "og:title", content: "Clippora Owner Admin Login" },
    { property: "og:description", content: "Secure access for the Clippora shop owner." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const checkAdminAccess = useServerFn(verifyAdminAccess);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      setEmail(data.user.email ?? "");
      try {
        await checkAdminAccess({ data: {} });
        await router.invalidate();
        await navigate({ to: "/admin" });
      } catch {
        setMessage(adminAccessDeniedMessage);
      }
    });
  }, [checkAdminAccess, navigate, router]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = signInSchema.safeParse({ email, password });
    if (!validation.success) {
      setMessage(validation.error.issues[0]?.message ?? "Check your email and password.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email: validation.data.email, password: validation.data.password });
    if (error) { setMessage(authenticationErrorMessage(error)); setBusy(false); return; }
    try {
      const { data: session } = await supabase.auth.getUser();
      if (!session.user || session.user.email?.toLowerCase() !== validation.data.email.toLowerCase()) {
        throw new Error("The signed-in account could not be verified.");
      }
      await checkAdminAccess({ data: {} });
      await router.invalidate();
      await navigate({ to: "/admin" });
    } catch {
      await supabase.auth.signOut();
      setMessage(adminAccessDeniedMessage);
    } finally {
      setBusy(false);
    }
  };
  const resetPassword = async () => {
    const validation = emailSchema.safeParse(email);
    if (!validation.success) {
      setMessage("Enter your owner email first, then choose Forgot password.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.resetPasswordForEmail(validation.data, {
      redirectTo: `${window.location.origin}/reset-password?admin=1`,
    });
    setMessage(error ? authenticationErrorMessage(error) : "If this owner account exists, a password reset link is on its way.");
    setBusy(false);
  };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary";
  return <main className="min-h-screen bg-soft px-5 py-6"><div className="mx-auto max-w-md">
    <Link to="/" aria-label="Back to Clippora home" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link>
    <section className="mt-6 rounded-3xl bg-card p-6 shadow-soft"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><ShieldCheck className="h-6 w-6" /></span><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">Clippora owner area</p><h1 className="mt-2 font-display text-3xl font-bold">Admin Login</h1><p className="mt-2 text-sm text-muted-foreground">Only the authorised shop owner can open the dashboard.</p>
      <form onSubmit={submit} className="mt-6"><label className="block text-xs font-bold">Owner email<div className="relative"><Mail className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><input required type="email" autoComplete="email" className={`${input} pl-11`} value={email} onChange={(event) => setEmail(event.target.value)} /></div></label><label className="mt-3 block text-xs font-bold">Password<div className="relative"><LockKeyhole className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><input required type="password" autoComplete="current-password" className={`${input} pl-11`} value={password} onChange={(event) => setPassword(event.target.value)} /></div></label>{message && <p role="alert" className="mt-4 rounded-2xl bg-destructive/10 p-3 text-xs font-bold text-destructive">{message}</p>}<Button disabled={busy} className="mt-5 w-full rounded-full py-3 text-sm font-bold">{busy ? "Verifying…" : "Open Admin Dashboard"}</Button></form>
      <Button type="button" variant="ghost" onClick={resetPassword} disabled={busy} className="mt-3 w-full text-xs font-bold text-primary">Forgot owner password?</Button>
    </section>
  </div></main>;
}
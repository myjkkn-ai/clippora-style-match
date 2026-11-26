import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, LockKeyhole, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { authenticationErrorMessage, emailSchema, signInSchema, signUpSchema } from "@/lib/auth-rules";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => ({ redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined }),
  head: () => ({ meta: [
    { title: "Sign In or Create Account — Clippora" },
    { name: "description", content: "Sign in to Clippora for orders, wishlist, reviews, bills and account settings." },
    { property: "og:title", content: "Your Clippora Account" },
    { property: "og:description", content: "Secure access to your Clippora shopping account." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AuthPage,
});

function safeRedirect(value: string | undefined) { return value?.startsWith("/") && !value.startsWith("//") ? value : "/"; }
function GoogleMark() {
  return <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const destination = safeRedirect(redirect);
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => { if (data.user) void navigate({ to: destination }); }); }, [destination, navigate]);
  const finish = async () => { await navigate({ to: destination }); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    if (mode === "signup") {
      const validation = signUpSchema.safeParse({ name, email, password });
      if (!validation.success) {
        setMessage(validation.error.issues[0]?.message ?? "Check the information you entered.");
        return;
      }
      setBusy(true);
      sessionStorage.setItem("clippora_auth_redirect", destination);
      const { data, error } = await supabase.auth.signUp({ email: validation.data.email, password: validation.data.password, options: { data: { full_name: validation.data.name }, emailRedirectTo: `${window.location.origin}/auth/callback` } });
      if (error) setMessage(authenticationErrorMessage(error));
      else if (data.session) await finish();
      else setMessage("Check your email and tap the confirmation link to finish creating your account.");
    } else {
      const validation = signInSchema.safeParse({ email, password });
      if (!validation.success) {
        setMessage(validation.error.issues[0]?.message ?? "Check the information you entered.");
        return;
      }
      setBusy(true);
      sessionStorage.setItem("clippora_auth_redirect", destination);
      const { error } = await supabase.auth.signInWithPassword({ email: validation.data.email, password: validation.data.password });
      if (error) setMessage(authenticationErrorMessage(error)); else await finish();
    }
    setBusy(false);
  };
  const social = async (provider: "google" | "lovable") => {
    setBusy(true); setMessage(""); sessionStorage.setItem("clippora_auth_redirect", destination);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth/callback` });
    if (result.error) setMessage(result.error.message);
    if (!result.redirected && !result.error) await finish();
    setBusy(false);
  };
  const forgot = async () => {
    const validation = emailSchema.safeParse(email);
    if (!validation.success) return setMessage(validation.error.issues[0]?.message ?? "Enter your email first, then choose forgot password.");
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(validation.data, { redirectTo: `${window.location.origin}/reset-password` });
    setMessage(error ? authenticationErrorMessage(error) : "If an account exists for this email, a password reset link is on its way."); setBusy(false);
  };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary";
  return <main className="min-h-screen bg-soft px-5 py-6">
    <div className="mx-auto max-w-md">
      <Link to="/" aria-label="Back to Clippora home" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link>
      <section className="mt-6 rounded-[2rem] bg-card p-6 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your account</p>
        <h1 className="mt-2 font-display text-3xl font-bold">{mode === "signin" ? "Welcome back" : "Join Clippora"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Save your bag, track orders, review purchases and download bills.</p>
        <div className="mt-5 grid grid-cols-2 rounded-full bg-muted p-1"><Button type="button" variant="ghost" onClick={() => { setMode("signin"); setMessage(""); }} className={`rounded-full py-2 text-xs font-bold ${mode === "signin" ? "bg-card text-primary shadow-soft" : ""}`}>Sign in</Button><Button type="button" variant="ghost" onClick={() => { setMode("signup"); setMessage(""); }} className={`rounded-full py-2 text-xs font-bold ${mode === "signup" ? "bg-card text-primary shadow-soft" : ""}`}>Create account</Button></div>
        <form onSubmit={submit} className="mt-5">
          {mode === "signup" && <label className="block text-xs font-bold">Full name<div className="relative"><UserRound className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><input required autoComplete="name" className={`${input} pl-11`} value={name} onChange={(e) => setName(e.target.value)} /></div></label>}
          <label className={`${mode === "signup" ? "mt-3" : ""} block text-xs font-bold`}>Email<div className="relative"><Mail className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><input required type="email" autoComplete="email" className={`${input} pl-11`} value={email} onChange={(e) => setEmail(e.target.value)} /></div></label>
          <label className="mt-3 block text-xs font-bold">Password<div className="relative"><LockKeyhole className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><input required minLength={mode === "signup" ? 8 : 1} maxLength={72} type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} className={`${input} pl-11`} value={password} onChange={(e) => setPassword(e.target.value)} /></div></label>
          {message && <p role="status" className="mt-4 rounded-2xl bg-secondary p-3 text-xs font-semibold leading-relaxed text-primary">{message}</p>}
          <Button disabled={busy} className="mt-5 w-full rounded-full py-3 text-sm font-bold">{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</Button>
        </form>
        {mode === "signin" && <Button type="button" variant="ghost" onClick={forgot} disabled={busy} className="mt-3 w-full text-xs font-bold text-primary">Forgot password?</Button>}
        <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"><span className="h-px flex-1 bg-border" />or continue with<span className="h-px flex-1 bg-border" /></div>
        <div className="space-y-2">
          <Button type="button" onClick={() => social("google")} disabled={busy} className="flex h-auto w-full items-center justify-center gap-2.5 rounded-full border px-3 py-3 text-sm font-medium" style={{ background: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}><GoogleMark />Continue with Google</Button>
          <Button type="button" variant="outline" onClick={() => social("lovable")} disabled={busy} className="flex h-auto w-full items-center justify-center gap-2.5 rounded-full border-2 border-primary bg-card px-3 py-3 text-sm font-bold text-primary"><LovableMark className="h-[18px] w-[18px]" />Continue with Lovable</Button>
        </div>
      </section>
    </div>
  </main>;
}

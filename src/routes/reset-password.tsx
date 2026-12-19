import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { authenticationErrorMessage, resetPasswordSchema } from "@/lib/auth-rules";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => {
    const value = search["admin"];
    return { admin: value === true || value === 1 || value === "1" || value === "true" };
  },
  head: () => ({ meta: [{ title: "Reset Password — Clippora" }, { name: "description", content: "Choose a new secure password for your Clippora account." }, { property: "og:title", content: "Reset Clippora Password" }, { property: "og:description", content: "Securely choose a new account password." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPasswordPage,
});
function ResetPasswordPage() {
  const { admin } = Route.useSearch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setReady(true); });
    if (recovery) setReady(true);
    return () => data.subscription.unsubscribe();
  }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    const validation = resetPasswordSchema.safeParse({ password });
    if (!validation.success) { setMessage(validation.error.issues[0]?.message ?? "Check your new password."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: validation.data.password });
    if (error) setMessage(authenticationErrorMessage(error)); else { setMessage("Password updated. You can now sign in."); await supabase.auth.signOut(); window.setTimeout(() => void navigate(admin ? { to: "/admin-login" } : { to: "/auth", search: { redirect: "/" } }), 1200); }
    setBusy(false);
  };
  return <main className="grid min-h-screen place-items-center bg-soft px-5"><section className="w-full max-w-md rounded-3xl bg-card p-6 shadow-soft"><h1 className="font-display text-3xl font-bold">Choose a new password</h1>{ready ? <form onSubmit={submit} className="mt-5"><label className="text-xs font-bold">New password<input required minLength={8} maxLength={72} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary" /></label>{message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}<Button disabled={busy} className="mt-5 w-full rounded-full py-3 text-sm font-bold">Update password</Button></form> : <div><p className="mt-3 text-sm text-muted-foreground">Open the password recovery link from your email to continue.</p>{admin ? <Link to="/admin-login" className="mt-5 inline-block rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Back to Admin Login</Link> : <Link to="/auth" search={{ redirect: "/" }} className="mt-5 inline-block rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Back to sign in</Link>}</div>}</section></main>;
}

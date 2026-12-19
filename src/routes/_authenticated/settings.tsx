import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, ChevronLeft, LockKeyhole, LogOut, MessageSquareHeart, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { getMyProfile, saveMyProfile, submitFeedback } from "@/lib/clippora.functions";
import { supabase } from "@/integrations/supabase/client";
import { authenticationErrorMessage, resetPasswordSchema } from "@/lib/auth-rules";

export const Route = createFileRoute("/_authenticated/settings")({
  loader: () => getMyProfile(),
  head: () => ({ meta: [{ title: "Settings, Account & Feedback — Clippora" }, { name: "description", content: "Manage Clippora preferences, account security and customer feedback." }, { property: "og:title", content: "Clippora Settings" }, { property: "og:description", content: "Your app preferences, account and feedback." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: SettingsPage,
});
function SettingsPage() {
  const initial = Route.useLoaderData();
  const [profile, setProfile] = useState(initial);
  const [feedback, setFeedback] = useState({ topic: "Shopping experience", message: "" });
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary";
  const savePreferences = async () => {
    setBusy(true); setMessage("");
    try { await saveMyProfile({ data: profile }); setMessage("App preferences saved."); } catch (error) { setMessage(error instanceof Error ? error.message : "Complete your profile before saving preferences."); } finally { setBusy(false); }
  };
  const sendFeedback = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try { await submitFeedback({ data: feedback }); setFeedback({ ...feedback, message: "" }); setMessage("Thank you! Your feedback is now visible to the owner."); } catch (error) { setMessage(error instanceof Error ? error.message : "Feedback could not be sent."); } finally { setBusy(false); }
  };
  const changePassword = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const validation = resetPasswordSchema.safeParse({ password: passwords.next });
    if (!validation.success) { setMessage(validation.error.issues[0]?.message ?? "Check your new password."); setBusy(false); return; }
    const { error } = await supabase.auth.updateUser({ password: validation.data.password, current_password: passwords.current });
    setMessage(error ? authenticationErrorMessage(error) : "Password updated securely."); if (!error) setPasswords({ current: "", next: "" }); setBusy(false);
  };
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", search: { redirect: "/" }, replace: true }); };
  return <ShopShell><PageHeader eyebrow="Your preferences" title="Settings" action={<Link to="/profile" aria-label="Back to profile" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ChevronLeft className="h-5 w-5" /></Link>} />
    {message && <p role="status" className="mx-5 mt-5 rounded-2xl bg-secondary p-3 text-xs font-bold text-primary md:mx-8">{message}</p>}
    <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex items-center gap-2"><Bell className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-bold">App preferences</h2></div><Toggle label="Order updates" detail="Show order and delivery updates" checked={profile.preferences.orderUpdates} onChange={(checked) => setProfile({ ...profile, preferences: { ...profile.preferences, orderUpdates: checked } })} /><Toggle label="Boutique offers" detail="Show new collection and offer updates" checked={profile.preferences.offers} onChange={(checked) => setProfile({ ...profile, preferences: { ...profile.preferences, offers: checked } })} /><button onClick={savePreferences} disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground"><Save className="h-4 w-4" />Save preferences</button></section>
    <form onSubmit={sendFeedback} className="mx-5 mt-4 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex items-center gap-2"><MessageSquareHeart className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-bold">Feedback</h2></div><p className="mt-1 text-xs text-muted-foreground">Tell the owner what you love or what we can improve.</p><label className="mt-4 block text-xs font-bold">Topic<select className={input} value={feedback.topic} onChange={(e) => setFeedback({ ...feedback, topic: e.target.value })}><option>Shopping experience</option><option>Product quality</option><option>Delivery</option><option>App suggestion</option></select></label><label className="mt-3 block text-xs font-bold">Your feedback<textarea required minLength={3} rows={4} className={input} value={feedback.message} onChange={(e) => setFeedback({ ...feedback, message: e.target.value })} /></label><button disabled={busy} className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Send feedback</button></form>
    <form onSubmit={changePassword} className="mx-5 mt-4 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex items-center gap-2"><LockKeyhole className="h-5 w-5 text-primary" /><h2 className="font-display text-xl font-bold">Account security</h2></div><label className="mt-4 block text-xs font-bold">Current password<input required type="password" autoComplete="current-password" className={input} value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">New password<input required minLength={8} maxLength={72} type="password" autoComplete="new-password" className={input} value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} /></label><button disabled={busy} className="mt-4 w-full rounded-full border-2 border-primary py-3 text-sm font-bold text-primary">Change password</button></form>
    <button onClick={signOut} className="mx-5 mt-4 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-full bg-card py-3 text-sm font-bold text-destructive shadow-soft md:mx-8 md:w-[calc(100%-4rem)]"><LogOut className="h-4 w-4" />Sign out of this account</button>
  </ShopShell>;
}
function Toggle({ label, detail, checked, onChange }: { label: string; detail: string; checked: boolean; onChange: (checked: boolean) => void }) { return <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-muted p-3"><span><span className="block text-sm font-bold">{label}</span><span className="text-xs text-muted-foreground">{detail}</span></span><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-primary" /></label>; }

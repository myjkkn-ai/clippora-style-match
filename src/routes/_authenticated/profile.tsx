import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FileText, Heart, LogOut, Package, Save, Settings, ShieldCheck, UserRound, Wand2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { getMyProfile, saveMyProfile } from "@/lib/clippora.functions";
import { useProfile } from "@/lib/clips-store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/profile")({
  loader: () => getMyProfile(),
  head: () => ({ meta: [
    { title: "My Profile & Delivery Details — Clippora" },
    { name: "description", content: "Manage your Clippora profile, delivery details, orders, bills and wishlist." },
    { property: "og:title", content: "My Profile — Clippora" },
    { property: "og:description", content: "Your Clippora account and delivery details." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProfilePage,
});
function ProfilePage() {
  const cloudProfile = Route.useLoaderData();
  const { saveProfile } = useProfile();
  const [form, setForm] = useState(cloudProfile);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage("");
    try { await saveMyProfile({ data: form }); saveProfile({ name: form.name, phone: form.phone, address: form.address }); setMessage("Profile saved to your account."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Profile could not be saved."); }
    finally { setBusy(false); }
  };
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", search: { redirect: "/" }, replace: true }); };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary";
  const links = [
    { to: "/orders" as const, label: "My Orders", detail: "Purchases and order status", icon: Package },
    { to: "/wishlist" as const, label: "My Wishlist", detail: "Your saved favourites", icon: Heart },
    { to: "/bills" as const, label: "My Bills", detail: "Download order invoices", icon: FileText },
    { to: "/settings" as const, label: "Settings & Feedback", detail: "Preferences, password and feedback", icon: Settings },
    { to: "/style-match" as const, label: "AI Style Studio", detail: "Outfit matches and picks made for you", icon: Wand2 },
  ];
  return <ShopShell><PageHeader eyebrow="Your Clippora account" title="Profile" action={<span className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><UserRound className="h-5 w-5 text-primary" /></span>} />
    <div className="grid gap-3 px-5 pt-6 sm:grid-cols-2 md:px-8">{links.map(({ to, label, detail, icon: Icon }) => <Link key={to} to={to} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">{label}</h2><p className="text-xs text-muted-foreground">{detail}</p></div></Link>)}</div>
    <form onSubmit={submit} className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><h2 className="font-display text-xl font-bold">Delivery details</h2><p className="mt-1 text-xs text-muted-foreground">Saved securely to your account and used at checkout.</p><label className="mt-4 block text-xs font-bold">Full name<input required autoComplete="name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Phone number<input required type="tel" autoComplete="tel" className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Address<textarea required autoComplete="street-address" rows={4} className={input} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>{message && <p role="status" className="mt-3 rounded-2xl bg-secondary p-3 text-xs font-bold text-primary">{message}</p>}<button disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-60"><Save className="h-4 w-4" />{busy ? "Saving…" : "Save details"}</button></form>
    <div className="mx-5 mt-4 grid gap-3 sm:grid-cols-2 md:mx-8"><Link to="/admin-login" className="flex items-center justify-center gap-2 rounded-full border-2 border-primary py-3 text-sm font-bold text-primary"><ShieldCheck className="h-4 w-4" />Owner Admin Login</Link><button onClick={signOut} className="flex items-center justify-center gap-2 rounded-full bg-card py-3 text-sm font-bold text-destructive shadow-soft"><LogOut className="h-4 w-4" />Sign out</button></div>
  </ShopShell>;
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Package, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { useProfile } from "@/lib/clips-store";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [
    { title: "My Profile & Delivery Details — Clippora" },
    { name: "description", content: "Save your Clippora delivery details and open orders or wishlist." },
    { property: "og:title", content: "My Profile — Clippora" },
    { property: "og:description", content: "Your delivery details, orders and favourite accessories." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProfilePage,
});
function ProfilePage() {
  const { profile, saveProfile } = useProfile();
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  useEffect(() => setForm(profile), [profile]);
  const submit = (event: FormEvent) => { event.preventDefault(); saveProfile(form); setSaved(true); window.setTimeout(() => setSaved(false), 1800); };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary";
  return <ShopShell><PageHeader eyebrow="Your Clippora account" title="Profile" action={<span className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><UserRound className="h-5 w-5 text-primary" /></span>} />
    <div className="grid gap-4 px-5 pt-6 sm:grid-cols-2 md:px-8"><Link to="/orders" className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Package className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">My Orders</h2><p className="text-xs text-muted-foreground">View purchases and order status</p></div></Link><Link to="/wishlist" className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Heart className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">My Wishlist</h2><p className="text-xs text-muted-foreground">See your saved favourites</p></div></Link></div>
    <form onSubmit={submit} className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><h2 className="font-display text-xl font-bold">Delivery details</h2><p className="mt-1 text-xs text-muted-foreground">Saved on this device and used to fill checkout.</p><label className="mt-4 block text-xs font-bold">Full name<input autoComplete="name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Phone number<input type="tel" autoComplete="tel" className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Address<textarea autoComplete="street-address" rows={4} className={input} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label><button className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground"><Save className="h-4 w-4" />{saved ? "Saved" : "Save details"}</button></form>
  </ShopShell>;
}

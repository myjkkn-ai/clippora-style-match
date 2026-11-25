import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, MapPin } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ShopShell } from "@/components/shop-shell";
import { cartTotal, placeOrder, useCart, useProducts, useProfile } from "@/lib/clips-store";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [
    { title: "Pay on Delivery Checkout — Clippora" },
    { name: "description", content: "Enter delivery details and place your Clippora pay-on-delivery order." },
    { property: "og:title", content: "Checkout — Clippora" },
    { property: "og:description", content: "Confirm your accessories and delivery details." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CheckoutPage,
});
function CheckoutPage() {
  const products = useProducts();
  const { quantities } = useCart();
  const { profile, saveProfile } = useProfile();
  const navigate = useNavigate();
  const [form, setForm] = useState(profile);
  const [error, setError] = useState("");
  useEffect(() => setForm(profile), [profile]);
  const items = Object.entries(quantities).flatMap(([id, quantity]) => { const product = products.find((p) => p.id === id); return product ? [{ product, quantity }] : []; });
  const total = cartTotal(quantities, products);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 10 || !form.address.trim()) return setError("Please enter your name, a valid 10-digit phone number and delivery address.");
    const customer = { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() };
    const order = placeOrder(customer);
    if (!order) return setError("Your cart is empty. Add an accessory before checking out.");
    saveProfile(customer);
    await navigate({ to: "/orders" });
  };
  const input = "mt-1 w-full rounded-2xl border border-transparent bg-muted px-4 py-3 text-sm outline-none focus:border-primary";
  return <ShopShell>
    <header className="flex items-center gap-3 px-5 pt-6 md:px-8"><Link to="/cart" aria-label="Back to cart" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Pay on delivery</p><h1 className="font-display text-3xl font-bold">Checkout</h1></div></header>
    {items.length === 0 ? <div className="px-5 pt-20 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-primary" /><h2 className="mt-4 font-display text-2xl font-bold">Nothing to check out</h2><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Shop accessories</Link></div> : <form onSubmit={submit} className="grid gap-5 px-5 pt-6 md:grid-cols-[1fr_0.8fr] md:px-8">
      <section className="rounded-3xl bg-card p-5 shadow-soft"><div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Delivery details</h2></div><label className="mt-4 block text-xs font-bold">Full name<input autoComplete="name" className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Phone number<input type="tel" autoComplete="tel" className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label className="mt-3 block text-xs font-bold">Delivery address<textarea autoComplete="street-address" rows={4} className={input} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label><div className="mt-4 rounded-2xl bg-secondary p-3"><p className="text-sm font-bold text-primary">Pay on delivery</p><p className="mt-1 text-xs text-muted-foreground">No online payment is taken. Pay ₹{total} when your order arrives.</p></div>{error && <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 p-3 text-xs font-bold text-destructive">{error}</p>}</section>
      <section className="h-fit rounded-3xl bg-card p-5 shadow-soft"><h2 className="font-display text-lg font-bold">Order summary</h2><div className="mt-3 space-y-3">{items.map(({ product, quantity }) => <div key={product.id} className="flex items-center gap-3"><img src={product.img} alt="" className="h-12 w-12 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{product.name}</p><p className="text-xs text-muted-foreground">Qty {quantity} × ₹{product.price}</p></div><span className="text-xs font-bold">₹{product.price * quantity}</span></div>)}</div><div className="my-4 border-t" /><div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span className="text-primary">₹{total}</span></div><button type="submit" className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Place order · ₹{total}</button></section>
    </form>}
  </ShopShell>;
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { cartTotal, useCart, useProducts } from "@/lib/clips-store";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [
    { title: "Shopping Cart — Clippora" },
    { name: "description", content: "Review Clippora accessories, change quantities and see your order total." },
    { property: "og:title", content: "Shopping Cart — Clippora" },
    { property: "og:description", content: "Your Clippora bag and pay-on-delivery checkout." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CartPage,
});
function CartPage() {
  const products = useProducts();
  const { quantities, count, setQuantity, remove } = useCart();
  const items = Object.entries(quantities).flatMap(([id, quantity]) => { const product = products.find((p) => p.id === id); return product ? [{ product, quantity }] : []; });
  const total = cartTotal(quantities, products);
  return <ShopShell><PageHeader eyebrow={`${count} ${count === 1 ? "item" : "items"}`} title="Your Cart" />
    {items.length === 0 ? <div className="px-5 pt-20 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-card shadow-soft"><ShoppingBag className="h-9 w-9 text-primary" /></span><h2 className="mt-5 font-display text-2xl font-bold">Your bag is empty</h2><p className="mt-2 text-sm text-muted-foreground">Add a little something lovely to your hair.</p><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Start shopping</Link></div> : <>
      <div className="space-y-3 px-5 pt-6 md:px-8">{items.map(({ product, quantity }) => <article key={product.id} className="flex gap-3 rounded-3xl bg-card p-3 shadow-soft"><Link to="/product/$id" params={{ id: product.id }}><img src={product.img} alt={product.name} className="h-24 w-24 rounded-2xl object-cover" /></Link><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><Link to="/product/$id" params={{ id: product.id }} className="text-sm font-bold leading-tight">{product.name}</Link><button onClick={() => remove(product.id)} aria-label={`Remove ${product.name}`} className="text-destructive"><Trash2 className="h-4 w-4" /></button></div><p className="mt-1 text-sm font-extrabold text-primary">₹{product.price}</p><div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-2 rounded-full bg-muted px-1 py-1"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => setQuantity(product.id, quantity - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-card"><Minus className="h-3.5 w-3.5" /></button><span className="w-5 text-center text-xs font-bold">{quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => setQuantity(product.id, quantity + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-card"><Plus className="h-3.5 w-3.5" /></button></div><span className="text-sm font-bold">₹{product.price * quantity}</span></div></div></article>)}</div>
      <section className="mx-5 mt-5 rounded-3xl bg-card p-5 shadow-soft md:mx-8"><div className="flex justify-between text-sm text-muted-foreground"><span>Subtotal</span><span>₹{total}</span></div><div className="mt-2 flex justify-between text-sm text-muted-foreground"><span>Payment</span><span>On delivery</span></div><div className="my-4 border-t border-border" /><div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span className="text-primary">₹{total}</span></div><Link to="/checkout" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Checkout <ArrowRight className="h-4 w-4" /></Link></section>
    </>}
  </ShopShell>;
}

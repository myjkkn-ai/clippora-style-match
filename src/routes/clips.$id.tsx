import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useClips, useWishlist, useCart } from "@/lib/clips-store";

export const Route = createFileRoute("/clips/$id")({
  head: () => ({
    meta: [
      { title: "Clip details — Clippora" },
      { name: "description", content: "View this hair clip's photos, price and details at Clippora." },
      { property: "og:title", content: "Clip details — Clippora" },
      { property: "og:description", content: "Hair clip details and purchase options." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const clips = useClips();
  const { wish, toggle } = useWishlist();
  const { cart, add } = useCart();
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState("");
  const p = clips.find((c) => c.id === id);

  if (!p) return (
    <div className="grid min-h-screen place-items-center bg-soft p-6 text-center">
      <div><p className="font-bold">Product not found</p><Link to="/clips" className="mt-3 inline-block rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Back to clips</Link></div>
    </div>
  );
  const addQty = (m: string) => { for (let i = 0; i < qty; i++) add(p.id); setMsg(m); setTimeout(() => setMsg(""), 1800); };

  return (
    <div className="min-h-screen bg-secondary">
      <div className="mx-auto min-h-screen max-w-md bg-soft pb-32">
        <div className="relative">
          <img src={p.img} alt={p.name} className="aspect-square w-full rounded-b-[2.5rem] object-cover shadow-soft" />
          <Link to="/clips" aria-label="Back" className="absolute left-5 top-6 grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link>
          <div className="absolute right-5 top-6 flex gap-2">
            <button aria-label="Wishlist" onClick={() => toggle(p.id)} className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><Heart className={`h-5 w-5 ${wish.includes(p.id) ? "fill-primary text-primary" : ""}`} /></button>
            <span className="relative grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ShoppingBag className="h-5 w-5" />{cart.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{cart.length}</span>}</span>
          </div>
        </div>
        <div className="px-5 pt-6">
          <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">Hair Clips</span>
          <h1 className="mt-3 font-display text-2xl font-bold">{p.name}</h1>
          <p className="mt-1 text-2xl font-extrabold text-primary">₹{p.price}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.description || "No description yet."}</p>
          <div className="mt-6 flex items-center gap-4">
            <span className="text-sm font-bold">Quantity</span>
            <div className="flex items-center gap-3 rounded-full bg-card px-2 py-1 shadow-soft">
              <button aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-8 w-8 place-items-center rounded-full bg-muted"><Minus className="h-4 w-4" /></button>
              <span className="w-5 text-center font-bold">{qty}</span>
              <button aria-label="More" onClick={() => setQty(qty + 1)} className="grid h-8 w-8 place-items-center rounded-full bg-muted"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          {msg && <p className="mt-4 rounded-2xl bg-secondary p-3 text-center text-sm font-bold text-primary">{msg}</p>}
        </div>
        <div className="fixed bottom-0 left-1/2 flex w-full max-w-md -translate-x-1/2 gap-3 bg-card p-4 shadow-soft">
          <button onClick={() => addQty("Added to cart 🎀")} className="flex-1 rounded-full border-2 border-primary py-3 text-sm font-bold text-primary">Add to Cart</button>
          <button onClick={() => addQty("Thank you! Order placed for ₹" + p.price * qty)} className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Buy Now · ₹{p.price * qty}</button>
        </div>
      </div>
    </div>
  );
}

import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { ShopShell } from "@/components/shop-shell";
import { ProductReviews } from "@/components/product-reviews";
import { SimilarAccessories } from "@/components/similar-accessories";
import { categoryLabels, useCart, useProducts, useWishlist } from "@/lib/clips-store";
import type { Review } from "@/lib/clippora.functions";

export function ProductDetail({ id, initialReviews }: { id: string; initialReviews: Review[] }) {
  const products = useProducts();
  const { wish, toggle } = useWishlist();
  const { add } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const product = products.find((p) => p.id === id);
  if (!product) return <ShopShell className="grid place-items-center p-6 text-center"><div><p className="font-display text-2xl font-bold">Product not found</p><Link to="/shop" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">Back to shop</Link></div></ShopShell>;
  const addItems = () => { add(product.id, quantity); window.__lovableEvents?.track?.("project.add_to_cart", { product_id: product.id, quantity, source: "product_detail" }); setMessage(`${quantity} ${quantity === 1 ? "item" : "items"} added to your cart`); window.setTimeout(() => setMessage(""), 1800); };
  const buyNow = async () => { add(product.id, quantity); window.__lovableEvents?.track?.("project.add_to_cart", { product_id: product.id, quantity, source: "product_detail" }); await navigate({ to: "/checkout" }); };
  return (
    <ShopShell>
      <div className="md:grid md:grid-cols-2 md:gap-8 md:p-8">
        <div className="relative">
          <img src={product.img} alt={product.name} className="aspect-square w-full rounded-b-[2.5rem] object-cover shadow-soft md:rounded-[2.5rem]" />
          <button onClick={() => window.history.length > 1 ? window.history.back() : navigate({ to: "/shop" })} aria-label="Back" className="absolute left-5 top-6 grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></button>
          <button aria-label="Toggle wishlist" onClick={() => toggle(product.id)} className="absolute right-5 top-6 grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><Heart className={`h-5 w-5 ${wish.includes(product.id) ? "fill-primary text-primary" : ""}`} /></button>
        </div>
        <div className="px-5 pt-6 md:px-0 md:pt-3">
          {product.category === "clips" ? <Link to="/clips" className="inline-block rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">{categoryLabels[product.category]}</Link> : <Link to="/category/$category" params={{ category: product.category }} className="inline-block rounded-full bg-secondary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">{categoryLabels[product.category]}</Link>}
          <h1 className="mt-3 font-display text-3xl font-bold">{product.name}</h1>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">Product code: {product.code}</p>
          <p className="mt-2 text-3xl font-extrabold text-primary">₹{product.price}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{product.description || "A lovely Clippora hair accessory, chosen for everyday styling."}</p>
          <div className="mt-6 flex items-center gap-4"><span className="text-sm font-bold">Quantity</span><div className="flex items-center gap-3 rounded-full bg-card px-2 py-1 shadow-soft"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-9 w-9 place-items-center rounded-full bg-muted"><Minus className="h-4 w-4" /></button><span className="w-6 text-center font-bold">{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full bg-muted"><Plus className="h-4 w-4" /></button></div></div>
          {message && <p role="status" className="mt-4 rounded-2xl bg-secondary p-3 text-center text-sm font-bold text-primary">{message}</p>}
          <div className="mt-7 flex gap-3">
            <button onClick={addItems} className="flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-primary py-3 text-sm font-bold text-primary"><ShoppingBag className="h-4 w-4" /> Add to Cart</button>
            <button onClick={buyNow} className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Buy Now · ₹{product.price * quantity}</button>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Pay on delivery · Secure online orders · Downloadable bill</p>
        </div>
      </div>
      <ProductReviews productId={id} initialReviews={initialReviews} />
      <SimilarAccessories productId={id} />
    </ShopShell>
  );
}

import { Link } from "@tanstack/react-router";
import { Check, Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useCart, useWishlist, type Product } from "@/lib/clips-store";

export function ProductCard({ product, horizontal = false, onEdit, onRemove }: { product: Product; horizontal?: boolean; onEdit?: (() => void) | undefined; onRemove?: (() => void) | undefined }) {
  const { wish, toggle } = useWishlist();
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const addToCart = () => {
    add(product.id);
    window.__lovableEvents?.track?.("project.add_to_cart", { product_id: product.id, quantity: 1, source: "product_card" });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };
  return (
    <article className={`${horizontal ? "w-44 shrink-0" : "w-full"} flex flex-col rounded-3xl bg-card p-2.5 shadow-soft`}>
      <div className="relative overflow-hidden rounded-2xl bg-muted">
        <Link to="/product/$id" params={{ id: product.id }} aria-label={`View ${product.name}`} onClick={() => window.__lovableEvents?.track?.("project.product_viewed", { product_id: product.id, category: product.category })}>
          <img src={product.img} alt={product.name} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" />
        </Link>
        <button aria-label={`${wish.includes(product.id) ? "Remove" : "Add"} ${product.name} ${wish.includes(product.id) ? "from" : "to"} wishlist`} onClick={() => toggle(product.id)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft">
          <Heart className={`h-4 w-4 ${wish.includes(product.id) ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
        {(onEdit || onRemove) && (
          <div className="absolute left-2 top-2 flex gap-1">
            {onEdit && <button aria-label={`Edit ${product.name}`} onClick={onEdit} className="grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft"><Pencil className="h-4 w-4 text-primary" /></button>}
            {onRemove && <button aria-label={`Remove ${product.name}`} onClick={onRemove} className="grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft"><Trash2 className="h-4 w-4 text-destructive" /></button>}
          </div>
        )}
      </div>
      <Link to="/product/$id" params={{ id: product.id }} className="mt-2 line-clamp-2 min-h-9 text-sm font-bold leading-tight" onClick={() => window.__lovableEvents?.track?.("project.product_viewed", { product_id: product.id, category: product.category })}>{product.name}</Link>
      <div className="mt-1 flex items-center justify-between gap-1">
        <span className="font-extrabold text-primary">₹{product.price}</span>
        <span className="text-[10px] font-semibold text-muted-foreground">{product.code}</span>
      </div>
      <button onClick={addToCart} className="mt-auto pt-2">
        <span className="flex items-center justify-center gap-1 rounded-full bg-primary py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90">
          {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}{added ? "Added" : "Add to Cart"}
        </span>
      </button>
    </article>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { Search, ShoppingBag, Heart, Package, Sparkles, ArrowRight, ScanLine, Grid2X2, Settings } from "lucide-react";
import promo from "@/assets/promo.jpg";
import { ProductCard } from "@/components/product-card";
import { ShopShell } from "@/components/shop-shell";
import { categoryLabels, useCart, useProducts, type Category, type Product } from "@/lib/clips-store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Clippora — Clip it. Style it. Love it." },
    { name: "description", content: "Shop Clippora hair clips, scrunchies, headbands and bows from ₹15." },
    { property: "og:title", content: "Clippora — Your Hair Accessory Boutique" },
    { property: "og:description", content: "Clip it. Style it. Love it. Discover clips, scrunchies, headbands and bows." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const categoryImages: Record<Category, string> = { clips: "c1", scrunchies: "s1", headbands: "h1", bows: "b1" };
const outfit = [
  { key: "lavender", label: "Lavender", color: "oklch(0.8 0.08 300)" },
  { key: "pink", label: "Blush", color: "oklch(0.85 0.07 0)" },
  { key: "purple", label: "Plum", color: "oklch(0.45 0.14 310)" },
  { key: "white", label: "White", color: "oklch(0.99 0 0)" },
  { key: "black", label: "Black", color: "oklch(0.25 0.01 300)" },
];

function Index() {
  const products = useProducts();
  const { count } = useCart();
  const [query, setQuery] = useState("");
  const [color, setColor] = useState("lavender");
  const navigate = useNavigate();
  const matches = products.filter((p) => p.colors.includes(color)).slice(0, 4);
  const search = (event: FormEvent) => { event.preventDefault(); void navigate({ to: "/search", search: { q: query.trim() } }); };
  return (
    <ShopShell>
      <header className="flex items-center justify-between px-5 pt-6 md:px-8">
        <div><h1 className="font-display text-3xl font-bold text-primary">Clippora <span className="text-xl">🎀</span></h1><p className="text-xs font-semibold text-muted-foreground">Clip it. Style it. Love it.</p></div>
        <div className="flex gap-2">
          <Link to="/wishlist" aria-label="Wishlist" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><Heart className="h-5 w-5" /></Link>
          <Link to="/cart" aria-label="Cart" className="relative grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ShoppingBag className="h-5 w-5" />{count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{count}</span>}</Link>
        </div>
      </header>

      <form onSubmit={search} role="search" className="mx-5 mt-5 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-soft md:mx-8">
        <Search className="h-5 w-5 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clips, bows, scrunchies…" aria-label="Search all products" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" /><button className="text-xs font-bold text-primary">Search</button>
      </form>

      <div className="mx-5 mt-5 grid grid-cols-4 gap-2 md:mx-8">
        <QuickLink to="/categories" icon={<Grid2X2 className="h-4 w-4" />} label="Categories" />
        <QuickLink to="/scanner" icon={<ScanLine className="h-4 w-4" />} label="Scan a code" />
        <QuickLink to="/orders" icon={<Package className="h-4 w-4" />} label="My Orders" />
        <QuickLink to="/settings" icon={<Settings className="h-4 w-4" />} label="Settings" />
      </div>

      <section className="mt-6 md:px-3">
        <div className="flex items-center justify-between px-5"><h2 className="font-display text-lg font-bold">Shop by category</h2><Link to="/categories" className="text-xs font-bold text-primary">View all</Link></div>
        <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto px-5 md:grid md:grid-cols-4 md:overflow-visible">
          {(Object.keys(categoryLabels) as Category[]).map((category) => <CategoryLink key={category} category={category} product={products.find((p) => p.id === categoryImages[category])} />)}
        </div>
      </section>

      <section className="mx-5 mt-6 overflow-hidden rounded-3xl bg-promo shadow-soft md:mx-8">
        <div className="relative flex min-h-44">
          <div className="z-10 w-3/5 p-5 text-primary-foreground md:p-7"><span className="rounded-full bg-card/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">Boutique picks from ₹15</span><p className="mt-2 font-display text-2xl font-bold leading-tight">Find Your Perfect Hair Style!</p><Link to="/shop" className="mt-4 inline-flex items-center gap-1 rounded-full bg-card px-4 py-2 text-xs font-bold text-primary">Shop Now <ArrowRight className="h-3.5 w-3.5" /></Link></div>
          <img src={promo} alt="Hair styled with a lilac bow" className="absolute inset-y-0 right-0 h-full w-1/2 object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]" />
        </div>
      </section>

      <ProductRow title="New arrivals" products={products.filter((p) => ["s1", "h1", "b1", "s2", "h2", "b2"].includes(p.id))} />
      <ProductRow title="Popular accessories" products={products.filter((p) => ["c1", "c3", "s3", "b3", "h3"].includes(p.id))} />

      <section className="mx-5 mt-7 rounded-3xl bg-card p-5 shadow-soft md:mx-8">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Match My Style</h2></div>
        <p className="mt-1 text-xs text-muted-foreground">Pick your outfit colour and find accessories that match.</p>
        <div className="mt-4 flex flex-wrap justify-between gap-3">{outfit.map((item) => <button key={item.key} onClick={() => setColor(item.key)} className="flex flex-col items-center gap-1"><span style={{ background: item.color }} className={`h-11 w-11 rounded-full border border-border ${color === item.key ? "ring-2 ring-primary ring-offset-2" : ""}`} /><span className={`text-[11px] font-semibold ${color === item.key ? "text-primary" : "text-muted-foreground"}`}>{item.label}</span></button>)}</div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">{matches.map((product) => <Link key={product.id} to="/product/$id" params={{ id: product.id }} className="flex items-center gap-3 rounded-2xl bg-muted p-2"><img src={product.img} alt={product.name} loading="lazy" className="h-14 w-14 rounded-xl object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{product.name}</p><p className="text-xs font-extrabold text-primary">₹{product.price}</p></div><ArrowRight className="mr-2 h-4 w-4 text-primary" /></Link>)}</div>
      </section>
      <ProductRow title="Special offers · fixed prices" products={products.filter((p) => p.price <= 20).slice(0, 8)} />
    </ShopShell>
  );
}

function QuickLink({ to, icon, label }: { to: "/categories" | "/scanner" | "/orders" | "/settings"; icon: ReactNode; label: string }) {
  return <Link to={to} className="flex items-center justify-center gap-1.5 rounded-2xl bg-card px-2 py-3 text-[11px] font-bold text-primary shadow-soft">{icon}{label}</Link>;
}
function CategoryLink({ category, product }: { category: Category; product?: Product | undefined }) {
  const content = <><span className="grid h-20 w-20 place-items-center overflow-hidden rounded-full border-4 border-card bg-accent shadow-soft">{product && <img src={product.img} alt="" className="h-full w-full object-cover" />}</span><span className="text-xs font-bold">{categoryLabels[category]}</span></>;
  const className = "flex shrink-0 flex-col items-center gap-2 md:w-full";
  return category === "clips" ? <Link to="/clips" className={className}>{content}</Link> : <Link to="/category/$category" params={{ category }} className={className}>{content}</Link>;
}
function ProductRow({ title, products }: { title: string; products: Product[] }) {
  return <section className="mt-7 md:px-3"><div className="flex items-center justify-between px-5"><h2 className="font-display text-lg font-bold">{title}</h2><Link to="/shop" className="text-xs font-bold text-primary">See all</Link></div><div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-3">{products.map((product) => <ProductCard key={product.id} product={product} horizontal />)}</div></section>;
}

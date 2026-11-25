import { Link } from "@tanstack/react-router";
import { ArrowLeft, Package, Plus, Search, Settings2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { ShopShell } from "@/components/shop-shell";
import { categoryLabels, fileToDataUrl, getFixedPrice, saveProducts, useProducts, type Category, type ClipKind, type Product } from "@/lib/clips-store";

export function Catalog({ category, title }: { category?: Category; title?: string }) {
  const products = useProducts();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [manage, setManage] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const shown = useMemo(() => {
    const result = products.filter((p) => (!category || p.category === category) && `${p.name} ${p.code} ${categoryLabels[p.category]}`.toLowerCase().includes(query.toLowerCase()));
    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    return result;
  }, [products, category, query, sort]);
  const heading = title ?? (category ? categoryLabels[category] : "Shop All");
  const remove = (id: string) => { if (confirm("Remove this product?")) saveProducts(products.filter((p) => p.id !== id)); };
  return (
    <ShopShell className="px-5 pt-1 md:px-8">
      <header className="flex items-center justify-between gap-3 pt-5">
        <Link to={category === "clips" ? "/" : "/categories"} aria-label="Back" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link>
        <div className="text-center"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Clippora boutique</p><h1 className="font-display text-2xl font-bold">{heading}</h1></div>
        <Link to="/orders" aria-label="My orders" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card shadow-soft"><Package className="h-5 w-5" /></Link>
      </header>
      <label className="mt-5 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-soft">
        <Search className="h-5 w-5 text-muted-foreground" />
        <span className="sr-only">Search products</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${heading.toLowerCase()}…`} className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
      </label>
      <div className="mt-4 flex items-center justify-between gap-2">
        <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full bg-card px-4 py-2 text-xs font-bold shadow-soft outline-none">
          <option value="featured">Sort: Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option>
        </select>
        <button onClick={() => setManage(!manage)} className={`flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold shadow-soft ${manage ? "bg-primary text-primary-foreground" : "bg-card text-primary"}`}><Settings2 className="h-4 w-4" />{manage ? "Done" : "Manage"}</button>
      </div>
      {manage && <button onClick={() => setEditing({ id: "", code: "", name: "", price: category ? getFixedPrice(category) : 15, description: "", img: "", category: category ?? "clips", kind: category === "clips" || !category ? "flower" : undefined, colors: [] })} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-card/60 py-3 text-sm font-bold text-primary"><Plus className="h-4 w-4" /> Add new accessory</button>}
      <p className="mt-5 text-xs font-semibold text-muted-foreground">{shown.length} products · fixed boutique prices</p>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((product) => <ProductCard key={product.id} product={product} onEdit={manage ? () => setEditing(product) : undefined} onRemove={manage ? () => remove(product.id) : undefined} />)}
      </div>
      {shown.length === 0 && <div className="mt-12 text-center"><p className="font-display text-xl font-bold">No accessories found</p><p className="mt-1 text-sm text-muted-foreground">Try another name or product code.</p></div>}
      {editing && <ProductEditor product={editing} products={products} onClose={() => setEditing(null)} />}
    </ShopShell>
  );
}

function ProductEditor({ product, products, onClose }: { product: Product; products: Product[]; onClose: () => void }) {
  const [form, setForm] = useState(product);
  const [busy, setBusy] = useState(false);
  const category = form.category;
  const kind = form.kind ?? "flower";
  const price = product.id && defaultPriceIsLocked(product.id) ? product.price : getFixedPrice(category, kind);
  const save = () => {
    if (!form.name.trim() || !form.img) return alert("Please add a photo and product name.");
    const ready = { ...form, name: form.name.trim(), price, code: form.code || `${category.slice(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}` };
    saveProducts(form.id ? products.map((p) => p.id === form.id ? ready : p) : [...products, { ...ready, id: `p${Date.now()}` }]);
    onClose();
  };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-5" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5 sm:rounded-3xl">
        <div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{product.id ? "Edit accessory" : "Add accessory"}</h2><button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
        <label className="mt-4 block cursor-pointer">
          <div className="grid aspect-square w-40 place-items-center overflow-hidden rounded-2xl bg-muted text-center text-xs font-bold text-primary">{form.img ? <img src={form.img} alt="Product preview" className="h-full w-full object-cover" /> : busy ? "Loading…" : "Upload your photo"}</div>
          <span className="mt-1 block text-xs text-muted-foreground">Tap to {form.img ? "change" : "upload"} photo</span>
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy(true); try { const img = await fileToDataUrl(file); setForm((current) => ({ ...current, img })); } finally { setBusy(false); } }} />
        </label>
        <label className="mt-3 block text-xs font-bold">Category<select className={input} value={category} disabled={Boolean(product.id)} onChange={(e) => { const next = e.target.value as Category; setForm({ ...form, category: next, kind: next === "clips" ? "flower" : undefined }); }}>{Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {category === "clips" && <label className="mt-3 block text-xs font-bold">Clip type<select className={input} value={kind} disabled={Boolean(product.id)} onChange={(e) => setForm({ ...form, kind: e.target.value as ClipKind })}><option value="crochet">Crochet Clip · ₹50</option><option value="bow-claw">Bow Claw Clip · ₹60</option><option value="flower">Flower Clip · ₹15</option></select></label>}
        <label className="mt-3 block text-xs font-bold">Name<input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <p className="mt-3 rounded-2xl bg-secondary p-3 text-sm font-bold text-primary">Fixed price: ₹{price}</p>
        <label className="mt-3 block text-xs font-bold">Description<textarea rows={3} className={input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <button onClick={save} className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Save accessory</button>
      </div>
    </div>
  );
}

function defaultPriceIsLocked(id: string) {
  return ["c1", "c2", "c3", "c4", "c5", "s1", "s2", "s3", "h1", "h2", "h3", "b1", "b2", "b3"].includes(id);
}

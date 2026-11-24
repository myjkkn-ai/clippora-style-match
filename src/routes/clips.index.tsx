import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Heart, Search, ShoppingBag, Pencil, Trash2, Plus, X, Settings2 } from "lucide-react";
import { useClips, saveClips, useWishlist, useCart, fileToDataUrl, type Clip } from "@/lib/clips-store";

export const Route = createFileRoute("/clips/")({
  head: () => ({
    meta: [
      { title: "Hair Clips — Clippora" },
      { name: "description", content: "Browse Clippora's hair clips: claw clips, bow clips and handmade crochet snap clips." },
      { property: "og:title", content: "Hair Clips — Clippora" },
      { property: "og:description", content: "Claw clips, bow clips and handmade snap clips." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClipsPage,
});

function ClipsPage() {
  const clips = useClips();
  const { wish, toggle } = useWishlist();
  const { cart, add } = useCart();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("default");
  const [manage, setManage] = useState(false);
  const [editing, setEditing] = useState<Clip | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const shown = useMemo(() => {
    const r = clips.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
    if (sort === "low") r.sort((a, b) => a.price - b.price);
    if (sort === "high") r.sort((a, b) => b.price - a.price);
    return r;
  }, [clips, q, sort]);

  const onAdd = (id: string) => { add(id); setAdded(id); setTimeout(() => setAdded(null), 1200); };
  const remove = (id: string) => { if (confirm("Remove this product?")) saveClips(clips.filter((c) => c.id !== id)); };

  return (
    <div className="min-h-screen bg-secondary">
      <div className="mx-auto min-h-screen max-w-md bg-soft px-5 pb-16 pt-6">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Back to home" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="font-display text-2xl font-bold text-primary">Hair Clips</h1>
          <div className="relative grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft">
            <ShoppingBag className="h-5 w-5" />
            {cart.length > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{cart.length}</span>}
          </div>
        </header>

        <div className="mt-5 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-soft">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clips…" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full bg-card px-4 py-2 text-xs font-bold text-foreground shadow-soft outline-none">
            <option value="default">Sort: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
          <button onClick={() => setManage(!manage)} className={`flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold shadow-soft ${manage ? "bg-primary text-primary-foreground" : "bg-card text-primary"}`}>
            <Settings2 className="h-4 w-4" />{manage ? "Done" : "Manage"}
          </button>
        </div>

        {manage && (
          <button onClick={() => setEditing({ id: "", name: "", price: 0, description: "", img: "" })} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-card/60 py-3 text-sm font-bold text-primary">
            <Plus className="h-4 w-4" /> Add new clip
          </button>
        )}

        <p className="mt-4 text-xs font-semibold text-muted-foreground">{shown.length} products</p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {shown.map((p) => (
            <div key={p.id} className="flex flex-col rounded-3xl bg-card p-2.5 shadow-soft">
              <div className="relative overflow-hidden rounded-2xl bg-muted">
                <Link to="/clips/$id" params={{ id: p.id }}>
                  <img src={p.img} alt={p.name} loading="lazy" className="aspect-square w-full object-cover transition-transform hover:scale-105" />
                </Link>
                <button aria-label="Wishlist" onClick={() => toggle(p.id)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft">
                  <Heart className={`h-4 w-4 ${wish.includes(p.id) ? "fill-primary text-primary" : "text-muted-foreground"}`} />
                </button>
                {manage && (
                  <div className="absolute left-2 top-2 flex gap-1">
                    <button aria-label="Edit" onClick={() => setEditing(p)} className="grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft"><Pencil className="h-4 w-4 text-primary" /></button>
                    <button aria-label="Remove" onClick={() => remove(p.id)} className="grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft"><Trash2 className="h-4 w-4 text-destructive" /></button>
                  </div>
                )}
              </div>
              <Link to="/clips/$id" params={{ id: p.id }} className="mt-2 line-clamp-2 text-sm font-bold leading-tight">{p.name}</Link>
              <span className="mt-1 font-extrabold text-primary">₹{p.price}</span>
              <button onClick={() => onAdd(p.id)} className="mt-auto pt-2">
                <span className="block rounded-full bg-primary py-2 text-xs font-bold text-primary-foreground">{added === p.id ? "Added ✓" : "Add to Cart"}</span>
              </button>
            </div>
          ))}
        </div>
        {shown.length === 0 && <p className="mt-10 text-center text-sm text-muted-foreground">No clips found.</p>}
      </div>
      {editing && <EditSheet clip={editing} onClose={() => setEditing(null)} clips={clips} />}
    </div>
  );
}

function EditSheet({ clip, clips, onClose }: { clip: Clip; clips: Clip[]; onClose: () => void }) {
  const [f, setF] = useState(clip);
  const [busy, setBusy] = useState(false);
  const save = () => {
    if (!f.name.trim() || !f.img || f.price <= 0) return alert("Please add a photo, name and price.");
    saveClips(f.id ? clips.map((c) => (c.id === f.id ? f : c)) : [...clips, { ...f, id: "c" + Date.now() }]);
    onClose();
  };
  const input = "mt-1 w-full rounded-2xl bg-muted px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{clip.id ? "Edit clip" : "Add clip"}</h2>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <label className="mt-4 block cursor-pointer">
          <div className="grid aspect-square w-40 place-items-center overflow-hidden rounded-2xl bg-muted text-xs font-bold text-primary">
            {f.img ? <img src={f.img} alt="" className="h-full w-full object-cover" /> : busy ? "Loading…" : "Upload photo"}
          </div>
          <span className="mt-1 block text-xs text-muted-foreground">Tap to {f.img ? "change" : "upload"} photo</span>
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy(true); const img = await fileToDataUrl(file); setF((x) => ({ ...x, img })); setBusy(false); }} />
        </label>
        <label className="mt-3 block text-xs font-bold">Name<input className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="mt-3 block text-xs font-bold">Price (₹)<input type="number" min={1} className={input} value={f.price || ""} onChange={(e) => setF({ ...f, price: Number(e.target.value) })} /></label>
        <label className="mt-3 block text-xs font-bold">Description<textarea rows={3} className={input} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <button onClick={save} className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground">Save</button>
      </div>
    </div>
  );
}

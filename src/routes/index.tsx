import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ShoppingBag, Heart, Home, Store, User, Sparkles, Star, Bell } from "lucide-react";
import promo from "@/assets/promo.jpg";
import clip from "@/assets/p-clip.jpg";
import scrunchie from "@/assets/p-scrunchie.jpg";
import headband from "@/assets/p-headband.jpg";
import bow from "@/assets/p-bow.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Clippora — Clip it. Style it. Love it." },
      { name: "description", content: "Shop cute hair clips, scrunchies, headbands and bows at Clippora." },
      { property: "og:title", content: "Clippora — Hair Accessories" },
      { property: "og:description", content: "Clip it. Style it. Love it. Shop pastel hair accessories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type P = { id: string; name: string; price: number; img: string; rating?: number; colors: string[] };
const products: P[] = [
  { id: "1", name: "Pearl Claw Clip", price: 349, img: clip, rating: 4.9, colors: ["lavender", "white"] },
  { id: "2", name: "Silk Lilac Scrunchie", price: 199, img: scrunchie, rating: 4.8, colors: ["lavender", "pink"] },
  { id: "3", name: "Velvet Plum Headband", price: 449, img: headband, rating: 4.7, colors: ["purple", "black"] },
  { id: "4", name: "Satin Dream Bow", price: 299, img: bow, rating: 5.0, colors: ["lavender", "white", "pink"] },
];
const cats = [
  { label: "Hair Clips", img: clip },
  { label: "Scrunchies", img: scrunchie },
  { label: "Headbands", img: headband },
  { label: "Bows", img: bow },
  { label: "More", emoji: "✨" },
];
const outfit = [
  { key: "lavender", label: "Lavender", c: "oklch(0.8 0.08 300)" },
  { key: "pink", label: "Blush", c: "oklch(0.85 0.07 0)" },
  { key: "purple", label: "Plum", c: "oklch(0.45 0.14 310)" },
  { key: "white", label: "White", c: "oklch(0.99 0 0)" },
  { key: "black", label: "Black", c: "oklch(0.25 0.01 300)" },
];

function Index() {
  const [wish, setWish] = useState<string[]>(["4"]);
  const [color, setColor] = useState("lavender");
  const [q, setQ] = useState("");
  const toggle = (id: string) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const shown = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const matches = products.filter((p) => p.colors.includes(color));

  const Card = ({ p }: { p: P }) => (
    <div className="w-40 shrink-0 rounded-3xl bg-card p-2.5 shadow-soft">
      <div className="relative overflow-hidden rounded-2xl bg-muted">
        <img src={p.img} alt={p.name} loading="lazy" width={816} height={816} className="aspect-square w-full object-cover" />
        <button aria-label="Add to wishlist" onClick={() => toggle(p.id)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-card shadow-soft">
          <Heart className={`h-4 w-4 ${wish.includes(p.id) ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      </div>
      <p className="mt-2 truncate text-sm font-bold">{p.name}</p>
      <div className="mt-0.5 flex items-center justify-between">
        <span className="font-extrabold text-primary">₹{p.price}</span>
        {p.rating && <span className="flex items-center gap-0.5 text-xs text-muted-foreground"><Star className="h-3 w-3 fill-accent-foreground text-accent-foreground" />{p.rating}</span>}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-secondary">
      <div className="relative mx-auto min-h-screen max-w-md bg-soft pb-28">
        <header className="flex items-center justify-between px-5 pt-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-primary">Clippora <span className="text-xl">🎀</span></h1>
            <p className="text-xs font-semibold text-muted-foreground">Clip it. Style it. Love it.</p>
          </div>
          <div className="flex gap-2">
            <button aria-label="Notifications" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><Bell className="h-5 w-5" /></button>
            <button aria-label="Cart" className="relative grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft">
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">3</span>
            </button>
          </div>
        </header>

        <div className="mx-5 mt-5 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-soft">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clips, bows, scrunchies…" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
        </div>

        <section className="mt-6">
          <h2 className="px-5 font-display text-lg font-bold">Categories</h2>
          <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto px-5">
            {cats.map((c) => (
              <Wrap key={c.label} to={c.label === "Hair Clips" ? "/clips" : undefined}>
                <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-full border-2 border-card bg-accent text-2xl shadow-soft">
                  {c.img ? <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover" /> : c.emoji}
                </span>
                <span className="text-xs font-semibold">{c.label}</span>
              </Wrap>
            ))}
          </div>
        </section>

        <section className="mx-5 mt-6 overflow-hidden rounded-3xl bg-promo shadow-soft">
          <div className="relative flex">
            <div className="z-10 w-3/5 p-5 text-primary-foreground">
              <span className="rounded-full bg-card/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">Up to 30% off</span>
              <p className="mt-2 font-display text-xl font-bold leading-tight">Find Your Perfect Hair Style!</p>
              <button className="mt-3 rounded-full bg-card px-4 py-2 text-xs font-bold text-primary">Shop Now</button>
            </div>
            <img src={promo} alt="Hair styled with lilac bow" width={1024} height={640} className="absolute inset-y-0 right-0 h-full w-1/2 object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]" />
          </div>
        </section>

        <Row title="New Arrivals">{shown.map((p) => <Card key={p.id} p={p} />)}</Row>

        <section className="mx-5 mt-7 rounded-3xl bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /><h2 className="font-display text-lg font-bold">Match My Style</h2></div>
          <p className="mt-1 text-xs text-muted-foreground">Pick your outfit colour and we'll find accessories that match.</p>
          <div className="mt-4 flex justify-between">
            {outfit.map((o) => (
              <button key={o.key} onClick={() => setColor(o.key)} className="flex flex-col items-center gap-1">
                <span style={{ background: o.c }} className={`h-11 w-11 rounded-full border border-border ${color === o.key ? "ring-2 ring-primary ring-offset-2" : ""}`} />
                <span className={`text-[11px] font-semibold ${color === o.key ? "text-primary" : "text-muted-foreground"}`}>{o.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {matches.map((p) => (
              <div key={p.id} className="flex items-center gap-2 rounded-2xl bg-muted p-2">
                <img src={p.img} alt={p.name} loading="lazy" className="h-12 w-12 rounded-xl object-cover" />
                <div className="min-w-0"><p className="truncate text-xs font-bold">{p.name}</p><p className="text-xs font-extrabold text-primary">₹{p.price}</p></div>
              </div>
            ))}
          </div>
        </section>

        <Row title="Best Sellers">{[...products].reverse().map((p) => <Card key={p.id} p={p} />)}</Row>

        <nav className="fixed bottom-4 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-[24rem] -translate-x-1/2 justify-around rounded-full bg-card px-3 py-2 shadow-soft">
          {[{ l: "Home", I: Home, a: true }, { l: "Shop", I: Store }, { l: "Wishlist", I: Heart }, { l: "Profile", I: User }].map(({ l, I, a }) => (
            <button key={l} className={`flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-[11px] font-bold ${a ? "bg-secondary text-primary" : "text-muted-foreground"}`}>
              <I className={`h-5 w-5 ${a ? "fill-primary/20" : ""}`} />{l}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <div className="flex items-center justify-between px-5">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <button className="text-xs font-bold text-primary">See all</button>
      </div>
      <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-3">{children}</div>
    </section>
  );
}

function Wrap({ to, children }: { to?: "/clips" | undefined; children: React.ReactNode }) {
  const cls = "flex shrink-0 flex-col items-center gap-1.5";
  return to ? <Link to={to} className={cls}>{children}</Link> : <button className={cls}>{children}</button>;
}

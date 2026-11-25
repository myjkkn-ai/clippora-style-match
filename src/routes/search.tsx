import { createFileRoute } from "@tanstack/react-router";
import { Search as SearchIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ProductCard } from "@/components/product-card";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { categoryLabels, useProducts } from "@/lib/clips-store";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({ q: typeof search["q"] === "string" ? search["q"] : "" }),
  head: () => ({ meta: [
    { title: "Search Hair Accessories — Clippora" },
    { name: "description", content: "Search every Clippora accessory by product name, category or product code." },
    { property: "og:title", content: "Search Hair Accessories — Clippora" },
    { property: "og:description", content: "Find clips, scrunchies, headbands and bows." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SearchPage,
});
function SearchPage() {
  const { q } = Route.useSearch();
  const products = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState(q);
  useEffect(() => setQuery(q), [q]);
  const results = products.filter((p) => `${p.name} ${p.code} ${categoryLabels[p.category]}`.toLowerCase().includes(query.trim().toLowerCase()));
  const submit = (event: FormEvent) => { event.preventDefault(); void navigate({ to: "/search", search: { q: query.trim() } }); };
  return <ShopShell>
    <PageHeader eyebrow="All collections" title="Search" />
    <form onSubmit={submit} role="search" className="mx-5 mt-6 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-soft md:mx-8"><SearchIcon className="h-5 w-5 text-muted-foreground" /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" placeholder="Try “scrunchie” or “SCR-S1”" className="w-full bg-transparent text-sm outline-none" /><button className="text-xs font-bold text-primary">Search</button></form>
    <p className="mx-5 mt-5 text-xs font-semibold text-muted-foreground md:mx-8">{results.length} {results.length === 1 ? "match" : "matches"}{query && ` for “${query}”`}</p>
    <div className="grid grid-cols-2 gap-3 px-5 pt-2 sm:grid-cols-3 md:px-8 lg:grid-cols-4">{results.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    {results.length === 0 && <div className="px-5 pt-16 text-center"><SearchIcon className="mx-auto h-10 w-10 text-primary" /><h2 className="mt-3 font-display text-xl font-bold">No matching accessories</h2><p className="mt-1 text-sm text-muted-foreground">Try a category, colour or product code.</p></div>}
  </ShopShell>;
}

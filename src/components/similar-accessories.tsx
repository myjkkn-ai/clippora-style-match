import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { getSimilarAccessories } from "@/lib/ai.functions";
import { useProducts } from "@/lib/clips-store";

export function SimilarAccessories({ productId }: { productId: string }) {
  const products = useProducts(); const loadSimilar = useServerFn(getSimilarAccessories); const [ids, setIds] = useState<string[]>([]);
  useEffect(() => { void loadSimilar({ data: { productId } }).then((result) => setIds(result.recommendations.map((item) => item.id))).catch(() => setIds([])); }, [loadSimilar, productId]);
  const matches = products.filter((product) => ids.includes(product.id));
  if (!matches.length) return null;
  return <section className="mt-8 border-t border-border px-5 pt-6 md:px-8"><h2 className="font-display text-xl font-bold">You might also like</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{matches.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>;
}
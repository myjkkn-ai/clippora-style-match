import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { useProducts, useWishlist } from "@/lib/clips-store";
import { getCloudWishlist } from "@/lib/wishlist.functions";

export const Route = createFileRoute("/_authenticated/wishlist")({
  loader: () => getCloudWishlist(),
  head: () => ({ meta: [
    { title: "My Wishlist — Clippora" },
    { name: "description", content: "Keep your favourite Clippora hair accessories together in your account wishlist." },
    { property: "og:title", content: "My Wishlist — Clippora" },
    { property: "og:description", content: "Your saved clips, scrunchies, headbands and bows." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WishlistPage,
});
function WishlistPage() {
  const cloudWishlist = Route.useLoaderData();
  const products = useProducts();
  const { wish, ready } = useWishlist(cloudWishlist);
  const ids = ready ? wish : cloudWishlist;
  const saved = products.filter((p) => ids.includes(p.id));
  return <ShopShell><PageHeader eyebrow="Saved to your account" title="My Wishlist" />
    {saved.length > 0 ? <div className="grid grid-cols-2 gap-3 px-5 pt-6 sm:grid-cols-3 md:px-8 lg:grid-cols-4">{saved.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <div className="px-5 pt-20 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-card shadow-soft"><Heart className="h-9 w-9 text-primary" /></span><h2 className="mt-5 font-display text-2xl font-bold">Your wishlist is waiting</h2><p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">Tap the heart on any accessory to save it to your account.</p><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Explore accessories</Link></div>}
  </ShopShell>;
}

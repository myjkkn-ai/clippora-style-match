import { createFileRoute, Link } from "@tanstack/react-router";
import { Package, ShoppingBag } from "lucide-react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { useOrders } from "@/lib/clips-store";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [
    { title: "My Orders — Clippora" },
    { name: "description", content: "Track Clippora order items, quantities, totals, dates and status." },
    { property: "og:title", content: "My Orders — Clippora" },
    { property: "og:description", content: "Your Clippora pay-on-delivery order history." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OrdersPage,
});
function OrdersPage() {
  const orders = useOrders();
  return <ShopShell><PageHeader eyebrow="Pay on delivery" title="My Orders" action={<Link to="/shop" aria-label="Continue shopping" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ShoppingBag className="h-5 w-5" /></Link>} />
    {orders.length === 0 ? <div className="px-5 pt-20 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-card shadow-soft"><Package className="h-9 w-9 text-primary" /></span><h2 className="mt-5 font-display text-2xl font-bold">No orders yet</h2><p className="mt-2 text-sm text-muted-foreground">Completed pay-on-delivery orders will appear here.</p><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Shop accessories</Link></div> : <div className="space-y-4 px-5 pt-6 md:px-8">{orders.map((order) => <article key={order.id} className="rounded-3xl bg-card p-4 shadow-soft"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-primary">{order.id}</p><p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(order.date))}</p></div><span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-primary">{order.status}</span></div><div className="mt-4 space-y-3">{order.items.map((item) => <div key={item.productId} className="flex items-center gap-3"><img src={item.img} alt={item.name} className="h-14 w-14 rounded-2xl object-cover" /><div className="min-w-0 flex-1"><Link to="/product/$id" params={{ id: item.productId }} className="line-clamp-1 text-sm font-bold">{item.name}</Link><p className="text-xs text-muted-foreground">Qty {item.quantity} × ₹{item.price}</p></div><span className="text-sm font-bold">₹{item.price * item.quantity}</span></div>)}</div><div className="mt-4 flex items-end justify-between border-t pt-3"><div className="text-xs text-muted-foreground"><p>Deliver to: <span className="font-bold text-foreground">{order.customer.name}</span></p><p className="mt-1 max-w-xs truncate">{order.customer.address}</p></div><div className="text-right"><p className="text-[10px] font-bold uppercase text-muted-foreground">Order total</p><p className="font-display text-xl font-bold text-primary">₹{order.total}</p></div></div></article>)}</div>}
  </ShopShell>;
}

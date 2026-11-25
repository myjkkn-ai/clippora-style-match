import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Package, ShoppingBag } from "lucide-react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { getMyOrders } from "@/lib/clippora.functions";
import { useOrders, type Order } from "@/lib/clips-store";

export const Route = createFileRoute("/_authenticated/orders")({
  loader: () => getMyOrders(),
  head: () => ({ meta: [
    { title: "My Orders & Payment Status — Clippora" },
    { name: "description", content: "Track Clippora orders, products, quantities, payment status and bills." },
    { property: "og:title", content: "My Orders — Clippora" },
    { property: "og:description", content: "Your Clippora order history and downloadable bills." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OrdersPage,
});
function OrdersPage() {
  const cloudOrders = Route.useLoaderData();
  const localOrders = useOrders();
  return <ShopShell><PageHeader eyebrow="Your purchases" title="My Orders" action={<Link to="/shop" aria-label="Continue shopping" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ShoppingBag className="h-5 w-5" /></Link>} />
    {cloudOrders.length === 0 && localOrders.length === 0 ? <EmptyOrders /> : <div className="space-y-4 px-5 pt-6 md:px-8">
      {cloudOrders.map((order) => <article key={order.id} className="rounded-3xl bg-card p-4 shadow-soft"><div className="flex flex-wrap items-start justify-between gap-2"><div><Link to="/order-confirmation/$orderId" params={{ orderId: order.id }} className="text-xs font-bold text-primary">{order.orderNumber}</Link><p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(order.date))}</p></div><div className="flex gap-2"><span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold capitalize text-primary">{order.status}</span><span className="rounded-full bg-muted px-3 py-1 text-[11px] font-bold capitalize">{order.paymentStatus}</span></div></div><div className="mt-4 space-y-3">{order.items.map((item) => <div key={item.productId} className="flex items-center gap-3"><img src={item.img} alt={item.name} className="h-14 w-14 rounded-2xl object-cover" /><div className="min-w-0 flex-1"><Link to="/product/$id" params={{ id: item.productId }} className="line-clamp-1 text-sm font-bold">{item.name}</Link><p className="text-xs text-muted-foreground">Qty {item.quantity} × ₹{item.price}</p></div><span className="text-sm font-bold">₹{item.price * item.quantity}</span></div>)}</div><div className="mt-4 flex items-end justify-between border-t pt-3"><Link to="/bills/$orderId" params={{ orderId: order.id }} className="flex items-center gap-1 text-xs font-bold text-primary"><FileText className="h-4 w-4" />View bill</Link><div className="text-right"><p className="text-[10px] font-bold uppercase text-muted-foreground">{order.paymentMethod === "google_pay" ? "Google Pay" : "Pay on delivery"}</p><p className="font-display text-xl font-bold text-primary">₹{order.total}</p></div></div></article>)}
      {localOrders.length > 0 && <section><h2 className="mb-3 mt-6 font-display text-xl font-bold">Earlier orders on this device</h2>{localOrders.map((order) => <LocalOrder key={order.id} order={order} />)}</section>}
    </div>}
  </ShopShell>;
}
function EmptyOrders() { return <div className="px-5 pt-20 text-center"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-card shadow-soft"><Package className="h-9 w-9 text-primary" /></span><h2 className="mt-5 font-display text-2xl font-bold">No orders yet</h2><p className="mt-2 text-sm text-muted-foreground">Your orders, payment status and bills will appear here.</p><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Shop accessories</Link></div>; }
function LocalOrder({ order }: { order: Order }) { return <article className="mb-3 rounded-3xl bg-card p-4 shadow-soft"><div className="flex justify-between gap-3"><div><p className="text-xs font-bold text-primary">{order.id}</p><p className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString("en-IN")}</p></div><p className="font-display text-xl font-bold text-primary">₹{order.total}</p></div><p className="mt-3 text-xs text-muted-foreground">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}</p></article>; }

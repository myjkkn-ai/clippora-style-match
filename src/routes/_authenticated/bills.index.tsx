import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { PageHeader, ShopShell } from "@/components/shop-shell";
import { getMyOrders } from "@/lib/clippora.functions";

export const Route = createFileRoute("/_authenticated/bills/")({
  loader: () => getMyOrders(),
  head: () => ({ meta: [{ title: "My Order Bills — Clippora" }, { name: "description", content: "View and download your Clippora order bills and invoices." }, { property: "og:title", content: "My Bills — Clippora" }, { property: "og:description", content: "Your own Clippora order invoices." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: BillsPage,
});
function BillsPage() {
  const orders = Route.useLoaderData();
  return <ShopShell><PageHeader eyebrow="Receipts & invoices" title="My Bills" />{orders.length ? <div className="space-y-3 px-5 pt-6 md:px-8">{orders.map((order) => <Link key={order.id} to="/bills/$orderId" params={{ orderId: order.id }} className="flex items-center gap-3 rounded-3xl bg-card p-4 shadow-soft"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary"><FileText className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{order.orderNumber}</p><p className="text-xs text-muted-foreground">{new Date(order.date).toLocaleDateString("en-IN")} · {order.items.length} {order.items.length === 1 ? "product" : "products"}</p></div><div className="text-right"><p className="font-display text-lg font-bold text-primary">₹{order.total}</p><p className="text-[10px] font-bold capitalize text-muted-foreground">{order.paymentStatus}</p></div></Link>)}</div> : <div className="px-5 pt-20 text-center"><FileText className="mx-auto h-10 w-10 text-primary" /><h2 className="mt-4 font-display text-2xl font-bold">No bills yet</h2><p className="mt-2 text-sm text-muted-foreground">A bill is generated for every online order.</p><Link to="/shop" className="mt-5 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Start shopping</Link></div>}</ShopShell>;
}

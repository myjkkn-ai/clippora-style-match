import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ShopShell } from "@/components/shop-shell";
import { InvoiceCard } from "@/components/invoice-card";
import { getMyOrders } from "@/lib/clippora.functions";

export const Route = createFileRoute("/_authenticated/bills/$orderId")({
  loader: async ({ params }) => { const orders = await getMyOrders(); const order = orders.find((item) => item.id === params.orderId); if (!order) throw notFound(); return order; },
  head: () => ({ meta: [{ title: "Order Invoice — Clippora" }, { name: "description", content: "View, download or print your Clippora order invoice." }, { property: "og:title", content: "Clippora Order Invoice" }, { property: "og:description", content: "Your Clippora purchase bill." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: BillPage,
});
function BillPage() { const order = Route.useLoaderData(); return <ShopShell><header className="flex items-center gap-3 px-5 pt-6 md:px-8 print:hidden"><Link to="/bills" aria-label="Back to bills" className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-soft"><ArrowLeft className="h-5 w-5" /></Link><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Invoice</p><h1 className="font-display text-3xl font-bold">Your bill</h1></div></header><div className="mx-5 mt-6 md:mx-8"><InvoiceCard order={order} /></div></ShopShell>; }

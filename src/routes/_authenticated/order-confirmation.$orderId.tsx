import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { ShopShell } from "@/components/shop-shell";
import { InvoiceCard } from "@/components/invoice-card";
import { getMyOrders } from "@/lib/clippora.functions";

export const Route = createFileRoute("/_authenticated/order-confirmation/$orderId")({
  loader: async ({ params }) => { const orders = await getMyOrders(); const order = orders.find((item) => item.id === params.orderId); if (!order) throw notFound(); return order; },
  head: () => ({ meta: [{ title: "Order Confirmation — Clippora" }, { name: "description", content: "Your Clippora order confirmation, payment status and bill." }, { property: "og:title", content: "Clippora Order Confirmed" }, { property: "og:description", content: "Your order details and invoice." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: OrderConfirmationPage,
});
function OrderConfirmationPage() {
  const order = Route.useLoaderData();
  return <ShopShell><div className="px-5 pt-8 text-center md:px-8"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-primary"><CheckCircle2 className="h-9 w-9" /></span><p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">Order received</p><h1 className="mt-1 font-display text-3xl font-bold">Thank you, {order.customer.name}!</h1><p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Your order is pending confirmation. {order.paymentMethod === "pay_on_delivery" ? `Pay ₹${order.total} when it arrives.` : `Payment status: ${order.paymentStatus}.`}</p></div><div className="mx-5 mt-6 md:mx-8"><InvoiceCard order={order} /></div><div className="mt-5 flex justify-center gap-3 px-5"><Link to="/orders" className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">My Orders</Link><Link to="/shop" className="rounded-full border-2 border-primary px-5 py-3 text-sm font-bold text-primary">Keep shopping</Link></div></ShopShell>;
}

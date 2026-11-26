import { Download, Printer } from "lucide-react";
import type { StoreOrder } from "@/lib/clippora.functions";
import { invoiceHtml } from "@/lib/invoice";

export function downloadInvoice(order: StoreOrder) {
  const url = URL.createObjectURL(new Blob([invoiceHtml(order)], { type: "text/html;charset=utf-8" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = `Clippora-${order.orderNumber}.html`; anchor.click(); URL.revokeObjectURL(url);
}
export function InvoiceCard({ order }: { order: StoreOrder }) {
  return <section className="rounded-3xl bg-card p-5 shadow-soft print:shadow-none" id={`bill-${order.orderNumber}`}>
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Clippora bill</p><h2 className="mt-1 font-display text-2xl font-bold">{order.orderNumber}</h2><p className="mt-1 text-xs text-muted-foreground">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.date))}</p></div><div className="flex gap-2 print:hidden"><button onClick={() => downloadInvoice(order)} className="flex items-center gap-1 rounded-full border-2 border-primary px-3 py-2 text-xs font-bold text-primary"><Download className="h-4 w-4" />Download</button><button onClick={() => window.print()} className="flex items-center gap-1 rounded-full bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"><Printer className="h-4 w-4" />Save PDF</button></div></div>
    <div className="mt-4 grid gap-3 rounded-2xl bg-muted p-4 text-xs sm:grid-cols-2"><div><p className="font-bold">Deliver to</p><p className="mt-1">{order.customer.name}</p><p>{order.customer.phone}</p><p className="mt-1 leading-relaxed text-muted-foreground">{order.customer.address}</p></div><div><p><span className="font-bold">Order status:</span> <span className="capitalize">{order.status}</span></p><p className="mt-1"><span className="font-bold">Payment:</span> {order.paymentMethod === "google_pay" ? "Google Pay / UPI" : "Pay on delivery"}</p><p className="mt-1"><span className="font-bold">Payment status:</span> <span className="capitalize">{order.paymentStatus}</span></p></div></div>
    <div className="mt-4 space-y-3">{order.items.map((item) => <div key={`${item.productId}-${item.name}`} className="flex items-center gap-3 border-b pb-3 text-sm last:border-0"><div className="min-w-0 flex-1"><p className="font-bold">{item.name}</p><p className="text-xs text-muted-foreground">Qty {item.quantity} × ₹{item.price}</p></div><span className="font-bold">₹{item.price * item.quantity}</span></div>)}</div>
    <div className="mt-4 flex justify-between font-display text-2xl font-bold"><span>Total</span><span className="text-primary">₹{order.total}</span></div>
  </section>;
}

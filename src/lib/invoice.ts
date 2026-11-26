import type { StoreOrder } from "@/lib/clippora.functions";

export function escapeInvoiceText(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
}

export function invoiceHtml(order: StoreOrder) {
  const rows = order.items.map((item) => `<tr><td>${escapeInvoiceText(item.name)}<br>Qty ${item.quantity}</td><td>₹${item.price}</td><td>₹${item.price * item.quantity}</td></tr>`).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>Clippora Invoice ${escapeInvoiceText(order.orderNumber)}</title><style>body{font-family:Arial,sans-serif;color:#352b45;padding:40px;max-width:800px;margin:auto}h1{color:#8b5cf6}table{border-collapse:collapse;width:100%;margin:28px 0}th,td{text-align:left;padding:12px;border-bottom:1px solid #ddd}th:last-child,td:last-child{text-align:right}.total{font-size:22px;font-weight:bold;text-align:right}small{color:#777}</style></head><body><h1>Clippora</h1><p>Clip it. Style it. Love it.</p><h2>Invoice ${escapeInvoiceText(order.orderNumber)}</h2><p>Date: ${escapeInvoiceText(new Date(order.date).toLocaleString("en-IN"))}</p><p><b>Bill to:</b><br>${escapeInvoiceText(order.customer.name)}<br>${escapeInvoiceText(order.customer.phone)}<br>${escapeInvoiceText(order.customer.address)}</p><table><thead><tr><th>Product</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table><p class="total">Total: ₹${order.total}</p><p>Payment: ${escapeInvoiceText(order.paymentMethod === "google_pay" ? "Google Pay / UPI" : "Pay on delivery")}<br>Status: ${escapeInvoiceText(order.paymentStatus.toUpperCase())}<br>Order status: ${escapeInvoiceText(order.status.toUpperCase())}</p><small>Thank you for shopping with Clippora.</small></body></html>`;
}

import { describe, expect, it } from "vitest";
import { invoiceHtml } from "@/lib/invoice";
import { reviewInputSchema } from "@/lib/review-rules";
import { adminAccessDeniedMessage, adminOrderStatusSchema, authorisedAdminEmail, hasAdminRole, isAuthorisedAdminEmail } from "@/lib/admin-rules";
import type { StoreOrder } from "@/lib/clippora.functions";

const order: StoreOrder = {
  id: "order-1", orderNumber: "CLIP-1001", date: "2026-01-02T00:00:00.000Z",
  customer: { name: "Customer <script>", email: "customer@example.com", phone: "9876543210", address: "Chennai & Co" },
  items: [{ productId: "s1", name: "Blush Satin Scrunchie", price: 15, quantity: 2, img: "photo.jpg" }],
  total: 30, paymentMethod: "pay_on_delivery", paymentStatus: "pending", status: "confirmed",
};

describe("downloadable invoice rules", () => {
  it("shows the exact ₹30 total and pending payment state", () => {
    const html = invoiceHtml(order);
    expect(html).toContain("Total: ₹30");
    expect(html).toContain("Status: PENDING");
    expect(html).toContain("Qty 2");
  });
  it("escapes customer text before creating the downloadable bill", () => {
    const html = invoiceHtml(order);
    expect(html).not.toContain("Customer <script>");
    expect(html).toContain("Customer &lt;script&gt;");
    expect(html).toContain("Chennai &amp; Co");
  });
});

describe("customer rating rules", () => {
  it.each([1, 5])("accepts the boundary rating %i", (rating) => {
    expect(reviewInputSchema.safeParse({ productId: "s1", rating, review: "Beautiful quality" }).success).toBe(true);
  });
  it.each([0, 6, 2.5])("rejects invalid rating %s", (rating) => {
    expect(reviewInputSchema.safeParse({ productId: "s1", rating, review: "Beautiful quality" }).success).toBe(false);
  });
});

describe("owner order-status rules", () => {
  it.each(["pending", "confirmed", "completed", "cancelled"])("allows the requested %s order status", (status) => {
    expect(adminOrderStatusSchema.safeParse(status).success).toBe(true);
  });
  it("rejects an unrecognised order status", () => {
    expect(adminOrderStatusSchema.safeParse("shipped").success).toBe(false);
  });
  it.each(["delivered", "refunded"])("does not accept the retired %s status", (status) => {
    expect(adminOrderStatusSchema.safeParse(status).success).toBe(false);
  });
});

describe("owner access rules", () => {
  it("allows only a server-confirmed admin role to open owner controls", () => {
    expect(hasAdminRole(true)).toBe(true);
    expect(hasAdminRole(false)).toBe(false);
  });

  it("recognises only the authorised owner email, regardless of case", () => {
    expect(isAuthorisedAdminEmail(authorisedAdminEmail.toUpperCase())).toBe(true);
    expect(isAuthorisedAdminEmail("vaishnavip26ucc@jkkn.ac.in")).toBe(false);
    expect(isAuthorisedAdminEmail("customer@example.com")).toBe(false);
    expect(isAuthorisedAdminEmail(undefined)).toBe(false);
    expect(adminAccessDeniedMessage).toBe("Access Denied – You are not an authorised admin.");
  });
});

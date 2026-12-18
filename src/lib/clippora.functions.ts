import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { defaultProducts, getFixedPrice, type Category, type ClipKind } from "@/lib/clips-store";
import { reviewInputSchema } from "@/lib/review-rules";
import { adminAccessDeniedMessage, adminOrderStatusSchema, adminPaymentStatusSchema, hasAdminRole, isAuthorisedAdminEmail } from "@/lib/admin-rules";

export type PaymentStatus = "pending" | "paid" | "failed";
export type OrderStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type PaymentMethod = "pay_on_delivery" | "google_pay";
export type StoreOrder = {
  id: string;
  orderNumber: string;
  date: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  total: number;
  customer: { name: string; email: string; phone: string; address: string };
  items: { productId: string; name: string; price: number; img: string; quantity: number }[];
};
export type ProfileData = { name: string; phone: string; address: string; preferences: { orderUpdates: boolean; offers: boolean } };
export type Review = { id: string; productId: string; customerName: string; rating: number; review: string; createdAt: string };
export type Suggestion = { id: string; customerName: string; productCode: string; productName: string; details: string; status: string; createdAt: string };
export type Feedback = { id: string; customerName: string; topic: string; message: string; createdAt: string };
export type AdminOffer = { id: string; title: string; description: string; imagePath: string; includedProducts: string[]; offerPrice: number; expiresAt: string | null; isActive: boolean };

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[0-9+ ()-]{10,20}$/),
  address: z.string().trim().min(5).max(500),
  preferences: z.object({ orderUpdates: z.boolean(), offers: z.boolean() }).default({ orderUpdates: true, offers: false }),
});
const orderSchema = z.object({
  customer: profileSchema.omit({ preferences: true }),
  paymentMethod: z.enum(["pay_on_delivery", "google_pay"]),
  items: z.array(z.object({
    productId: z.string().trim().min(1).max(100),
    name: z.string().trim().min(1).max(160),
    img: z.string().max(2_000_000),
    category: z.enum(["clips", "scrunchies", "headbands", "bows"]),
    kind: z.enum(["crochet", "bow-claw", "flower"]).optional(),
    quantity: z.number().int().min(1).max(20),
  })).min(1).max(50),
});

type OrderRow = Database["public"]["Tables"]["orders"]["Row"] & { order_items: Database["public"]["Tables"]["order_items"]["Row"][] };
function mapOrder(row: OrderRow): StoreOrder {
  return {
    id: row.id, orderNumber: row.order_number, date: row.created_at,
    status: row.status as OrderStatus, paymentMethod: row.payment_method as PaymentMethod, paymentStatus: row.payment_status as PaymentStatus,
    total: row.total, customer: { name: row.customer_name, email: row.customer_email, phone: row.phone, address: row.address },
    items: row.order_items.map((item) => ({ productId: item.product_id, name: item.product_name, price: item.product_price, img: item.product_image, quantity: item.quantity })),
  };
}
function preferences(value: unknown): ProfileData["preferences"] {
  if (typeof value !== "object" || value === null) return { orderUpdates: true, offers: false };
  const record = value as Record<string, unknown>;
  return { orderUpdates: record["orderUpdates"] !== false, offers: record["offers"] === true };
}
async function customerName(supabase: { from: (table: "profiles") => any }, userId: string): Promise<string> {
  const { data } = await supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle();
  return data?.full_name || "Clippora customer";
}
async function requireAdmin(supabase: any, userId: string, email: unknown) {
  if (!isAuthorisedAdminEmail(email)) throw new Error(adminAccessDeniedMessage);
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !hasAdminRole(data)) throw new Error(adminAccessDeniedMessage);
}
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export const getMyProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<ProfileData> => {
  const { data, error } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
  if (error) throw new Error(error.message);
  return { name: data?.full_name ?? "", phone: data?.phone ?? "", address: data?.address ?? "", preferences: preferences(data?.preferences) };
});

export const saveMyProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(profileSchema).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("profiles").upsert({ id: context.userId, full_name: data.name, phone: data.phone, address: data.address, preferences: data.preferences, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  return { success: true };
});

export const createOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(orderSchema).handler(async ({ data, context }) => {
  if (data.paymentMethod === "google_pay") throw new Error("Google Pay is not connected yet. Choose pay on delivery.");
  const lines = data.items.map((item) => {
    const known = defaultProducts.find((product) => product.id === item.productId);
    const category = (known?.category ?? item.category) as Category;
    const kind = (known?.kind ?? item.kind) as ClipKind | undefined;
    return {
      product_id: item.productId,
      product_name: known?.name ?? item.name,
      product_image: known?.img ?? item.img,
      product_price: known?.price ?? getFixedPrice(category, kind),
      quantity: item.quantity,
    };
  });
  const total = lines.reduce((sum, item) => sum + item.product_price * item.quantity, 0);
  const email = typeof context.claims.email === "string" ? context.claims.email : "";
  const { data: inserted, error } = await context.supabase.from("orders").insert({
    user_id: context.userId, customer_name: data.customer.name, customer_email: email, phone: data.customer.phone, address: data.customer.address,
    payment_method: data.paymentMethod, payment_status: "pending", status: "pending", total,
  }).select("*").single();
  if (error) throw new Error(error.message);
  const { error: itemError } = await context.supabase.from("order_items").insert(lines.map((line) => ({ ...line, order_id: inserted.id })));
  if (itemError) throw new Error(`Order could not be completed: ${itemError.message}`);
  const { data: full, error: readError } = await context.supabase.from("orders").select("*, order_items(*)").eq("id", inserted.id).single();
  if (readError) throw new Error(readError.message);
  return mapOrder(full);
});

export const getMyOrders = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<StoreOrder[]> => {
  const { data, error } = await context.supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map(mapOrder);
});

export const getProductReviews = createServerFn({ method: "GET" }).inputValidator(z.object({ productId: z.string().min(1).max(100) })).handler(async ({ data }): Promise<Review[]> => {
  const { data: rows, error } = await publicClient().from("reviews").select("*").eq("product_id", data.productId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return rows.map((row) => ({ id: row.id, productId: row.product_id, customerName: row.customer_name, rating: row.rating, review: row.review, createdAt: row.created_at }));
});

export const submitReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(reviewInputSchema).handler(async ({ data, context }) => {
  const { data: purchases, error: purchaseError } = await context.supabase.from("orders").select("id, order_items!inner(product_id)").eq("order_items.product_id", data.productId).limit(1);
  if (purchaseError) throw new Error(purchaseError.message);
  if (!purchases.length) throw new Error("You can review this product after purchasing it.");
  const name = await customerName(context.supabase, context.userId);
  const { error } = await context.supabase.from("reviews").insert({ user_id: context.userId, product_id: data.productId, customer_name: name, rating: data.rating, review: data.review });
  if (error) throw new Error(error.code === "23505" ? "You already reviewed this product." : error.message);
  return { success: true };
});

export const submitFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ topic: z.string().trim().min(2).max(80), message: z.string().trim().min(3).max(1500) })).handler(async ({ data, context }) => {
  const name = await customerName(context.supabase, context.userId);
  const { error } = await context.supabase.from("feedback").insert({ user_id: context.userId, customer_name: name, topic: data.topic, message: data.message });
  if (error) throw new Error(error.message);
  return { success: true };
});

export const submitSuggestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ productCode: z.string().trim().max(100), productName: z.string().trim().min(2).max(160), details: z.string().trim().max(1000) })).handler(async ({ data, context }) => {
  const name = await customerName(context.supabase, context.userId);
  const { error } = await context.supabase.from("product_suggestions").insert({ user_id: context.userId, customer_name: name, product_code: data.productCode, product_name: data.productName, details: data.details });
  if (error) throw new Error(error.message);
  return { success: true };
});

export const getWishlist = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<string[]> => {
  const { data, error } = await context.supabase.from("wishlists").select("product_id").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((row) => row.product_id);
});

export const toggleWishlist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ productId: z.string().min(1).max(100) })).handler(async ({ data, context }) => {
  const { data: existing, error: readError } = await context.supabase.from("wishlists").select("product_id").eq("product_id", data.productId).maybeSingle();
  if (readError) throw new Error(readError.message);
  const query = existing
    ? context.supabase.from("wishlists").delete().eq("product_id", data.productId)
    : context.supabase.from("wishlists").insert({ user_id: context.userId, product_id: data.productId });
  const { error } = await query;
  if (error) throw new Error(error.message);
  return { saved: !existing };
});

export const getAdminDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  if (!isAuthorisedAdminEmail(context.claims["email"])) return { isAdmin: false, orders: [] as StoreOrder[], reviews: [] as Review[], suggestions: [] as Suggestion[], feedback: [] as Feedback[], offers: [] as AdminOffer[], visitorCount: 0 };
  const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!hasAdminRole(isAdmin)) return { isAdmin: false, orders: [] as StoreOrder[], reviews: [] as Review[], suggestions: [] as Suggestion[], feedback: [] as Feedback[], offers: [] as AdminOffer[], visitorCount: 0 };
  const [orders, reviews, suggestions, feedback, offers, visits] = await Promise.all([
    context.supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }),
    context.supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    context.supabase.from("product_suggestions").select("*").order("created_at", { ascending: false }),
    context.supabase.from("feedback").select("*").order("created_at", { ascending: false }),
    context.supabase.from("combo_offers").select("*").order("created_at", { ascending: false }),
    context.supabase.from("site_visits").select("visitor_token"),
  ]);
  for (const result of [orders, reviews, suggestions, feedback, offers, visits]) if (result.error) throw new Error(result.error.message);
  return {
    isAdmin: true,
    orders: (orders.data ?? []).map(mapOrder),
    reviews: (reviews.data ?? []).map((row) => ({ id: row.id, productId: row.product_id, customerName: row.customer_name, rating: row.rating, review: row.review, createdAt: row.created_at })),
    suggestions: (suggestions.data ?? []).map((row) => ({ id: row.id, customerName: row.customer_name, productCode: row.product_code, productName: row.product_name, details: row.details, status: row.status, createdAt: row.created_at })),
    feedback: (feedback.data ?? []).map((row) => ({ id: row.id, customerName: row.customer_name, topic: row.topic, message: row.message, createdAt: row.created_at })),
    offers: (offers.data ?? []).map((row) => ({ id: row.id, title: row.title, description: row.description, imagePath: row.image_path, includedProducts: Array.isArray(row.included_products) ? row.included_products.filter((item): item is string => typeof item === "string") : [], offerPrice: row.offer_price, expiresAt: row.expires_at, isActive: row.is_active })),
    visitorCount: new Set((visits.data ?? []).map((visit) => visit.visitor_token)).size,
  };
});

export const updateAdminOrder = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ orderId: z.string().uuid(), status: adminOrderStatusSchema, paymentStatus: adminPaymentStatusSchema })).handler(async ({ data, context }) => {
  await requireAdmin(context.supabase, context.userId, context.claims["email"]);
  const { data: updatedOrder, error } = await context.supabase.from("orders").update({ status: data.status, payment_status: data.paymentStatus }).eq("id", data.orderId).select("id, status, payment_status").maybeSingle();
  if (error) throw new Error(error.message);
  if (!updatedOrder) throw new Error("This order could not be found. Refresh the dashboard and try again.");
  return { success: true, orderId: updatedOrder.id, status: updatedOrder.status as OrderStatus, paymentStatus: updatedOrder.payment_status as PaymentStatus };
});

export const verifyAdminAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({})).handler(async ({ context }) => {
  await requireAdmin(context.supabase, context.userId, context.claims["email"]);
  return { success: true };
});

const offerSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1500),
  imagePath: z.string().trim().max(500),
  includedProducts: z.array(z.string().min(1).max(100)).min(1).max(20),
  offerPrice: z.number().int().min(1).max(100_000),
  expiresAt: z.string().datetime().nullable(),
  isActive: z.boolean(),
});

export const saveAdminOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(offerSchema).handler(async ({ data, context }) => {
  await requireAdmin(context.supabase, context.userId, context.claims["email"]);
  const payload = { title: data.title, description: data.description, image_path: data.imagePath, included_products: data.includedProducts, offer_price: data.offerPrice, expires_at: data.expiresAt, is_active: data.isActive, updated_at: new Date().toISOString() };
  const query = data.id ? context.supabase.from("combo_offers").update(payload).eq("id", data.id) : context.supabase.from("combo_offers").insert(payload);
  const { error } = await query;
  if (error) throw new Error(error.message);
  return { success: true };
});

export const archiveAdminOffer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data, context }) => {
  await requireAdmin(context.supabase, context.userId, context.claims["email"]);
  const { error } = await context.supabase.from("combo_offers").update({ is_active: false, updated_at: new Date().toISOString() }).eq("id", data.id);
  if (error) throw new Error(error.message);
  return { success: true };
});

export const updateSuggestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ suggestionId: z.string().uuid(), status: z.enum(["new", "reviewed", "added", "rejected"]) })).handler(async ({ data, context }) => {
  await requireAdmin(context.supabase, context.userId, context.claims["email"]);
  const { error } = await context.supabase.from("product_suggestions").update({ status: data.status }).eq("id", data.suggestionId);
  if (error) throw new Error(error.message);
  return { success: true };
});

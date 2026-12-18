import { streamResponse } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminAccessDeniedMessage, hasAdminRole, isAuthorisedAdminEmail } from "@/lib/admin-rules";
import { defaultProducts } from "@/lib/clips-store";

const MODEL = "openai/gpt-6.1-sol" as const;

type Recommendation = { id: string; reason: string };
type ShopProduct = { id: string; code: string; name: string; description: string; category: string; colors: string[]; price: number; imageUrl: string };

const imageSchema = z.object({
  imageDataUrl: z.string().regex(/^data:image\/(jpeg|png|webp);base64,/).max(4_000_000),
});

function cleanText(value: string) {
  return value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ").trim().slice(0, 10_000);
}

async function responseText(input: Parameters<typeof streamResponse>[0]) {
  const stream = await streamResponse(input);
  let text = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.output_text.done" && !text) text = event.text;
  }
  return cleanText(text);
}

function productsFromCatalog(rows: Array<{ id: string; code: string; name: string; description: string; image_url: string; category: string; colors: unknown; price: number; is_active: boolean }>): ShopProduct[] {
  const custom = rows.filter((row) => row.is_active).map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    category: row.category,
    colors: Array.isArray(row.colors) ? row.colors.filter((color): color is string => typeof color === "string") : [],
    price: row.price,
  }));
  const replacementIds = new Set(custom.map((product) => product.id));
  return [...defaultProducts.filter((product) => !replacementIds.has(product.id)).map(({ id, code, name, description, img, category, colors, price }) => ({ id, code, name, description, imageUrl: img, category, colors, price })), ...custom];
}

async function liveProducts(supabase: { from: (table: "catalog_products") => any }): Promise<ShopProduct[]> {
  const { data, error } = await supabase.from("catalog_products").select("id, code, name, description, image_url, category, colors, price, is_active").order("updated_at", { ascending: false });
  if (error) throw new Error("The accessory catalogue could not be read.");
  return productsFromCatalog(data ?? []);
}

function catalogPrompt(products: ShopProduct[]) {
  return products.map((product) => `${product.id} | ${product.code} | ${product.name} | ${product.category} | ${product.colors.join(", ")} | ₹${product.price} | ${product.description}`).join("\n");
}

function recommendationsFromText(text: string, products: ShopProduct[]) {
  const codes = [...new Set([...text.matchAll(/\b(?:ID|CODE)\s*[:=-]?\s*([A-Z0-9-]+)/gi)].map((match) => match[1]?.toUpperCase()).filter((value): value is string => Boolean(value)))];
  return codes.flatMap((code) => {
    const product = products.find((item) => item.id.toUpperCase() === code || item.code.toUpperCase() === code);
    return product ? [{ id: product.id, reason: `${product.name} suits the analysed colours and occasion.` }] : [];
  }).slice(0, 6);
}

const recommendationSchema = z.object({ productId: z.string().min(1).max(100).optional() });

export const getSimilarAccessories = createServerFn({ method: "POST" })
  .inputValidator(recommendationSchema)
  .handler(async ({ data }) => {
    const products = productsFromCatalog([]);
    const current = data.productId ? products.find((product) => product.id === data.productId) : undefined;
    if (!current) return { recommendations: [] as Recommendation[] };
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora's accessory stylist. Recommend only accessories appearing in the provided catalogue. Return at most four lines. Each line must be exactly `ID: <catalogue id or code>`. Do not invent products, prices, or discounts.",
      input: `Current product: ${current.name}, ${current.category}, colours ${current.colors.join(", ")}.\n\nCatalogue:\n${catalogPrompt(products.filter((product) => product.id !== current.id))}`,
      max_output_tokens: 240,
    });
    return { recommendations: recommendationsFromText(answer, products) };
  });

export const getPersonalisedRecommendations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [products, profile, wishlist, orders, activity] = await Promise.all([
      liveProducts(context.supabase),
      context.supabase.from("profiles").select("preferences").eq("id", context.userId).maybeSingle(),
      context.supabase.from("wishlists").select("product_id").order("created_at", { ascending: false }).limit(20),
      context.supabase.from("orders").select("order_items(product_id, product_name)").order("created_at", { ascending: false }).limit(20),
      context.supabase.from("customer_activity").select("activity_type, product_id, search_query").order("created_at", { ascending: false }).limit(30),
    ]);
    for (const result of [profile, wishlist, orders, activity]) if (result.error) throw new Error("Your shopping preferences could not be read.");
    const contextSummary = JSON.stringify({
      profile: profile.data?.preferences ?? {},
      favourites: (wishlist.data ?? []).map((row) => row.product_id),
      purchases: (orders.data ?? []).flatMap((order) => order.order_items.map((item) => item.product_id)),
      browsing: activity.data ?? [],
    });
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora's personal accessory stylist. Select only available catalogue products based on the shopper context. Include occasion variety for birthdays, parties, college, weddings and daily use where appropriate. Return at most six lines, exactly `ID: <catalogue id or code>`. Do not invent products, prices, purchases, preferences or discounts.",
      input: `Shopper context: ${contextSummary}\n\nCatalogue:\n${catalogPrompt(products)}`,
      max_output_tokens: 360,
    });
    return { recommendations: recommendationsFromText(answer, products) };
  });

export const analyseOutfit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(imageSchema)
  .handler(async ({ data, context }) => {
    const products = await liveProducts(context.supabase);
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora's visual outfit stylist. Analyse the supplied outfit photo for colours, pattern and formality. Recommend only matching accessories from the catalogue. Return a brief first line beginning `STYLE:` and then at most six lines exactly `ID: <catalogue id or code>`. Never identify a person or make claims about body, age, race, religion or health. Do not invent products or discounts.",
      input: [{ role: "user", content: [{ type: "input_text", text: `Catalogue:\n${catalogPrompt(products)}` }, { type: "input_image", image_url: data.imageDataUrl, detail: "low" }] }],
      max_output_tokens: 440,
    });
    const style = answer.split("\n").find((line) => line.toUpperCase().startsWith("STYLE:"))?.replace(/^STYLE:\s*/i, "") || "Your outfit has been analysed.";
    return { style, recommendations: recommendationsFromText(answer, products) };
  });

export const scanAccessoryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(imageSchema)
  .handler(async ({ data, context }) => {
    const products = await liveProducts(context.supabase);
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora's visual accessory finder. Identify the accessory type, colours and design in the supplied image. Match it only to this catalogue. Start with `DETAILS:` followed by a short description. If an exact or close item is available, add up to four lines exactly `ID: <catalogue id or code>`. If no catalogue item matches, add one line `NOT_FOUND`. Do not invent products or prices.",
      input: [{ role: "user", content: [{ type: "input_text", text: `Catalogue:\n${catalogPrompt(products)}` }, { type: "input_image", image_url: data.imageDataUrl, detail: "low" }] }],
      max_output_tokens: 400,
    });
    const details = answer.split("\n").find((line) => line.toUpperCase().startsWith("DETAILS:"))?.replace(/^DETAILS:\s*/i, "") || "Accessory image analysed.";
    const recommendations = recommendationsFromText(answer, products);
    return { details, recommendations, found: recommendations.length > 0 && !answer.toUpperCase().includes("NOT_FOUND") };
  });

export const recordShoppingActivity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.union([
    z.object({ activityType: z.literal("product_view"), productId: z.string().min(1).max(100) }),
    z.object({ activityType: z.literal("search"), searchQuery: z.string().trim().min(2).max(160) }),
  ]))
  .handler(async ({ data, context }) => {
    const { error } = data.activityType === "product_view"
      ? await context.supabase.from("customer_activity").insert({ user_id: context.userId, activity_type: "product_view", product_id: data.productId, search_query: null })
      : await context.supabase.from("customer_activity").insert({ user_id: context.userId, activity_type: "search", product_id: null, search_query: data.searchQuery });
    if (error) throw new Error("Shopping activity could not be saved.");
    return { success: true };
  });

export const getAdminAiInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!isAuthorisedAdminEmail(context.claims["email"])) throw new Error(adminAccessDeniedMessage);
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !hasAdminRole(isAdmin)) throw new Error(adminAccessDeniedMessage);
    const [feedback, reviews, suggestions, activity, orderItems] = await Promise.all([
      context.supabase.from("feedback").select("topic, message").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("reviews").select("product_id, rating, review").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("product_suggestions").select("product_name, details, status").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("customer_activity").select("activity_type, product_id, search_query").order("created_at", { ascending: false }).limit(200),
      context.supabase.from("order_items").select("product_id, product_name, quantity").limit(300),
    ]);
    for (const result of [feedback, reviews, suggestions, activity, orderItems]) if (result.error) throw new Error("AI insights could not read shop information.");
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora's private shop analyst. Create a concise operational report with these markdown headings: Positive feedback, Customer concerns, Unavailable requests, Popular demand, Search demand, and Suggested improvements. Base every statement only on the provided records. If no record exists for a section, say no data yet. Never invent sales, discounts, customer identities, or facts.",
      input: JSON.stringify({ feedback: feedback.data ?? [], reviews: reviews.data ?? [], suggestions: suggestions.data ?? [], activity: activity.data ?? [], orderItems: orderItems.data ?? [] }),
      max_output_tokens: 900,
    });
    return { insight: answer || "No customer activity is available for analysis yet." };
  });

export type AssistantConversation = { id: string; title: string; updatedAt: string };
export type AssistantMessage = { id: string; role: "user" | "assistant"; content: string; createdAt: string };

export function assistantProductIds(content: string) {
  return [...new Set([...content.matchAll(/^PRODUCT\s*:\s*([^\s]+)\s*$/gim)].map((match) => match[1]?.trim().toUpperCase()).filter((value): value is string => Boolean(value)))].slice(0, 4);
}

export function assistantDisplayText(content: string) {
  return cleanText(content.replace(/^PRODUCT\s*:\s*[^\s]+\s*$/gim, "").replace(/^PRODUCT_NOT_FOUND\s*$/gim, "")).replace(/\n{3,}/g, "\n\n").trim();
}

export function assistantProductNotFound(content: string) {
  return /^PRODUCT_NOT_FOUND\s*$/im.test(content);
}

const conversationSchema = z.object({ conversationId: z.string().uuid() });

export const listAssistantConversations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AssistantConversation[]> => {
    const { data, error } = await context.supabase.from("ai_conversations").select("id, title, updated_at").order("updated_at", { ascending: false }).limit(100);
    if (error) throw new Error("Conversations could not be loaded.");
    return (data ?? []).map((item) => ({ id: item.id, title: item.title, updatedAt: item.updated_at }));
  });

export const createAssistantConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AssistantConversation> => {
    const { data, error } = await context.supabase.from("ai_conversations").insert({ user_id: context.userId }).select("id, title, updated_at").single();
    if (error) throw new Error("A new conversation could not be started.");
    return { id: data.id, title: data.title, updatedAt: data.updated_at };
  });

export const getAssistantMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(conversationSchema)
  .handler(async ({ data, context }): Promise<AssistantMessage[]> => {
    const { data: messages, error } = await context.supabase.from("ai_messages").select("id, role, content, created_at").eq("conversation_id", data.conversationId).order("created_at", { ascending: true }).limit(200);
    if (error) throw new Error("Conversation messages could not be loaded.");
    return (messages ?? []).flatMap((message) => message.role === "user" || message.role === "assistant" ? [{ id: message.id, role: message.role, content: message.content, createdAt: message.created_at }] : []);
  });

export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ conversationId: z.string().uuid(), message: z.string().trim().min(1).max(3000) }))
  .handler(async ({ data, context }): Promise<AssistantMessage> => {
    const { data: conversation, error: conversationError } = await context.supabase.from("ai_conversations").select("id, title").eq("id", data.conversationId).maybeSingle();
    if (conversationError || !conversation) throw new Error("This conversation is not available.");
    const { data: insertedUser, error: insertError } = await context.supabase.from("ai_messages").insert({ conversation_id: conversation.id, user_id: context.userId, role: "user", content: data.message }).select("id, role, content, created_at").single();
    if (insertError) throw new Error("Your message could not be saved.");
    const [history, products, profile, orders] = await Promise.all([
      context.supabase.from("ai_messages").select("role, content").eq("conversation_id", conversation.id).order("created_at", { ascending: true }).limit(60),
      liveProducts(context.supabase),
      context.supabase.from("profiles").select("full_name, preferences").eq("id", context.userId).maybeSingle(),
      context.supabase.from("orders").select("order_number, status, payment_status, total, order_items(product_name, quantity)").order("created_at", { ascending: false }).limit(10),
    ]);
    for (const result of [history, profile, orders]) if (result.error) throw new Error("Clippora Assistant could not read your shopping details.");
    const answer = await responseText({
      model: MODEL,
      instructions: "You are Clippora Assistant, a warm and concise hair-accessory shopping helper. Answer only from the supplied catalogue, customer account summary, and order summary. Never claim an item is available unless it appears in the catalogue. Never invent payment status, delivery timing, price, discounts, policies, or order details. For a customer request for accessory suggestions, matching, colours, occasions, styles, or products, finish your reply with up to four separate lines in exactly this format: `PRODUCT: <catalogue id or code>`. These must be real matching catalogue items only. If no matching catalogue product exists, finish your reply with exactly `PRODUCT_NOT_FOUND`. Do not add product directives for order or account questions. Keep answers friendly and simple.",
      input: `Customer profile: ${JSON.stringify(profile.data ?? {})}\nOrders: ${JSON.stringify(orders.data ?? [])}\nCatalogue:\n${catalogPrompt(products)}\n\nConversation:\n${(history.data ?? []).map((message) => `${message.role}: ${message.content}`).join("\n")}`,
      max_output_tokens: 700,
    });
    if (!answer) throw new Error("Clippora Assistant could not complete that answer. Please try again.");
    const { data: insertedAssistant, error: assistantError } = await context.supabase.from("ai_messages").insert({ conversation_id: conversation.id, user_id: context.userId, role: "assistant", content: answer }).select("id, role, content, created_at").single();
    if (assistantError) throw new Error("The assistant response could not be saved.");
    if (conversation.title === "New conversation") {
      const title = data.message.slice(0, 60);
      await context.supabase.from("ai_conversations").update({ title, updated_at: new Date().toISOString() }).eq("id", conversation.id);
    } else {
      await context.supabase.from("ai_conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversation.id);
    }
    return { id: insertedAssistant.id, role: "assistant", content: insertedAssistant.content, createdAt: insertedAssistant.created_at };
  });
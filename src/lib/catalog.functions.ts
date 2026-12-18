import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { adminAccessDeniedMessage, hasAdminRole, isAuthorisedAdminEmail } from "@/lib/admin-rules";

export type CatalogProductRecord = {
  id: string;
  code: string;
  name: string;
  description: string;
  imageUrl: string;
  category: "clips" | "scrunchies" | "headbands" | "bows";
  kind?: "crochet" | "bow-claw" | "flower";
  colors: string[];
  price: number;
  isActive: boolean;
};

const productSchema = z.object({
  id: z.string().trim().min(1).max(100),
  code: z.string().trim().min(1).max(100),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000),
  imageUrl: z.string().max(2_000_000),
  category: z.enum(["clips", "scrunchies", "headbands", "bows"]),
  kind: z.enum(["crochet", "bow-claw", "flower"]).optional(),
  colors: z.array(z.string().trim().min(1).max(40)).max(20),
  isActive: z.boolean().default(true),
});

function fixedPrice(category: CatalogProductRecord["category"], kind?: CatalogProductRecord["kind"]) {
  if (category === "scrunchies") return 15;
  if (category === "headbands" || category === "bows") return 20;
  if (kind === "crochet") return 50;
  if (kind === "bow-claw") return 60;
  return 15;
}

function mapProduct(row: Database["public"]["Tables"]["catalog_products"]["Row"]): CatalogProductRecord {
  const category = row.category as CatalogProductRecord["category"];
  const kind = row.clip_kind as CatalogProductRecord["kind"] | null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    category,
    ...(kind ? { kind } : {}),
    colors: Array.isArray(row.colors) ? row.colors.filter((color): color is string => typeof color === "string") : [],
    price: row.price,
    isActive: row.is_active,
  };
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

async function requireAdmin(supabase: any, userId: string, email: unknown) {
  if (!isAuthorisedAdminEmail(email)) throw new Error(adminAccessDeniedMessage);
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !hasAdminRole(data)) throw new Error(adminAccessDeniedMessage);
}

export const getPublicCatalogProducts = createServerFn({ method: "GET" }).handler(async (): Promise<CatalogProductRecord[]> => {
  const { data, error } = await publicClient().from("catalog_products").select("*").order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProduct);
});

export const saveCatalogProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(productSchema)
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId, context.claims["email"]);
    const price = fixedPrice(data.category, data.kind);
    const { error } = await context.supabase.from("catalog_products").upsert({
      id: data.id,
      code: data.code,
      name: data.name,
      description: data.description,
      image_url: data.imageUrl,
      category: data.category,
      clip_kind: data.category === "clips" ? data.kind ?? "flower" : null,
      colors: data.colors,
      price,
      is_active: data.isActive,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { success: true, price };
  });

export const archiveCatalogProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId, context.claims["email"]);
    const { error } = await context.supabase.from("catalog_products").update({ is_active: false, updated_at: new Date().toISOString() }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });
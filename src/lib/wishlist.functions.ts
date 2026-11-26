import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getCloudWishlist = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }): Promise<string[]> => {
  const { data, error } = await context.supabase.from("wishlists").select("product_id").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((row) => row.product_id);
});

export const toggleCloudWishlist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ productId: z.string().min(1).max(100) })).handler(async ({ data, context }) => {
  const { data: existing, error: readError } = await context.supabase.from("wishlists").select("product_id").eq("product_id", data.productId).maybeSingle();
  if (readError) throw new Error(readError.message);
  const { error } = existing
    ? await context.supabase.from("wishlists").delete().eq("product_id", data.productId)
    : await context.supabase.from("wishlists").insert({ user_id: context.userId, product_id: data.productId });
  if (error) throw new Error(error.message);
  return { saved: !existing };
});

import { z } from "zod";

export const reviewInputSchema = z.object({
  productId: z.string().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().min(3).max(1000),
});

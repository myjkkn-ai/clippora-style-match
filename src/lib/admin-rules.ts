import { z } from "zod";

export const adminOrderStatusSchema = z.enum(["pending", "confirmed", "completed", "cancelled"]);
export const adminPaymentStatusSchema = z.enum(["pending", "paid", "failed"]);

export function hasAdminRole(value: unknown): value is true {
  return value === true;
}
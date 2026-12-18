import { z } from "zod";

export const adminOrderStatusSchema = z.enum(["pending", "confirmed", "completed", "cancelled"]);
export const adminPaymentStatusSchema = z.enum(["pending", "paid", "failed"]);
export const authorisedAdminEmail = "vaishnavip26ucc@jkkn.ac.in";
export const adminAccessDeniedMessage = "Access Denied – You are not an authorised admin.";

export function hasAdminRole(value: unknown): value is true {
  return value === true;
}

export function isAuthorisedAdminEmail(value: unknown): value is string {
  return typeof value === "string" && value.trim().toLowerCase() === authorisedAdminEmail;
}
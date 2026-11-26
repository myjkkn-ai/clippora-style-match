import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .email("Enter a valid email address.")
  .max(255, "Email address is too long.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72, "Password is too long."),
});

const newPasswordSchema = z
  .string()
  .min(8, "Use at least 8 characters for your password.")
  .max(72, "Password is too long.");

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(100, "Name is too long."),
  email: emailSchema,
  password: newPasswordSchema,
});

export const resetPasswordSchema = z.object({ password: newPasswordSchema });

export function authenticationErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("already registered") || message.includes("already been registered")) {
    return "An account already exists with this email. Sign in instead, or reset your password.";
  }
  if (message.includes("invalid login credentials")) {
    return "We couldn't sign you in with those details. Check your email and password, or create an account if you are new to Clippora.";
  }
  if (message.includes("email rate limit") || message.includes("rate limit")) {
    return "Too many attempts. Please wait a moment before trying again.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirm your email from the message we sent, then sign in.";
  }
  if (message.includes("email address is not allowed") || message.includes("cannot receive email")) {
    return "Use an email address that can receive messages, then try again.";
  }
  return "We couldn't complete that request. Please try again.";
}
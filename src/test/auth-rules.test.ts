import { describe, expect, it } from "vitest";
import { authenticationErrorMessage, emailSchema, resetPasswordSchema, signInSchema, signUpSchema } from "@/lib/auth-rules";

describe("account validation rules", () => {
  it("requires a valid email address before creating an account", () => {
    expect(signUpSchema.safeParse({ name: "Vaishnavi", email: "not-an-email", password: "secure123" }).success).toBe(false);
  });

  it("requires an eight-character password for new and reset passwords", () => {
    expect(signUpSchema.safeParse({ name: "Vaishnavi", email: "vaishnavi@example.com", password: "short" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "secure123" }).success).toBe(true);
  });

  it("allows an existing six-character password to be entered for sign-in", () => {
    expect(signInSchema.safeParse({ email: "vaishnavi@example.com", password: "secret" }).success).toBe(true);
  });

  it("replaces the raw invalid-credentials error with customer-friendly guidance", () => {
    expect(authenticationErrorMessage(new Error("Invalid login credentials"))).toContain("Check your email and password");
  });

  it("requires a valid owner email before sending a password-recovery link", () => {
    expect(emailSchema.safeParse("owner@example.com").success).toBe(true);
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
  });

  it("explains when an email address cannot receive an account confirmation", () => {
    expect(authenticationErrorMessage(new Error("This email address is not allowed. Placeholder domains cannot receive email."))).toContain("can receive messages");
  });
});
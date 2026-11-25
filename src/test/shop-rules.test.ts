import { beforeEach, describe, expect, it } from "vitest";
import { cartTotal, defaultProducts, getFixedPrice, placeOrder, readOrders, readProducts, saveProducts } from "@/lib/clips-store";

describe("Fixed Clippora prices", () => {
  it("charges ₹50 for Crochet Clips", () => expect(getFixedPrice("clips", "crochet")).toBe(50));
  it("charges ₹60 for Bow Claw Clips", () => expect(getFixedPrice("clips", "bow-claw")).toBe(60));
  it("charges ₹15 for Flower Clips", () => expect(getFixedPrice("clips", "flower")).toBe(15));
  it("charges ₹15 for every scrunchie", () => expect(getFixedPrice("scrunchies")).toBe(15));
  it("charges ₹20 for every headband", () => expect(getFixedPrice("headbands")).toBe(20));
  it("charges ₹20 for every bow", () => expect(getFixedPrice("bows")).toBe(20));
});

describe("Cart and order calculations", () => {
  beforeEach(() => localStorage.clear());

  it("multiplies fixed product prices by their quantities", () => {
    expect(cartTotal({ c1: 2, s1: 3 }, defaultProducts)).toBe(145);
  });

  it("keeps a default product removed through Manage after reloading", () => {
    saveProducts(defaultProducts.filter((product) => product.id !== "c1"));
    expect(readProducts().some((product) => product.id === "c1")).toBe(false);
    expect(readProducts()).toHaveLength(defaultProducts.length - 1);
  });

  it("saves a placed order with its quantities and total and empties the cart", () => {
    localStorage.setItem("clippora_cart_v2", JSON.stringify({ c3: 2, h1: 1 }));
    const order = placeOrder({ name: "Vaishnavi", phone: "9876543210", address: "Chennai" });
    expect(order?.total).toBe(140);
    expect(order?.items).toHaveLength(2);
    expect(readOrders()[0]?.id).toBe(order?.id);
    expect(localStorage.getItem("clippora_cart_v2")).toBe("{}");
  });
});

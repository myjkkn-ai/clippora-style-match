import { describe, expect, it } from "vitest";
import { assistantDisplayText, assistantProductIds, assistantProductNotFound } from "@/lib/ai.functions";

describe("assistant product directives", () => {
  it("keeps only valid product references for shoppable assistant cards", () => {
    const message = "Try these for a soft lavender outfit.\nPRODUCT: BOW-B3\nPRODUCT: HEAD-H3";
    expect(assistantProductIds(message)).toEqual(["BOW-B3", "HEAD-H3"]);
    expect(assistantDisplayText(message)).toBe("Try these for a soft lavender outfit.");
  });

  it("shows an unavailable result instead of inventing a product", () => {
    const message = "I could not find that accessory in Clippora.\nPRODUCT_NOT_FOUND";
    expect(assistantProductNotFound(message)).toBe(true);
    expect(assistantDisplayText(message)).toBe("I could not find that accessory in Clippora.");
  });
});
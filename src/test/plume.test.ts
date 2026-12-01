import { describe, expect, it } from "vitest";

import { highlightErrors } from "@/lib/plume-highlight";
import { MAX_TEXT_LENGTH, correctionSchema, textInputSchema } from "@/lib/plume.schemas";

describe("text input rules", () => {
  it("rejects an empty text", () => {
    expect(textInputSchema.safeParse({ text: "   " }).success).toBe(false);
  });

  it("accepts a text up to the limit and rejects a longer one", () => {
    expect(textInputSchema.safeParse({ text: "a".repeat(MAX_TEXT_LENGTH) }).success).toBe(true);
    expect(textInputSchema.safeParse({ text: "a".repeat(MAX_TEXT_LENGTH + 1) }).success).toBe(false);
  });
});

describe("correction result", () => {
  it("is refused when an error lacks its rule or example", () => {
    const result = correctionSchema.safeParse({
      corrected_text: "Les enfants mangent.",
      errors: [{ original: "enfant", correction: "enfants", type: "accord", explanation: "x" }],
    });
    expect(result.success).toBe(false);
  });
});

describe("highlightErrors", () => {
  it("marks each faulty passage in reading order", () => {
    const segments = highlightErrors("Les enfant mange des pomme.", ["enfant", "mange", "pomme"]);
    expect(segments.filter((s) => s.errorIndex !== null).map((s) => s.text)).toEqual([
      "enfant",
      "mange",
      "pomme",
    ]);
    expect(segments.map((s) => s.text).join("")).toBe("Les enfant mange des pomme.");
  });

  it("leaves the text whole when a passage is not found", () => {
    expect(highlightErrors("Bonjour.", ["absent"])).toEqual([{ text: "Bonjour.", errorIndex: null }]);
  });
});

import { describe, expect, it } from "vitest";

import { highlightErrors } from "@/lib/plume-highlight";
import {
  MAX_TEXT_LENGTH,
  QUIZ_LENGTH,
  correctionSchema,
  credentialsSchema,
  progressOf,
  quizSchema,
  signupSchema,
  textInputSchema,
} from "@/lib/plume.schemas";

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

describe("quiz result", () => {
  const question = {
    question: "Ils ___ au cinéma.",
    choices: ["vont", "vons", "va", "vas"],
    answer_index: 0,
    explanation: "x",
    rule: "y",
  };
  const quizOf = (questions: unknown[]) => quizSchema.safeParse({ questions });

  it("accepts a full quiz with four choices per question", () => {
    expect(quizOf(Array.from({ length: QUIZ_LENGTH }, () => question)).success).toBe(true);
  });

  it("is refused when incomplete, or when the right answer points outside the choices", () => {
    expect(quizOf([question]).success).toBe(false);
    const broken = Array.from({ length: QUIZ_LENGTH }, () => ({ ...question, answer_index: 4 }));
    expect(quizOf(broken).success).toBe(false);
  });

  it("is refused when two choices are identical", () => {
    const twin = { ...question, choices: ["vont", "vont", "va", "vas"] };
    expect(quizOf(Array.from({ length: QUIZ_LENGTH }, () => twin)).success).toBe(false);
  });
});

describe("account credentials", () => {
  it("needs a valid email and a password of at least 8 characters", () => {
    expect(credentialsSchema.safeParse({ email: "lena@exemple.fr", password: "12345678" }).success).toBe(true);
    expect(credentialsSchema.safeParse({ email: "lena", password: "12345678" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ email: "lena@exemple.fr", password: "1234567" }).success).toBe(false);
  });
});

describe("sign-up", () => {
  it("needs a first name in addition to email and password", () => {
    const base = { email: "lena@exemple.fr", password: "12345678" };
    expect(signupSchema.safeParse({ ...base, displayName: "Léna" }).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, displayName: "  " }).success).toBe(false);
  });
});

describe("progression levels", () => {
  it("starts at level 1 with no activity", () => {
    expect(progressOf({ goodAnswers: 0, corrections: 0 })).toMatchObject({
      points: 0,
      level: 1,
      name: "Débutant",
      toNext: 50,
    });
  });

  it("counts 10 points per good answer and 5 per correction, and climbs levels", () => {
    expect(progressOf({ goodAnswers: 4, corrections: 2 })).toMatchObject({
      points: 50,
      level: 2,
      name: "Apprenti",
      toNext: 100,
      ratio: 0,
    });
    expect(progressOf({ goodAnswers: 100, corrections: 0 })).toMatchObject({
      level: 5,
      toNext: null,
      ratio: 1,
    });
  });
});

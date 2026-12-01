import { createServerFn } from "@tanstack/react-start";

import { quizInputSchema, rephraseInputSchema, textInputSchema } from "./plume.schemas";
import { correctText, generateQuiz, rephraseText } from "./plume.server";

// Public on purpose: basic correction works without an account. Texts are sent to the
// AI service for the request only and are never stored or logged.
export const correctTextFn = createServerFn({ method: "POST" })
  .inputValidator((d) => textInputSchema.parse(d))
  .handler(async ({ data }) => correctText(data.text));

export const rephraseTextFn = createServerFn({ method: "POST" })
  .inputValidator((d) => rephraseInputSchema.parse(d))
  .handler(async ({ data }) => rephraseText(data.text, data.style));

// Public on purpose: quizzes are open to everyone; only saving a score needs an account.
export const generateQuizFn = createServerFn({ method: "POST" })
  .inputValidator((d) => quizInputSchema.parse(d))
  .handler(async ({ data }) => generateQuiz(data.theme, data.level));

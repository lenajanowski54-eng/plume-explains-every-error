import { z } from "zod";

/** Longest text PLUME accepts in one request. */
export const MAX_TEXT_LENGTH = 5000;

export const textInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Écris ou colle un texte avant de continuer.")
    .max(MAX_TEXT_LENGTH, `Ton texte dépasse ${MAX_TEXT_LENGTH} caractères. Raccourcis-le un peu.`),
});

export const ERROR_TYPES = [
  "orthographe",
  "grammaire",
  "conjugaison",
  "accord",
  "ponctuation",
] as const;
export type ErrorType = (typeof ERROR_TYPES)[number];

export const ERROR_TYPE_LABELS: Record<ErrorType, string> = {
  orthographe: "Orthographe",
  grammaire: "Grammaire",
  conjugaison: "Conjugaison",
  accord: "Accord",
  ponctuation: "Ponctuation",
};

export const correctionSchema = z.object({
  corrected_text: z.string().min(1),
  errors: z.array(
    z.object({
      original: z.string().min(1),
      correction: z.string(),
      type: z.enum(ERROR_TYPES),
      explanation: z.string().min(1),
      rule: z.string().min(1),
      example: z.string().min(1),
    }),
  ),
});
export type Correction = z.infer<typeof correctionSchema>;
export type CorrectionError = Correction["errors"][number];

export const REPHRASE_STYLES = [
  "naturel",
  "professionnel",
  "scolaire",
  "fluide",
  "simple",
] as const;
export type RephraseStyle = (typeof REPHRASE_STYLES)[number];

export const REPHRASE_STYLE_LABELS: Record<RephraseStyle, string> = {
  naturel: "Naturel",
  professionnel: "Professionnel",
  scolaire: "Scolaire",
  fluide: "Plus fluide",
  simple: "Plus simple",
};

export const rephraseInputSchema = textInputSchema.extend({
  style: z.enum(REPHRASE_STYLES),
});

/** A service failure is always reported as such, never replaced by made-up output. */
export type ServiceFailure = { ok: false; message: string };
export type CorrectionResult = { ok: true; correction: Correction } | ServiceFailure;
export type RephraseResult = { ok: true; text: string } | ServiceFailure;

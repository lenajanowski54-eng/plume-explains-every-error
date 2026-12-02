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

/** Quiz themes are the same five families PLUME uses to classify errors. */
export const QUIZ_LEVELS = ["facile", "moyen", "difficile"] as const;
export type QuizLevel = (typeof QUIZ_LEVELS)[number];

export const QUIZ_LEVEL_LABELS: Record<QuizLevel, string> = {
  facile: "Facile",
  moyen: "Moyen",
  difficile: "Difficile",
};

export const QUIZ_LENGTH = 5;
export const QUIZ_CHOICE_COUNT = 4;

export const quizInputSchema = z.object({
  theme: z.enum(ERROR_TYPES),
  level: z.enum(QUIZ_LEVELS),
});
export type QuizInput = z.infer<typeof quizInputSchema>;

export const quizSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        choices: z
          .array(z.string().min(1))
          .length(QUIZ_CHOICE_COUNT)
          .refine((choices) => new Set(choices).size === choices.length),
        answer_index: z
          .number()
          .int()
          .min(0)
          .max(QUIZ_CHOICE_COUNT - 1),
        explanation: z.string().min(1),
        rule: z.string().min(1),
      }),
    )
    .length(QUIZ_LENGTH),
});
export type Quiz = z.infer<typeof quizSchema>;
export type QuizQuestion = Quiz["questions"][number];
export type QuizResult = { ok: true; quiz: Quiz } | ServiceFailure;

export const MIN_PASSWORD_LENGTH = 8;

export const credentialsSchema = z.object({
  email: z.string().trim().email("Cette adresse email ne semble pas valide.").max(255),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Ton mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`)
    .max(72, "Ton mot de passe est trop long (72 caractères maximum)."),
});

export const MAX_NAME_LENGTH = 40;

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Indique ton prénom.")
  .max(MAX_NAME_LENGTH, `Ton prénom est trop long (${MAX_NAME_LENGTH} caractères maximum).`);

export const signupSchema = credentialsSchema.extend({ displayName: displayNameSchema });

/** Progression: points come from good quiz answers and from corrections done while signed in. */
export const POINTS_PER_GOOD_ANSWER = 10;
export const POINTS_PER_CORRECTION = 5;

export const LEVELS = [
  { name: "Débutant", from: 0 },
  { name: "Apprenti", from: 50 },
  { name: "Confirmé", from: 150 },
  { name: "Expert", from: 400 },
  { name: "Maître des mots", from: 1000 },
] as const;

export type Progress = {
  points: number;
  /** 1-based level number. */
  level: number;
  name: string;
  /** Points still needed for the next level; null at the last level. */
  toNext: number | null;
  nextName: string | null;
  /** Share of the current level already covered, from 0 to 1. */
  ratio: number;
};

export function progressOf(stats: { goodAnswers: number; corrections: number }): Progress {
  const points =
    stats.goodAnswers * POINTS_PER_GOOD_ANSWER + stats.corrections * POINTS_PER_CORRECTION;
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (points >= level.from) index = i;
  });
  const current = LEVELS[index] ?? LEVELS[0];
  const next = LEVELS[index + 1];
  return {
    points,
    level: index + 1,
    name: current.name,
    toNext: next ? next.from - points : null,
    nextName: next ? next.name : null,
    ratio: next ? (points - current.from) / (next.from - current.from) : 1,
  };
}

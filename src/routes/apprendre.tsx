import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, Check, GraduationCap, Loader2, RotateCcw, X } from "lucide-react";
import { useState } from "react";

import { ErrorCard, LoadingCard, PageIntro } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import { generateQuizFn } from "@/lib/plume.functions";
import {
  ERROR_TYPES,
  ERROR_TYPE_LABELS,
  QUIZ_LENGTH,
  QUIZ_LEVELS,
  QUIZ_LEVEL_LABELS,
  type QuizInput,
} from "@/lib/plume.schemas";

export const Route = createFileRoute("/apprendre")({
  head: () => ({
    meta: [
      { title: "Quiz de français — PLUME" },
      {
        name: "description",
        content:
          "Entraîne-toi avec des quiz de français créés par l'IA : orthographe, grammaire, conjugaison, accords et ponctuation, avec la règle expliquée à chaque réponse.",
      },
      { property: "og:title", content: "Quiz de français — PLUME" },
      {
        property: "og:description",
        content: "Des quiz courts créés par l'IA, avec la règle expliquée après chaque réponse.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ApprendrePage,
});

const SERVICE_DOWN =
  "Le service n'a pas répondu. Aucun quiz n'a été généré : vérifie ta connexion puis réessaie.";

const CHIP =
  "inline-block rounded-full border border-input bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-secondary peer-checked:text-secondary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40";

function appreciation(score: number, total: number) {
  if (score === total) return "Sans faute, bravo !";
  if (score >= total * 0.6) return "Beau travail, tu progresses.";
  return "Continue, chaque quiz te fait avancer.";
}

function ApprendrePage() {
  const [input, setInput] = useState<QuizInput>({ theme: "orthographe", level: "facile" });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const { data: user } = useSessionUser();
  const queryClient = useQueryClient();
  const generate = useServerFn(generateQuizFn);

  const save = useMutation({
    mutationFn: async (result: QuizInput & { score: number; total: number }) => {
      const { error } = await supabase.from("quiz_results").insert(result);
      if (error) throw new Error(error.code);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quiz-results"] }),
  });

  const quiz = useMutation({
    mutationFn: async (value: QuizInput) => {
      const result = await generate({ data: value });
      if (!result.ok) throw new Error(result.message);
      return { ...value, questions: result.quiz.questions };
    },
    onMutate: () => {
      setIndex(0);
      setPicked(null);
      setScore(0);
      setFinished(false);
      save.reset();
    },
  });

  const start = () => {
    if (!quiz.isPending) quiz.mutate(input);
  };

  const question = quiz.data?.questions[index];
  const total = quiz.data?.questions.length ?? QUIZ_LENGTH;
  const playing = quiz.isSuccess && !finished && question !== undefined;

  const pick = (choice: number) => {
    if (picked !== null || !question) return;
    setPicked(choice);
    if (choice === question.answer_index) setScore((value) => value + 1);
  };

  const next = () => {
    if (!quiz.data) return;
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    setFinished(true);
    if (user) save.mutate({ theme: quiz.data.theme, level: quiz.data.level, score, total });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro title="Apprendre">
        Choisis un thème et un niveau : PLUME crée un quiz de {QUIZ_LENGTH} questions rien que pour
        toi, et t'explique la règle après chaque réponse.
      </PageIntro>

      {!playing && !quiz.isPending && !(quiz.isSuccess && finished) && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
          className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
        >
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-foreground">Thème</legend>
            <div className="flex flex-wrap gap-2">
              {ERROR_TYPES.map((value) => (
                <label key={value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={input.theme === value}
                    onChange={() => setInput({ ...input, theme: value })}
                    className="peer sr-only"
                  />
                  <span className={CHIP}>{ERROR_TYPE_LABELS[value]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold text-foreground">Niveau</legend>
            <div className="flex flex-wrap gap-2">
              {QUIZ_LEVELS.map((value) => (
                <label key={value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="level"
                    value={value}
                    checked={input.level === value}
                    onChange={() => setInput({ ...input, level: value })}
                    className="peer sr-only"
                  />
                  <span className={CHIP}>{QUIZ_LEVEL_LABELS[value]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Button
            type="submit"
            className="bg-gradient-primary mt-6 h-12 w-full rounded-full px-6 text-base shadow-soft hover:opacity-90 sm:w-auto"
          >
            <GraduationCap aria-hidden="true" />
            Lancer le quiz
          </Button>
          {user === null && (
            <p className="mt-4 text-xs text-muted-foreground">
              Aucun compte n'est nécessaire pour jouer.{" "}
              <Link to="/auth" className="font-medium text-primary underline underline-offset-2">
                Crée un compte
              </Link>{" "}
              pour garder tes scores.
            </p>
          )}
        </form>
      )}

      <div className="mt-6" aria-live="polite">
        {quiz.isPending && <LoadingCard label="PLUME prépare tes questions…" />}
        {quiz.isError && (
          <ErrorCard
            message={
              quiz.error.message && !quiz.error.message.includes("fetch")
                ? quiz.error.message
                : SERVICE_DOWN
            }
            onRetry={start}
          />
        )}

        {playing && (
          <section
            aria-labelledby="titre-question"
            className="animate-rise rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
          >
            <p className="text-sm font-medium text-muted-foreground">
              {ERROR_TYPE_LABELS[quiz.data.theme]} · {QUIZ_LEVEL_LABELS[quiz.data.level]} · Question{" "}
              {index + 1} sur {total}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="bg-gradient-primary h-full rounded-full transition-[width]"
                style={{ width: `${((index + (picked === null ? 0 : 1)) / total) * 100}%` }}
              />
            </div>
            <h2 id="titre-question" className="mt-5 text-xl font-semibold text-foreground">
              {question.question}
            </h2>
            <ul className="mt-5 grid gap-3">
              {question.choices.map((choice, choiceIndex) => {
                const isAnswer = choiceIndex === question.answer_index;
                const isPicked = choiceIndex === picked;
                const state =
                  picked === null
                    ? "border-input bg-background hover:border-primary hover:bg-secondary/60"
                    : isAnswer
                      ? "border-primary bg-secondary text-secondary-foreground"
                      : isPicked
                        ? "border-rose-foreground/40 bg-rose text-rose-foreground"
                        : "border-input bg-background opacity-60";
                return (
                  <li key={choice}>
                    <button
                      type="button"
                      onClick={() => pick(choiceIndex)}
                      disabled={picked !== null}
                      className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-base font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden ${state}`}
                    >
                      <span className="min-w-0">{choice}</span>
                      {picked !== null && isAnswer && (
                        <Check className="size-5 shrink-0" aria-label="Bonne réponse" />
                      )}
                      {picked !== null && isPicked && !isAnswer && (
                        <X className="size-5 shrink-0" aria-label="Ta réponse, incorrecte" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {picked !== null && (
              <div className="animate-rise mt-5">
                <div className="rounded-2xl bg-lavender/50 p-4" data-testid="explication">
                  <p className="font-semibold text-foreground">
                    {picked === question.answer_index ? "Bonne réponse !" : "Pas tout à fait."}
                  </p>
                  <p className="mt-1 text-sm text-foreground/85">{question.explanation}</p>
                  <p className="mt-3 flex items-start gap-2 text-sm text-foreground/85">
                    <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      <span className="font-semibold">La règle : </span>
                      {question.rule}
                    </span>
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={next}
                  className="bg-gradient-primary mt-5 h-12 w-full rounded-full px-6 text-base shadow-soft hover:opacity-90 sm:w-auto"
                >
                  {index + 1 < total ? "Question suivante" : "Voir mon score"}
                </Button>
              </div>
            )}
          </section>
        )}

        {quiz.isSuccess && finished && (
          <section
            aria-labelledby="titre-score"
            className="animate-rise bg-gradient-soft rounded-[2rem] p-6 text-center shadow-soft sm:p-10"
          >
            <h2 id="titre-score" className="text-2xl font-semibold text-foreground">
              Quiz terminé
            </h2>
            <p className="font-display mt-3 text-5xl font-semibold text-foreground" data-testid="score">
              {score} / {total}
            </p>
            <p className="mt-2 text-base text-foreground/80">{appreciation(score, total)}</p>

            <p className="mx-auto mt-5 max-w-sm rounded-2xl bg-background/70 px-4 py-3 text-sm text-foreground/85">
              {user ? (
                save.isError ? (
                  <>
                    Ton score n'a pas pu être enregistré.{" "}
                    <button
                      type="button"
                      className="font-medium text-primary underline underline-offset-2"
                      onClick={() =>
                        save.mutate({ theme: quiz.data.theme, level: quiz.data.level, score, total })
                      }
                    >
                      Réessayer
                    </button>
                  </>
                ) : save.isSuccess ? (
                  <>
                    Score enregistré dans ton{" "}
                    <Link to="/profil" className="font-medium text-primary underline underline-offset-2">
                      profil
                    </Link>
                    .
                  </>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Enregistrement de ton score…
                  </span>
                )
              ) : (
                <>
                  Ce score n'est pas enregistré.{" "}
                  <Link to="/auth" className="font-medium text-primary underline underline-offset-2">
                    Crée un compte
                  </Link>{" "}
                  pour garder les prochains.
                </>
              )}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                onClick={() => quiz.mutate({ theme: quiz.data.theme, level: quiz.data.level })}
                className="bg-gradient-primary h-12 rounded-full px-6 text-base hover:opacity-90"
              >
                <RotateCcw aria-hidden="true" />
                Rejouer ce thème
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => quiz.reset()}
                className="h-12 rounded-full bg-background px-6 text-base"
              >
                Choisir un autre quiz
              </Button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Eraser,
  Lightbulb,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorCard, LoadingCard, PageIntro, PrivacyNote, TextArea } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import { highlightErrors } from "@/lib/plume-highlight";
import { correctTextFn } from "@/lib/plume.functions";
import {
  ERROR_TYPE_LABELS,
  MAX_TEXT_LENGTH,
  type Correction,
  type CorrectionError,
} from "@/lib/plume.schemas";

export const Route = createFileRoute("/correction")({
  head: () => ({
    meta: [
      { title: "Corriger un texte — PLUME" },
      {
        name: "description",
        content:
          "Colle ton texte : PLUME corrige l'orthographe, la grammaire, la conjugaison, les accords et la ponctuation, et explique chaque erreur.",
      },
      { property: "og:title", content: "Corriger un texte — PLUME" },
      {
        property: "og:description",
        content:
          "Une correction du français claire, avec la règle et un exemple pour chaque erreur.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CorrectionPage,
});

const EXAMPLE =
  "Hier, je suis aller au marché avec ma sœur. Nous avons acheter des pomme et des fraises très bonne. Les vendeur était sympathique mais il faisait trop chaud";

const SERVICE_DOWN =
  "Le service n'a pas répondu. Aucun résultat n'a été généré : vérifie ta connexion puis réessaie.";

function CorrectionPage() {
  const [text, setText] = useState("");
  const correct = useServerFn(correctTextFn);
  const { data: user } = useSessionUser();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (value: string) => {
      const result = await correct({ data: { text: value } });
      if (!result.ok) throw new Error(result.message);
      return { source: value.trim(), correction: result.correction };
    },
    onSuccess: ({ correction }) => {
      // Signed-in users get one more correction on their profile: a counter only, never the text.
      if (user) {
        void supabase.rpc("record_correction").then(({ error }) => {
          if (error) console.error("[plume] correction count failed", error.code);
          else void queryClient.invalidateQueries({ queryKey: ["profile"] });
        });
      }
      const count = correction.errors.length;
      toast.success(
        count === 0
          ? "Aucune erreur détectée."
          : `Correction terminée : ${count} erreur${count > 1 ? "s" : ""} corrigée${count > 1 ? "s" : ""}.`,
      );
    },
  });

  const trimmed = text.trim();
  const canSubmit = trimmed.length > 0 && text.length <= MAX_TEXT_LENGTH && !mutation.isPending;
  const submit = () => {
    if (canSubmit) mutation.mutate(text);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro title="Correction">
        Écris ou colle ton texte. PLUME le corrige sans changer ton style et t'explique chaque
        erreur.
      </PageIntro>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
      >
        <label htmlFor="texte" className="mb-2 block text-sm font-semibold text-foreground">
          Ton texte
        </label>
        <TextArea
          id="texte"
          value={text}
          onChange={setText}
          placeholder="Écris ou colle ton texte ici…"
          disabled={mutation.isPending}
        />
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="submit"
            disabled={!canSubmit}
            className="bg-gradient-primary h-12 rounded-full px-6 text-base shadow-soft hover:opacity-90"
          >
            {mutation.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles aria-hidden="true" />
            )}
            {mutation.isPending ? "Correction en cours…" : "Corriger mon texte"}
          </Button>
          <div className="flex flex-1 items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-full px-3"
              disabled={mutation.isPending}
              onClick={() => setText(EXAMPLE)}
            >
              Essayer avec un exemple
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-full px-3"
              disabled={mutation.isPending || text.length === 0}
              onClick={() => {
                setText("");
                mutation.reset();
              }}
            >
              <Eraser aria-hidden="true" />
              Effacer
            </Button>
          </div>
        </div>
        <PrivacyNote />
      </form>

      <div className="mt-6 space-y-6" aria-live="polite">
        {mutation.isPending && <LoadingCard label="PLUME relit ton texte…" />}
        {mutation.isError && (
          <ErrorCard
            message={
              mutation.error.message && !mutation.error.message.includes("fetch")
                ? mutation.error.message
                : SERVICE_DOWN
            }
            onRetry={submit}
          />
        )}
        {mutation.isSuccess && (
          <Results source={mutation.data.source} correction={mutation.data.correction} />
        )}
      </div>
    </div>
  );
}

function Results({ source, correction }: { source: string; correction: Correction }) {
  const [copied, setCopied] = useState(false);
  const count = correction.errors.length;
  const segments = highlightErrors(
    source,
    correction.errors.map((e) => e.original),
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(correction.corrected_text);
      setCopied(true);
      toast.success("Texte corrigé copié.");
    } catch {
      toast.error("Impossible de copier automatiquement. Sélectionne le texte pour le copier.");
    }
  };

  return (
    <>
      <section
        aria-labelledby="titre-corrige"
        className="animate-rise rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 id="titre-corrige" className="text-xl font-semibold">
            Texte corrigé
          </h2>
          <Button type="button" variant="secondary" className="rounded-full" onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copié" : "Copier"}
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {count === 0
            ? "Bravo, aucune erreur détectée dans ton texte !"
            : `${count} erreur${count > 1 ? "s" : ""} détectée${count > 1 ? "s" : ""} et corrigée${count > 1 ? "s" : ""}.`}
        </p>
        <p
          data-testid="texte-corrige"
          className="mt-4 rounded-2xl bg-lavender/50 p-4 text-base leading-relaxed whitespace-pre-wrap text-foreground"
        >
          {correction.corrected_text}
        </p>
      </section>

      {count > 0 && (
        <>
          <section
            aria-labelledby="titre-original"
            className="animate-rise rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
          >
            <h2 id="titre-original" className="text-xl font-semibold">
              Tes erreurs dans le texte
            </h2>
            <p className="mt-4 text-base leading-loose whitespace-pre-wrap text-foreground">
              {segments.map((segment, i) =>
                segment.errorIndex === null ? (
                  <span key={i}>{segment.text}</span>
                ) : (
                  <a
                    key={i}
                    href={`#erreur-${segment.errorIndex + 1}`}
                    className="rounded-md bg-rose px-1 py-0.5 text-rose-foreground underline decoration-rose-foreground/50 decoration-wavy underline-offset-4"
                  >
                    {segment.text}
                  </a>
                ),
              )}
            </p>
          </section>

          <section aria-labelledby="titre-erreurs">
            <h2 id="titre-erreurs" className="mb-4 text-xl font-semibold">
              Comprendre tes erreurs
            </h2>
            <ol className="space-y-4">
              {correction.errors.map((error, i) => (
                <ErrorItem key={i} index={i + 1} error={error} />
              ))}
            </ol>
          </section>
        </>
      )}
    </>
  );
}

function ErrorItem({ index, error }: { index: number; error: CorrectionError }) {
  return (
    <li
      id={`erreur-${index}`}
      className="animate-rise scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
    >
      <div className="flex items-center gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
          {index}
        </span>
        <span className="rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-lavender-foreground">
          {ERROR_TYPE_LABELS[error.type]}
        </span>
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-2 text-base">
        <span className="rounded-lg bg-rose px-2 py-1 text-rose-foreground line-through decoration-rose-foreground/60">
          {error.original}
        </span>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-label="devient" />
        <span className="rounded-lg bg-lavender px-2 py-1 font-semibold text-lavender-foreground">
          {error.correction || "(à supprimer)"}
        </span>
      </p>

      <p className="mt-4 text-base leading-relaxed text-foreground">{error.explanation}</p>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-muted p-3">
          <BookOpen className="mt-0.5 size-4 text-secondary-foreground" aria-hidden="true" />
          <div>
            <dt className="font-semibold text-foreground">La règle</dt>
            <dd className="mt-0.5 text-muted-foreground">{error.rule}</dd>
          </div>
        </div>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-cream p-3">
          <Lightbulb className="mt-0.5 size-4 text-rose-foreground" aria-hidden="true" />
          <div>
            <dt className="font-semibold text-foreground">Un exemple</dt>
            <dd className="mt-0.5 text-muted-foreground italic">{error.example}</dd>
          </div>
        </div>
      </dl>
    </li>
  );
}

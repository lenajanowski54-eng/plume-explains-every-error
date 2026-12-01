import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Loader2, Wand2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorCard, LoadingCard, PageIntro, PrivacyNote, TextArea } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { rephraseTextFn } from "@/lib/plume.functions";
import {
  MAX_TEXT_LENGTH,
  REPHRASE_STYLES,
  REPHRASE_STYLE_LABELS,
  type RephraseStyle,
} from "@/lib/plume.schemas";

export const Route = createFileRoute("/reformulation")({
  head: () => ({
    meta: [
      { title: "Reformuler un texte — PLUME" },
      {
        name: "description",
        content:
          "Reformule ton texte en français dans un style naturel, professionnel, scolaire, plus fluide ou plus simple, sans en changer le sens.",
      },
      { property: "og:title", content: "Reformuler un texte — PLUME" },
      {
        property: "og:description",
        content: "Cinq styles pour dire la même chose, autrement, en gardant le sens de ton texte.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReformulationPage,
});

const SERVICE_DOWN =
  "Le service n'a pas répondu. Aucun résultat n'a été généré : vérifie ta connexion puis réessaie.";

function ReformulationPage() {
  const [text, setText] = useState("");
  const [style, setStyle] = useState<RephraseStyle>("naturel");
  const [copied, setCopied] = useState(false);
  const rephrase = useServerFn(rephraseTextFn);
  const mutation = useMutation({
    mutationFn: async (input: { text: string; style: RephraseStyle }) => {
      const result = await rephrase({ data: input });
      if (!result.ok) throw new Error(result.message);
      return { text: result.text, style: input.style };
    },
    onSuccess: () => {
      setCopied(false);
      toast.success("Reformulation terminée.");
    },
  });

  const canSubmit =
    text.trim().length > 0 && text.length <= MAX_TEXT_LENGTH && !mutation.isPending;
  const submit = () => {
    if (canSubmit) mutation.mutate({ text, style });
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Texte reformulé copié.");
    } catch {
      toast.error("Impossible de copier automatiquement. Sélectionne le texte pour le copier.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro title="Reformulation">
        Choisis un style : PLUME réécrit ton texte en gardant exactement le même sens.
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
          placeholder="Écris ou colle le texte à reformuler…"
          disabled={mutation.isPending}
        />

        <fieldset className="mt-2">
          <legend className="mb-2 text-sm font-semibold text-foreground">Style</legend>
          <div className="flex flex-wrap gap-2">
            {REPHRASE_STYLES.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="style"
                  value={value}
                  checked={style === value}
                  onChange={() => setStyle(value)}
                  disabled={mutation.isPending}
                  className="peer sr-only"
                />
                <span className="inline-block rounded-full border border-input bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-secondary peer-checked:text-secondary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40">
                  {REPHRASE_STYLE_LABELS[value]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="bg-gradient-primary mt-5 h-12 w-full rounded-full px-6 text-base shadow-soft hover:opacity-90 sm:w-auto"
        >
          {mutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Wand2 aria-hidden="true" />
          )}
          {mutation.isPending ? "Reformulation en cours…" : "Reformuler mon texte"}
        </Button>
        <PrivacyNote />
      </form>

      <div className="mt-6" aria-live="polite">
        {mutation.isPending && <LoadingCard label="PLUME cherche les bons mots…" />}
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
          <section
            aria-labelledby="titre-reformule"
            className="animate-rise rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 id="titre-reformule" className="text-xl font-semibold">
                Version « {REPHRASE_STYLE_LABELS[mutation.data.style]} »
              </h2>
              <Button
                type="button"
                variant="secondary"
                className="rounded-full"
                onClick={() => copy(mutation.data.text)}
              >
                {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied ? "Copié" : "Copier"}
              </Button>
            </div>
            <p
              data-testid="texte-reformule"
              className="mt-4 rounded-2xl bg-lavender/50 p-4 text-base leading-relaxed whitespace-pre-wrap text-foreground"
            >
              {mutation.data.text}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

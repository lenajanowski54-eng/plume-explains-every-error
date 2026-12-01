import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { MAX_TEXT_LENGTH } from "@/lib/plume.schemas";

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="animate-rise mb-6 sm:mb-8">
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-base text-muted-foreground">{children}</p>
    </div>
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled: boolean;
}) {
  const tooLong = value.length > MAX_TEXT_LENGTH;
  return (
    <div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={8}
        lang="fr"
        spellCheck={false}
        aria-describedby={`${id}-count`}
        className="block min-h-48 w-full resize-y rounded-2xl border border-input bg-background px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/80 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden disabled:opacity-70"
      />
      <p
        id={`${id}-count`}
        className={`mt-2 text-right text-xs ${tooLong ? "font-medium text-destructive" : "text-muted-foreground"}`}
      >
        {value.length} / {MAX_TEXT_LENGTH} caractères
        {tooLong ? " — texte trop long" : ""}
      </p>
    </div>
  );
}

export function LoadingCard({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-rise rounded-3xl border border-border bg-card p-6 shadow-soft"
    >
      <div className="flex items-center gap-3 text-secondary-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        <p className="font-medium">{label}</p>
      </div>
      <div className="mt-5 space-y-3">
        <div className="h-3 w-11/12 animate-pulse rounded-full bg-secondary" />
        <div className="h-3 w-9/12 animate-pulse rounded-full bg-secondary" />
        <div className="h-3 w-10/12 animate-pulse rounded-full bg-rose" />
      </div>
    </div>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="animate-rise rounded-3xl border border-rose-foreground/20 bg-rose p-5 text-rose-foreground"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">Oups, ça n'a pas fonctionné</p>
          <p className="mt-1 text-sm">{message}</p>
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="mt-4 rounded-full border-rose-foreground/30 bg-background text-rose-foreground hover:bg-background/80 hover:text-rose-foreground"
          >
            Réessayer
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PrivacyNote() {
  return (
    <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
      <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      Ton texte est envoyé uniquement pour être traité : PLUME ne le conserve pas et aucun compte
      n'est nécessaire.
    </p>
  );
}

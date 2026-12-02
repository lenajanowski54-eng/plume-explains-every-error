import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { GraduationCap, Loader2, LogOut, Star, User } from "lucide-react";
import { useState } from "react";

import { ErrorCard, PageIntro } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import {
  ERROR_TYPE_LABELS,
  LEVELS,
  MAX_NAME_LENGTH,
  QUIZ_LEVEL_LABELS,
  displayNameSchema,
  progressOf,
} from "@/lib/plume.schemas";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Profil — PLUME" },
      {
        name: "description",
        content: "Ton espace PLUME : ton niveau, tes corrections et tes scores de quiz. La correction reste accessible sans compte.",
      },
      { property: "og:title", content: "Profil — PLUME" },
      {
        property: "og:description",
        content: "Ton espace PLUME : ton compte et tes scores de quiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilPage,
});

const label = (labels: Record<string, string>, key: string) => labels[key] ?? key;

function ProfilPage() {
  const { data: user } = useSessionUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, corrections_count")
        .maybeSingle();
      if (error) throw new Error(error.code);
      return data ?? { display_name: "", corrections_count: 0 };
    },
  });

  const results = useQuery({
    queryKey: ["quiz-results", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_results")
        .select("id, theme, level, score, total, created_at")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw new Error(error.code);
      return data;
    },
  });

  const signOut = async () => {
    setLeaving(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  if (user === undefined) {
    return (
      <div className="grid place-items-center px-4 py-24 text-muted-foreground" role="status">
        <Loader2 className="size-6 animate-spin" aria-label="Chargement de ton profil" />
      </div>
    );
  }

  if (user === null) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="animate-rise bg-gradient-soft rounded-[2rem] p-6 text-center shadow-soft sm:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-background text-primary shadow-soft">
            <User className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">Profil</h1>
          <p className="mx-auto mt-3 max-w-md text-base text-foreground/80">
            Crée ton compte avec ton prénom, ton adresse email et un mot de passe pour garder tes scores, compter tes corrections et monter de niveau.
            La correction et les quiz restent accessibles sans compte.
          </p>
          <Button asChild className="bg-gradient-primary mt-8 h-12 rounded-full px-6 text-base hover:opacity-90">
            <Link to="/auth">Créer un compte ou me connecter</Link>
          </Button>
        </div>
      </div>
    );
  }

  const rows = results.data ?? [];
  const answered = rows.reduce((sum, row) => sum + row.total, 0);
  const correct = rows.reduce((sum, row) => sum + row.score, 0);
  const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
  const loaded = profile.isSuccess && results.isSuccess;
  const corrections = profile.data?.corrections_count ?? 0;
  const progress = progressOf({ goodAnswers: correct, corrections });
  const name = profile.data?.display_name ?? "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro title={name ? `Bonjour ${name}` : "Profil"}>
        Ton niveau, tes corrections et tes scores de quiz.
      </PageIntro>

      <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Connecté avec</p>
          <p className="truncate font-semibold text-foreground" data-testid="email-compte">
            {user.email}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={signOut} disabled={leaving} className="rounded-full">
          {leaving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <LogOut aria-hidden="true" />}
          Me déconnecter
        </Button>
        {profile.isSuccess && <NameForm key={name} userId={user.id} name={name} />}
      </section>

      {(profile.isPending || results.isPending) && (
        <p role="status" className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Chargement de ton profil…
        </p>
      )}
      {(profile.isError || results.isError) && (
        <div className="mt-6">
          <ErrorCard
            message="Ton profil n'a pas pu être chargé. Vérifie ta connexion puis réessaie."
            onRetry={() => {
              void profile.refetch();
              void results.refetch();
            }}
          />
        </div>
      )}

      {loaded && (
        <>
          <section
            aria-labelledby="titre-niveau"
            className="bg-gradient-soft mt-6 rounded-3xl p-5 shadow-soft sm:p-6"
          >
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-3xl bg-background text-primary shadow-soft">
                <Star className="size-7" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="titre-niveau" className="text-xl font-semibold" data-testid="niveau">
                  Niveau {progress.level} · {progress.name}
                </h2>
                <p className="text-sm text-foreground/80" data-testid="points">
                  {progress.points} point{progress.points > 1 ? "s" : ""}
                  {progress.toNext !== null &&
                    ` · encore ${progress.toNext} pour devenir ${progress.nextName}`}
                </p>
              </div>
            </div>
            <div
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-background/80"
              role="progressbar"
              aria-label="Progression vers le niveau suivant"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress.ratio * 100)}
            >
              <div
                className="bg-gradient-primary h-full rounded-full transition-[width]"
                style={{ width: `${Math.round(progress.ratio * 100)}%` }}
              />
            </div>
            <ol className="mt-4 flex flex-wrap gap-2 text-xs">
              {LEVELS.map((level, i) => (
                <li
                  key={level.name}
                  className={`rounded-full px-3 py-1 font-medium ${i + 1 <= progress.level ? "bg-background text-foreground" : "bg-background/40 text-foreground/60"}`}
                >
                  {i + 1}. {level.name}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-foreground/70">
              Tu gagnes 10 points par bonne réponse à un quiz et 5 points par correction.
            </p>
          </section>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-lavender/50 p-4">
              <dt className="text-sm text-foreground/75">Corrections</dt>
              <dd className="font-display mt-1 text-3xl font-semibold" data-testid="nb-corrections">
                {corrections}
              </dd>
            </div>
            <div className="rounded-3xl bg-rose/60 p-4">
              <dt className="text-sm text-foreground/75">Quiz terminés</dt>
              <dd className="font-display mt-1 text-3xl font-semibold" data-testid="nb-quiz">
                {rows.length}
              </dd>
            </div>
            <div className="col-span-2 rounded-3xl bg-lavender/50 p-4 sm:col-span-1">
              <dt className="text-sm text-foreground/75">Bonnes réponses</dt>
              <dd className="font-display mt-1 text-3xl font-semibold">
                {answered > 0 ? `${Math.round((correct / answered) * 100)} %` : "—"}
              </dd>
            </div>
          </dl>

          <section aria-labelledby="titre-scores" className="mt-6">
            <h2 id="titre-scores" className="text-xl font-semibold">
              Mes quiz
            </h2>
            {rows.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-border bg-card p-6 text-center">
                <p className="text-foreground/80">Tu n'as pas encore terminé de quiz.</p>
                <Button asChild className="bg-gradient-primary mt-4 h-12 rounded-full px-6 text-base hover:opacity-90">
                  <Link to="/apprendre">
                    <GraduationCap aria-hidden="true" />
                    Faire mon premier quiz
                  </Link>
                </Button>
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {rows.slice(0, 20).map((row) => (
                  <li
                    key={row.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {label(ERROR_TYPE_LABELS, row.theme)} · {label(QUIZ_LEVEL_LABELS, row.level)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {dateFormat.format(new Date(row.created_at))}
                      </p>
                    </div>
                    <p className="shrink-0 rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
                      {row.score} / {row.total}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function NameForm({ userId, name }: { userId: string; name: string }) {
  const [value, setValue] = useState(name);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async () => {
      const parsed = displayNameSchema.safeParse(value);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "");
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: parsed.data })
        .eq("id", userId);
      if (error) throw new Error("Ton prénom n'a pas pu être enregistré. Réessaie dans un instant.");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  return (
    <form
      noValidate
      className="col-span-2 border-t border-border pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!save.isPending) save.mutate();
      }}
    >
      <Label htmlFor="prenom-profil">Prénom</Label>
      <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          id="prenom-profil"
          autoComplete="given-name"
          maxLength={MAX_NAME_LENGTH}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 rounded-2xl bg-background px-4 text-base md:text-base"
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={save.isPending || value.trim() === name}
          className="h-11 rounded-full px-5"
        >
          {save.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          Enregistrer
        </Button>
      </div>
      {save.isError && (
        <p role="alert" className="mt-2 text-sm text-rose-foreground">
          {save.error.message}
        </p>
      )}
    </form>
  );
}

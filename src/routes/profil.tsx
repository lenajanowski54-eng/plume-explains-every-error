import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { GraduationCap, Loader2, LogOut, User } from "lucide-react";
import { useState } from "react";

import { ErrorCard, PageIntro } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import { ERROR_TYPE_LABELS, QUIZ_LEVEL_LABELS } from "@/lib/plume.schemas";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Profil — PLUME" },
      {
        name: "description",
        content: "Ton espace PLUME : ton compte et tes scores de quiz. La correction reste accessible sans compte.",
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

  const results = useQuery({
    queryKey: ["quiz-results", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_results")
        .select("id, theme, level, score, total, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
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
            Crée ton compte avec ton adresse email pour garder tes scores de quiz et suivre tes progrès.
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageIntro title="Profil">Ton compte et tes scores de quiz.</PageIntro>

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
      </section>

      <section aria-labelledby="titre-scores" className="mt-6">
        <h2 id="titre-scores" className="text-xl font-semibold">
          Mes quiz
        </h2>

        {results.isPending && (
          <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Chargement de tes scores…
          </p>
        )}
        {results.isError && (
          <div className="mt-4">
            <ErrorCard
              message="Tes scores n'ont pas pu être chargés. Vérifie ta connexion puis réessaie."
              onRetry={() => void results.refetch()}
            />
          </div>
        )}
        {results.isSuccess && rows.length === 0 && (
          <div className="mt-4 rounded-3xl border border-dashed border-border bg-card p-6 text-center">
            <p className="text-foreground/80">Tu n'as pas encore terminé de quiz.</p>
            <Button asChild className="bg-gradient-primary mt-4 h-12 rounded-full px-6 text-base hover:opacity-90">
              <Link to="/apprendre">
                <GraduationCap aria-hidden="true" />
                Faire mon premier quiz
              </Link>
            </Button>
          </div>
        )}
        {results.isSuccess && rows.length > 0 && (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-3xl bg-lavender/50 p-4">
                <dt className="text-sm text-foreground/75">Quiz terminés</dt>
                <dd className="font-display mt-1 text-3xl font-semibold">{rows.length}</dd>
              </div>
              <div className="rounded-3xl bg-rose/60 p-4">
                <dt className="text-sm text-foreground/75">Bonnes réponses</dt>
                <dd className="font-display mt-1 text-3xl font-semibold">
                  {Math.round((correct / answered) * 100)} %
                </dd>
              </div>
            </dl>
            <ul className="mt-4 space-y-2">
              {rows.map((row) => (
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
          </>
        )}
      </section>
    </div>
  );
}

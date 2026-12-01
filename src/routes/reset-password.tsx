import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { PageIntro } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage } from "@/lib/auth-messages";
import { MIN_PASSWORD_LENGTH, credentialsSchema } from "@/lib/plume.schemas";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — PLUME" },
      { name: "description", content: "Choisis un nouveau mot de passe pour ton compte PLUME." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Nouveau mot de passe — PLUME" },
      { property: "og:description", content: "Choisis un nouveau mot de passe pour ton compte PLUME." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  // The emailed link signs the visitor in for recovery; without it there is no session.
  const { data: user } = useSessionUser();

  const update = useMutation({
    mutationFn: async () => {
      const parsed = credentialsSchema.shape.password.safeParse(password);
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "");
      const { error } = await supabase.auth.updateUser({ password: parsed.data });
      if (error) throw new Error(authErrorMessage(error));
    },
  });

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <PageIntro title="Nouveau mot de passe">
        Choisis le mot de passe que tu utiliseras désormais pour te connecter.
      </PageIntro>

      {update.isSuccess ? (
        <div role="status" className="animate-rise bg-gradient-soft rounded-[2rem] p-6 text-center shadow-soft">
          <p className="text-lg font-semibold">Ton mot de passe est modifié.</p>
          <Button asChild className="bg-gradient-primary mt-5 h-12 rounded-full px-6 text-base hover:opacity-90">
            <Link to="/profil">Aller à mon profil</Link>
          </Button>
        </div>
      ) : user === null ? (
        <div role="alert" className="rounded-3xl bg-rose p-5 text-rose-foreground">
          <p className="font-semibold">Ce lien n'est plus valable</p>
          <p className="mt-1 text-sm">
            Ouvre le lien reçu par email, ou demande-en un nouveau depuis « Mot de passe oublié ».
          </p>
          <Button asChild variant="outline" className="mt-4 rounded-full bg-background text-rose-foreground">
            <Link to="/auth">Retour à la connexion</Link>
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!update.isPending) update.mutate();
          }}
          className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
        >
          <Label htmlFor="new-password">Nouveau mot de passe</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="new-password-hint"
            className="mt-1.5 h-12 rounded-2xl bg-background px-4 text-base md:text-base"
          />
          <p id="new-password-hint" className="mt-1.5 text-xs text-muted-foreground">
            Au moins {MIN_PASSWORD_LENGTH} caractères.
          </p>
          {update.isError && (
            <p role="alert" className="mt-4 rounded-2xl bg-rose px-4 py-3 text-sm text-rose-foreground">
              {update.error.message || "Ça n'a pas fonctionné. Réessaie dans un instant."}
            </p>
          )}
          <Button
            type="submit"
            disabled={update.isPending || user === undefined}
            className="bg-gradient-primary mt-5 h-12 w-full rounded-full px-6 text-base shadow-soft hover:opacity-90"
          >
            {update.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Enregistrer le mot de passe
          </Button>
        </form>
      )}
    </div>
  );
}

import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, MailCheck } from "lucide-react";
import { useState } from "react";

import { PageIntro } from "@/components/plume-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionUser } from "@/hooks/use-session-user";
import { supabase } from "@/integrations/supabase/client";
import { authErrorMessage } from "@/lib/auth-messages";
import { MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH, credentialsSchema, signupSchema } from "@/lib/plume.schemas";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Connexion — PLUME" },
      {
        name: "description",
        content: "Crée ton compte PLUME ou connecte-toi avec ton adresse email pour garder tes scores de quiz.",
      },
      { property: "og:title", content: "Connexion — PLUME" },
      {
        property: "og:description",
        content: "Crée ton compte PLUME ou connecte-toi pour garder tes scores de quiz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "connexion" | "inscription" | "oubli";

const FIELD = "mt-1.5 h-12 rounded-2xl bg-background px-4 text-base md:text-base";

function AuthPage() {
  const [mode, setMode] = useState<Mode>("connexion");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const { data: user } = useSessionUser();
  const navigate = useNavigate();

  const submit = useMutation({
    mutationFn: async (): Promise<"signed-in" | "confirm" | "reset-sent"> => {
      if (mode === "oubli") {
        const parsed = credentialsSchema.shape.email.safeParse(email);
        if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "");
        const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw new Error(authErrorMessage(error));
        return "reset-sent";
      }
      if (mode === "connexion") {
        const parsed = credentialsSchema.safeParse({ email, password });
        if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "");
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) throw new Error(authErrorMessage(error));
        return "signed-in";
      }
      const parsed = signupSchema.safeParse({ email, password, displayName });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "");
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: window.location.origin,
          // Copied into the profile when the account is created.
          data: { display_name: parsed.data.displayName },
        },
      });
      if (error) throw new Error(authErrorMessage(error));
      // An address that already has an account comes back with no identity attached.
      if (data.user && data.user.identities?.length === 0) {
        throw new Error("Un compte existe déjà avec cette adresse. Connecte-toi plutôt.");
      }
      return data.session ? "signed-in" : "confirm";
    },
    onMutate: () => setFormError(null),
    onError: (error) => setFormError(error.message || "Ça n'a pas fonctionné. Réessaie dans un instant."),
    onSuccess: (outcome) => {
      if (outcome === "signed-in") void navigate({ to: "/profil" });
    },
  });

  const switchMode = (value: Mode) => {
    setMode(value);
    setFormError(null);
    submit.reset();
  };

  if (user) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
        <div className="animate-rise rounded-3xl border border-border bg-card p-6 text-center shadow-soft">
          <h1 className="text-2xl font-semibold">Tu es connecté</h1>
          <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
          <Button asChild className="bg-gradient-primary mt-6 h-12 rounded-full px-6 text-base hover:opacity-90">
            <Link to="/profil">Voir mon profil</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (submit.data === "confirm" || submit.data === "reset-sent") {
    return (
      <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
        <div role="status" className="animate-rise bg-gradient-soft rounded-[2rem] p-6 text-center shadow-soft sm:p-8">
          <span className="mx-auto grid size-14 place-items-center rounded-3xl bg-background text-primary shadow-soft">
            <MailCheck className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold">Vérifie ta boîte mail</h1>
          <p className="mt-2 text-sm text-foreground/80">
            {submit.data === "confirm"
              ? `Nous avons envoyé un lien de confirmation à ${email.trim()}. Clique dessus pour activer ton compte, puis connecte-toi.`
              : `Si un compte existe pour ${email.trim()}, tu vas recevoir un lien pour choisir un nouveau mot de passe.`}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => switchMode("connexion")}
            className="mt-6 h-12 rounded-full bg-background px-6 text-base"
          >
            Retour à la connexion
          </Button>
        </div>
      </div>
    );
  }

  const title =
    mode === "connexion" ? "Connexion" : mode === "inscription" ? "Créer un compte" : "Mot de passe oublié";

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <PageIntro title={title}>
        {mode === "oubli"
          ? "Indique ton adresse email : tu recevras un lien pour choisir un nouveau mot de passe."
          : "Un compte te permet de garder tes scores et de suivre ton niveau. La correction reste accessible sans compte."}
      </PageIntro>

      {mode !== "oubli" && (
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-secondary p-1" role="group" aria-label="Type de formulaire">
          {(["connexion", "inscription"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => switchMode(value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${mode === value ? "bg-background text-foreground shadow-soft" : "text-secondary-foreground"}`}
            >
              {value === "connexion" ? "J'ai un compte" : "Nouveau compte"}
            </button>
          ))}
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!submit.isPending) submit.mutate();
        }}
        className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
      >
        {mode === "inscription" && (
          <div className="mb-4">
            <Label htmlFor="prenom">Prénom</Label>
            <Input
              id="prenom"
              type="text"
              autoComplete="given-name"
              maxLength={MAX_NAME_LENGTH}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={FIELD}
            />
          </div>
        )}
        <Label htmlFor="email">Adresse email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="toi@exemple.fr"
          className={FIELD}
        />

        {mode !== "oubli" && (
          <div className="mt-4">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              type="password"
              autoComplete={mode === "connexion" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={mode === "inscription" ? "password-hint" : undefined}
              className={FIELD}
            />
            {mode === "inscription" && (
              <p id="password-hint" className="mt-1.5 text-xs text-muted-foreground">
                Au moins {MIN_PASSWORD_LENGTH} caractères.
              </p>
            )}
          </div>
        )}

        {formError && (
          <p role="alert" className="mt-4 rounded-2xl bg-rose px-4 py-3 text-sm text-rose-foreground">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          disabled={submit.isPending}
          className="bg-gradient-primary mt-5 h-12 w-full rounded-full px-6 text-base shadow-soft hover:opacity-90"
        >
          {submit.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {mode === "connexion" ? "Me connecter" : mode === "inscription" ? "Créer mon compte" : "Recevoir le lien"}
        </Button>

        <p className="mt-4 text-center text-sm">
          <button
            type="button"
            onClick={() => switchMode(mode === "oubli" ? "connexion" : "oubli")}
            className="font-medium text-primary underline underline-offset-2"
          >
            {mode === "oubli" ? "Retour à la connexion" : "Mot de passe oublié ?"}
          </button>
        </p>
      </form>
    </div>
  );
}

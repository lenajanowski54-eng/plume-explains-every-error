import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  GraduationCap,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  SpellCheck,
  Sparkle,
  Wand2,
} from "lucide-react";

import heroImage from "@/assets/plume-hero.webp";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PLUME — Écris mieux, en toute simplicité." },
      {
        name: "description",
        content:
          "PLUME est un assistant de français : il corrige tes fautes, explique chaque erreur avec la règle et un exemple, et reformule tes textes.",
      },
      { property: "og:title", content: "PLUME — Écris mieux, en toute simplicité." },
      {
        property: "og:description",
        content:
          "Corrige ton texte, comprends tes erreurs et progresse en français. Gratuit et sans compte.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: SpellCheck,
    title: "Corriger",
    text: "Orthographe, grammaire, conjugaison, accords et ponctuation, sans toucher à ton style.",
    to: "/correction",
    soon: false,
  },
  {
    icon: Lightbulb,
    title: "Comprendre",
    text: "Pour chaque erreur : une explication simple, la règle de français et un exemple.",
    to: "/correction",
    soon: false,
  },
  {
    icon: Wand2,
    title: "Reformuler",
    text: "Naturel, professionnel, scolaire, plus fluide ou plus simple : le même sens, autrement.",
    to: "/reformulation",
    soon: false,
  },
  {
    icon: GraduationCap,
    title: "Apprendre",
    text: "Quiz et exercices adaptés à tes difficultés pour progresser durablement.",
    to: "/apprendre",
    soon: true,
  },
] as const;

const STEPS = [
  { title: "Écris ou colle ton texte", text: "Un message, un devoir, un e-mail, une lettre…" },
  { title: "Clique sur « Corriger mon texte »", text: "PLUME relit tout en quelques secondes." },
  {
    title: "Lis les explications",
    text: "Tu sais pourquoi c'était faux, et tu ne refais plus la faute.",
  },
] as const;

function Index() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="bg-gradient-soft absolute inset-x-0 top-0 -z-10 h-[32rem] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-10 pb-12 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-10 md:py-20">
          <div className="animate-rise text-center md:text-left">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Ton assistant de français
            </p>
            <h1 className="mt-4 text-4xl leading-tight font-semibold text-balance sm:text-5xl lg:text-6xl">
              Écris mieux, <span className="text-gradient-primary">en toute simplicité.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg md:mx-0">
              PLUME corrige tes textes en français, t'explique chaque erreur et t'aide à progresser.
              Au collège, au lycée, à l'université ou au travail.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Button
                asChild
                className="bg-gradient-primary h-12 rounded-full px-7 text-base shadow-soft hover:opacity-90"
              >
                <Link to="/" hash="fonctionnalites">
                  Commencer
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full px-7 text-base">
                <Link to="/correction">
                  <SpellCheck aria-hidden="true" />
                  Corriger un texte
                </Link>
              </Button>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground md:justify-start">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Gratuit, sans compte, et tes textes ne sont pas conservés.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[16rem] md:max-w-sm">
            <Sparkle
              className="animate-twinkle absolute top-6 left-0 size-5 fill-rose text-rose-foreground/50"
              aria-hidden="true"
            />
            <Sparkle
              className="animate-twinkle absolute right-2 bottom-16 size-4 fill-lavender text-primary/50 [animation-delay:1.2s]"
              aria-hidden="true"
            />
            <img
              src={heroImage}
              alt="Une plume lavande flottant au-dessus d'un livre ouvert, entourée d'étoiles"
              width={800}
              height={1200}
              fetchPriority="high"
              className="animate-float h-auto w-full mix-blend-multiply [mask-image:radial-gradient(ellipse_closest-side,black_62%,transparent_100%)]"
            />
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <h2 className="text-center text-3xl font-semibold sm:text-4xl">Tout ce que fait PLUME</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
          Un seul endroit pour corriger, comprendre et mieux écrire.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text, to, soon }) => (
            <li key={title}>
              <Link
                to={to}
                className="group block h-full rounded-3xl border border-border bg-card p-6 shadow-soft transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground transition-colors group-hover:bg-rose group-hover:text-rose-foreground">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  {soon && (
                    <span className="rounded-full bg-rose px-2.5 py-1 text-xs font-semibold text-rose-foreground">
                      Bientôt
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="bg-gradient-soft rounded-[2rem] p-6 sm:p-10">
          <h2 className="flex items-center gap-2 text-2xl font-semibold sm:text-3xl">
            <BookOpen className="size-6 text-primary" aria-hidden="true" />
            Comment ça marche
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-3xl bg-background/80 p-5">
                <span className="font-display text-3xl font-semibold text-primary">{i + 1}</span>
                <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <Button
            asChild
            className="bg-gradient-primary mt-7 h-12 w-full rounded-full px-7 text-base shadow-soft hover:opacity-90 sm:w-auto"
          >
            <Link to="/correction">Corriger mon premier texte</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

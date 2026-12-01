import { Link } from "@tanstack/react-router";
import { Sparkles, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ComingSoon({
  icon: Icon,
  title,
  intro,
  items,
}: {
  icon: LucideIcon;
  title: string;
  intro: string;
  items: string[];
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <div className="animate-rise bg-gradient-soft rounded-[2rem] p-6 text-center shadow-soft sm:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-background text-primary shadow-soft">
          <Icon className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-secondary-foreground">
          <Sparkles className="size-3.5" aria-hidden="true" />
          Bientôt disponible
        </p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-base text-foreground/80">{intro}</p>
        <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-foreground/80">
          {items.map((item) => (
            <li key={item} className="rounded-2xl bg-background/70 px-4 py-3">
              {item}
            </li>
          ))}
        </ul>
        <Button asChild className="bg-gradient-primary mt-8 h-12 rounded-full px-6 text-base hover:opacity-90">
          <Link to="/correction">Corriger un texte en attendant</Link>
        </Button>
      </div>
    </div>
  );
}

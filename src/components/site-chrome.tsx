import { Link } from "@tanstack/react-router";
import { Feather, GraduationCap, Home, SpellCheck, User, Wand2 } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Accueil", icon: Home },
  { to: "/correction", label: "Correction", icon: SpellCheck },
  { to: "/apprendre", label: "Apprendre", icon: GraduationCap },
  { to: "/reformulation", label: "Reformulation", icon: Wand2 },
  { to: "/profil", label: "Profil", icon: User },
] as const;

export function PlumeLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="bg-gradient-primary shadow-soft grid size-9 shrink-0 place-items-center rounded-xl text-primary-foreground">
        <Feather className="size-5" aria-hidden="true" />
      </span>
      <span className="font-display text-xl font-semibold tracking-[0.18em] text-foreground">
        PLUME
      </span>
    </span>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:px-6">
          <Link to="/" aria-label="PLUME, accueil">
            <PlumeLogo />
          </Link>
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground data-[status=active]:bg-secondary data-[status=active]:text-secondary-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-[calc(6rem_+_env(safe-area-inset-bottom))] md:pb-0">{children}</main>

      <footer className="hidden border-t border-border/60 py-8 text-center text-sm text-muted-foreground md:block">
        PLUME · Écris mieux, en toute simplicité.
      </footer>

      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to} className="min-w-0">
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="group flex flex-col items-center gap-1 px-1 py-2.5 text-[0.65rem] font-medium text-muted-foreground data-[status=active]:text-primary"
              >
                <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-data-[status=active]:bg-secondary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

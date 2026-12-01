import { createFileRoute } from "@tanstack/react-router";
import { User } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Profil — PLUME" },
      {
        name: "description",
        content: "Ton espace personnel PLUME arrive bientôt. La correction reste accessible sans compte.",
      },
      { property: "og:title", content: "Profil — PLUME" },
      {
        property: "og:description",
        content: "Ton espace personnel PLUME arrive bientôt. La correction reste accessible sans compte.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon
      icon={User}
      title="Profil"
      intro="Ton espace personnel arrive bientôt. En attendant, tout fonctionne sans compte."
      items={[
        "Retrouver ta progression",
        "Voir les règles que tu maîtrises déjà",
        "Garder tes réglages préférés",
      ]}
    />
  ),
});

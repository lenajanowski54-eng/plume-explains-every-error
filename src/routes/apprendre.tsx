import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/apprendre")({
  head: () => ({
    meta: [
      { title: "Apprendre — PLUME" },
      {
        name: "description",
        content: "Quiz d'orthographe, exercices de grammaire et de conjugaison : bientôt dans PLUME.",
      },
      { property: "og:title", content: "Apprendre — PLUME" },
      {
        property: "og:description",
        content: "Quiz d'orthographe, exercices de grammaire et de conjugaison : bientôt dans PLUME.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon
      icon={GraduationCap}
      title="Apprendre"
      intro="Des exercices courts pour progresser durablement, adaptés à tes difficultés."
      items={[
        "Quiz d'orthographe et questions à choix multiples",
        "Exercices de grammaire et de conjugaison",
        "Corrections expliquées après chaque réponse",
        "Suivi de ta progression",
      ]}
    />
  ),
});

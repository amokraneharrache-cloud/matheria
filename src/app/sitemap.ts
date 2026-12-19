import type { MetadataRoute } from "next";
import { articles } from "@/data/articles";
import { bac2026CorrectionRoutes } from "@/data/bac2026Corrections";
import { absoluteUrl, legalRoutes, publicSeoRoutes } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-06-14T00:00:00.000Z");
  const routeLastModified = new Map<string, Date>([
    ["/", new Date("2026-12-14T00:00:00.000Z")],
    ["/bac-maths-2027", new Date("2026-12-16T00:00:00.000Z")],
    ["/stage-bac-blanc-maths-terminale", new Date("2026-12-15T00:00:00.000Z")],
    ["/copie-corrigee-professeur-maths", new Date("2026-12-15T00:00:00.000Z")],
    ["/formules-bac-maths-terminale", new Date("2026-11-09T09:12:56.523Z")],
    ["/diagnostic", new Date("2026-08-30T00:00:00.000Z")],
    ["/redaction-bac-maths-terminale", new Date("2026-07-29T00:00:00.000Z")],
    [
      "/preparer-entree-terminale-specialite-maths",
      new Date("2026-07-29T00:00:00.000Z"),
    ],
    ["/demonstrations-bac-maths-terminale", new Date("2026-08-04T00:00:00.000Z")],
    ["/python-bac-maths-terminale", new Date("2026-08-06T00:00:00.000Z")],
    ["/equations-differentielles-terminale", new Date("2026-11-23T14:37:57.000Z")],
    ["/quiz-maths-terminale-specialite", new Date("2026-08-06T00:00:00.000Z")],
    ["/denombrement-terminale-specialite-maths", new Date("2026-08-07T00:00:00.000Z")],
    ["/primitives-terminale-specialite-maths", new Date("2026-08-07T00:00:00.000Z")],
    ["/programme-maths-terminale", new Date("2026-12-17T00:00:00.000Z")],
    ["/coefficient-specialite-maths-bac-2027", new Date("2026-08-10T00:00:00.000Z")],
    ["/calculatrice-bac-maths-2027", new Date("2026-12-17T00:00:00.000Z")],
    ["/grand-oral-maths-2027", new Date("2026-08-13T00:00:00.000Z")],
    ["/sujets-grand-oral-maths", new Date("2026-09-01T00:00:00.000Z")],
    ["/questions-jury-grand-oral-maths", new Date("2026-08-13T00:00:00.000Z")],
    ["/annales-bac-maths-terminale", new Date("2026-12-17T00:00:00.000Z")],
    [
      "/annales/bac-maths-2026/amerique-du-nord-jour-2-corrige",
      new Date("2026-12-17T00:00:00.000Z"),
    ],
    ["/annales-bac-maths-par-chapitre", new Date("2026-12-16T00:00:00.000Z")],
    ["/bac-blanc-maths-terminale-sujet-corrige", new Date("2026-12-19T00:00:00.000Z")],
    ["/exercices-type-bac-maths-terminale", new Date("2026-11-06T00:00:00.000Z")],
    ["/exercices-maths-terminale", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/integrales", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/derivation", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/limites", new Date("2026-12-16T00:00:00.000Z")],
    ["/planning-revision-bac-maths", new Date("2026-09-18T00:00:00.000Z")],
    ["/exercices-maths-terminale/suites", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/logarithme", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/probabilites", new Date("2026-12-16T00:00:00.000Z")],
    ["/exercices-maths-terminale/geometrie-espace", new Date("2026-12-16T00:00:00.000Z")],
    ["/sujet-bac-maths-2024-corrige", new Date("2026-08-15T00:00:00.000Z")],
    ["/sujet-bac-maths-2025-corrige", new Date("2026-08-15T00:00:00.000Z")],
    ["/sujet-bac-maths-2026-corrige", new Date("2026-08-15T00:00:00.000Z")],
    ["/sujet-epreuve-anticipee-maths-2026-corrige", new Date("2026-12-14T00:00:00.000Z")],
    ["/sujet-epreuve-anticipee-maths-premiere-2026-centres-etrangers-corrige", new Date("2026-12-14T00:00:00.000Z")],
    ["/annales-epreuve-anticipee-maths-premiere", new Date("2026-12-17T00:00:00.000Z")],
    [
      "/sujet-blanc-epreuve-anticipee-maths-premiere-2027",
      new Date("2026-12-13T00:00:00.000Z"),
    ],
    ["/epreuve-anticipee-maths-premiere", new Date("2026-12-17T00:00:00.000Z")],
    ["/pack-epreuve-anticipee-maths-premiere", new Date("2026-12-14T00:00:00.000Z")],
    ["/maitrise-langue-epreuve-anticipee-maths-premiere", new Date("2026-12-13T00:00:00.000Z")],
    ["/sujets-zero-maths-premiere", new Date("2026-12-13T00:00:00.000Z")],
    ["/automatismes-maths-premiere", new Date("2026-12-17T00:00:00.000Z")],
    ["/automatismes-maths-premiere-technologique", new Date("2026-12-13T00:00:00.000Z")],
    ["/formules-maths-premiere-specialite", new Date("2026-12-13T00:00:00.000Z")],
    ["/bac-premiere-maths", new Date("2026-12-13T00:00:00.000Z")],
    ["/programme-maths-premiere", new Date("2026-12-13T00:00:00.000Z")],
    ["/quiz-maths-premiere-specialite", new Date("2026-12-13T00:00:00.000Z")],
    [
      "/exercices-epreuve-anticipee-maths-premiere",
      new Date("2026-12-13T00:00:00.000Z"),
    ],
    [
      "/methodes-maths-terminale/probabilites-conditionnelles",
      new Date("2026-11-20T13:43:37.581Z"),
    ],
    [
      "/methodes-maths-terminale/etudier-une-suite",
      new Date("2026-10-07T00:00:00.000Z"),
    ],
    [
      "/methodes-maths-terminale/calculer-une-limite",
      new Date("2026-10-11T00:00:00.000Z"),
    ],
    [
      "/methodes-maths-terminale/tableau-variation",
      new Date("2026-10-12T00:00:00.000Z"),
    ],
    [
      "/methodes-maths-terminale/geometrie-espace",
      new Date("2026-10-13T00:00:00.000Z"),
    ],
    [
      "/methodes-maths-terminale/logarithme",
      new Date("2026-10-14T00:00:00.000Z"),
    ],
    [
      "/programme-maths-terminale/fonction-logarithme",
      new Date("2026-10-18T00:00:00.000Z"),
    ],
    [
      "/programme-maths-terminale/limites",
      new Date("2026-11-27T12:06:28.000Z"),
    ],
    [
      "/alternative-cours-particulier-maths-terminale",
      new Date("2026-12-03T12:30:19.986Z"),
    ],
  ]);

  const staticRoutes: MetadataRoute.Sitemap = publicSeoRoutes.map((route) => ({
    url: absoluteUrl(route),
    lastModified: routeLastModified.get(route) ?? lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority:
      route === "/"
        ? 1
        : route === "/bac-maths-2027"
          ? 0.98
          : route === "/planning-revision-bac-maths"
            ? 0.92
            : route.includes("terminale")
              ? 0.9
              : 0.8,
  }));

  const legalSitemapRoutes: MetadataRoute.Sitemap = legalRoutes.map((route) => ({
    url: absoluteUrl(route),
    lastModified:
      route === "/mentions-legales" || route === "/cgv"
        ? new Date("2026-12-19T00:00:00.000Z")
        : route === "/remboursement"
          ? new Date("2026-12-16T00:00:00.000Z")
          : route === "/politique-confidentialite"
            ? new Date("2026-12-14T00:00:00.000Z")
            : new Date("2026-12-11T00:00:00.000Z"),
    changeFrequency: "yearly",
    priority: 0.3,
  }));

  const bac2026CorrectionSitemapRoutes: MetadataRoute.Sitemap = bac2026CorrectionRoutes.map((route) => ({
    url: absoluteUrl(route),
    lastModified: routeLastModified.get(route) ?? new Date("2026-08-31T00:00:00.000Z"),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const articleRoutes = articles.map((article) => ({
    url: absoluteUrl(`/articles/${article.slug}`),
    lastModified: new Date(article.updatedAt ?? article.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...bac2026CorrectionSitemapRoutes, ...legalSitemapRoutes, ...articleRoutes];
}

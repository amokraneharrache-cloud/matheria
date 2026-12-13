import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ListChecks } from "lucide-react";
import { ChapterHero, ChapterInternalLinks } from "@/components/marketing/ChapterSeoPage";
import { ResourceTable, ResourceToc } from "@/components/marketing/J41SeoBlocks";
import { OfficialSources, QuickAnswer, StaticFaq } from "@/components/marketing/J42SeoBlocks";
import { PremiereWaitlist } from "@/components/marketing/PremiereWaitlist";
import { SeoPageLayout } from "@/components/marketing/SeoPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";
import { PACK_PREMIERE_PATH } from "@/lib/premiereOffer";
import { breadcrumbJsonLd, faqJsonLd, type FaqItem } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

const pagePath = "/maitrise-langue-epreuve-anticipee-maths-premiere";
const publishedIso = "2026-12-13";
const title = "Maîtrise de la langue en maths (Première 2027) : les 2 points";
const description =
  "Comment sont notés les 2 points de maîtrise de la langue à l’épreuve anticipée de maths de juin 2027 : critères, exemples avant / après et checklist.";

const officialExamUrl = "https://www.education.gouv.fr/bo/2026/Special4/MENE2622640N";
const languageGridUrl =
  "https://www.education.gouv.fr/sites/default/files/document/annexe-attendus-et-observables-redactionnels-520645.pdf";
const normandyUrl = "https://mathematiques.ac-normandie.fr/EAM2027";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(pagePath) },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title,
    description,
    url: absoluteUrl(pagePath),
    siteName: SITE_NAME,
    locale: "fr_FR",
    type: "article",
  },
  robots: { index: true, follow: true },
};

const faqItems: FaqItem[] = [
  {
    question: "Les 2 points de maîtrise de la langue s’ajoutent-ils aux 20 points ?",
    answer:
      "Non. La note de service du 11 septembre 2026 les prend en compte « à hauteur de deux points sur vingt » : ils font partie des 20 points de l’épreuve, ils ne s’ajoutent pas.",
  },
  {
    question: "Sur quelle partie de l’épreuve portent-ils ?",
    answer:
      "Le texte national ne ventile pas ces 2 points entre les deux parties. L’inspection pédagogique régionale de l’académie de Normandie indique qu’ils portent exclusivement sur la seconde partie, notée sur 14 points dont 2 pour la maîtrise de la langue, et que les réponses courtes de la première partie n’exigent ni justification ni argumentation. Vérifie la consigne donnée par ton professeur.",
  },
  {
    question: "Quels critères la grille officielle observe-t-elle ?",
    answer:
      "L’annexe « Attendus et observables rédactionnels » distingue quatre critères : orthographe, syntaxe et construction des phrases, lexique, mise en forme et organisation de la réflexion. Chacun est situé sur quatre niveaux, de « très insuffisant » à « très satisfaisant ».",
  },
  {
    question: "Faut-il écrire de longues phrases pour obtenir ces points ?",
    answer:
      "Non. Le texte demande de formuler un raisonnement avec un vocabulaire juste et adapté, pas de faire long. Quelques phrases courtes, correctes et enchaînées logiquement suffisent pour justifier une étape. Aucun barème ne garantit une note : la correction reste celle de ton correcteur.",
  },
];

type Example = {
  id: string;
  title: string;
  statement: string;
  fragile: string[];
  solid: string[];
  verdict: string;
};

const examples: Example[] = [
  {
    id: "derivee-exponentielle",
    title: "Étude de signe d’une dérivée avec une exponentielle",
    statement:
      "Soit f la fonction définie sur ℝ par f(x) = (x² − 3x + 1)eˣ. Étudier les variations de f.",
    fragile: [
      "f′(x) = (2x − 3)eˣ + (x² − 3x + 1)eˣ = (x² − x − 2)eˣ",
      "x² − x − 2 = 0 donc x = 2 ou x = −1",
      "f est croissante puis décroissante puis croissante.",
    ],
    solid: [
      "f est dérivable sur ℝ comme produit de fonctions dérivables. Pour tout réel x, f′(x) = (2x − 3)eˣ + (x² − 3x + 1)eˣ = (x² − x − 2)eˣ.",
      "Comme eˣ > 0, f′(x) a le même signe que x² − x − 2 = (x − 2)(x + 1).",
      "Ce trinôme est positif à l’extérieur de ses racines −1 et 2, et négatif entre elles.",
      "Donc f est croissante sur ]−∞ ; −1], décroissante sur [−1 ; 2] et croissante sur [2 ; +∞[.",
    ],
    verdict:
      "Même calcul, mais la version de droite nomme la propriété utilisée (produit, eˣ > 0), relie la factorisation au signe et conclut par une phrase avec les intervalles. Contrôle exact : (x − 2)(x + 1) = x² − x − 2 ; f(−1) = 5/e et f(2) = −e².",
  },
  {
    id: "suite-geometrique",
    title: "Prouver qu’une suite auxiliaire est géométrique",
    statement:
      "La suite (uₙ) est définie par u₀ = 5 et, pour tout entier n, uₙ₊₁ = 3uₙ − 4. On pose vₙ = uₙ − 2. Montrer que (vₙ) est géométrique, puis exprimer uₙ en fonction de n.",
    fragile: [
      "vₙ₊₁ = uₙ₊₁ − 2 = 3uₙ − 6 = 3vₙ",
      "v est géométrique de raison 3 et v₀ = 3 donc uₙ = 3ⁿ⁺¹ + 2",
    ],
    solid: [
      "Pour tout entier n, vₙ₊₁ = uₙ₊₁ − 2 = 3uₙ − 4 − 2 = 3uₙ − 6 = 3(uₙ − 2) = 3vₙ.",
      "Donc la suite (vₙ) est géométrique de raison 3, et son premier terme est v₀ = u₀ − 2 = 3.",
      "On en déduit que, pour tout n, vₙ = 3 × 3ⁿ = 3ⁿ⁺¹.",
      "Comme uₙ = vₙ + 2, on obtient uₙ = 3ⁿ⁺¹ + 2.",
    ],
    verdict:
      "La version de droite écrit le quantificateur « pour tout entier n », la raison et le premier terme séparément, puis annonce la déduction. Contrôle exact : u₁ = 3 × 5 − 4 = 11 = 3² + 2 ; u₂ = 3 × 11 − 4 = 29 = 3³ + 2.",
  },
  {
    id: "probabilite-conditionnelle",
    title: "Probabilité conditionnelle et arbre pondéré",
    statement:
      "On sait que P(A) = 0,4, P_A(B) = 0,5 et P_Ā(B) = 0,2. Calculer P(B), puis P_B(A).",
    fragile: [
      "P(B) = 0,4 × 0,5 + 0,6 × 0,2 = 0,32",
      "P_B(A) = 0,2 / 0,32 = 5/8",
    ],
    solid: [
      "A et Ā forment une partition de l’univers. D’après la formule des probabilités totales, P(B) = P(A ∩ B) + P(Ā ∩ B).",
      "P(A ∩ B) = P(A) × P_A(B) = 0,4 × 0,5 = 0,2 et P(Ā ∩ B) = 0,6 × 0,2 = 0,12, donc P(B) = 0,32.",
      "Par définition, P_B(A) = P(A ∩ B) / P(B) = 0,2 / 0,32 = 20/32 = 5/8.",
      "Conclusion : sachant que B est réalisé, la probabilité de A vaut 5/8.",
    ],
    verdict:
      "La version de droite nomme la formule, distingue P(A ∩ B) de P_A(B) et finit par une phrase en langage courant. Contrôle exact : 0,2 + 0,12 = 0,32 et 20/32 = 5/8.",
  },
];

const criteria = [
  {
    key: "orthographe",
    cells: [
      "Orthographe",
      "Accords, conjugaison, termes de cours écrits correctement (« dérivable », « récurrence », « raison »).",
      "Un terme mathématique mal écrit de façon répétée, des accords oubliés dans les phrases de conclusion.",
    ],
  },
  {
    key: "syntaxe",
    cells: [
      "Syntaxe et construction des phrases",
      "Phrases complètes avec sujet et verbe, reliées par « donc », « car », « d’après ».",
      "Suite de calculs sans verbe, flèches ou « ⇒ » à la place des phrases, conclusion sous forme de simple résultat.",
    ],
  },
  {
    key: "lexique",
    cells: [
      "Lexique",
      "Vocabulaire mathématique juste : « fonction », « suite », « raison », « probabilité sachant que », « croissante sur ».",
      "« La courbe monte » pour croissante, « le truc » pour un trinôme, confusion entre P(A ∩ B) et P_A(B).",
    ],
  },
  {
    key: "organisation",
    cells: [
      "Mise en forme et organisation de la réflexion",
      "Étapes dans l’ordre, hypothèse puis propriété puis conclusion, résultat final mis en évidence.",
      "Calculs dispersés, résultat non relié à la question, copie sans retour à la ligne ni numérotation des questions.",
    ],
  },
];

const checklist = [
  "Chaque question de la seconde partie se termine par une phrase qui répond à la question posée.",
  "Chaque propriété utilisée est nommée (« produit de fonctions dérivables », « formule des probabilités totales », « suite géométrique »).",
  "Les enchaînements sont écrits : « donc », « car », « d’après », « on en déduit que ».",
  "Les termes mathématiques sont relus un à un pour l’orthographe et le sens exact (croissante, raison, sachant que).",
  "La copie est lisible : questions numérotées comme dans l’énoncé, une ligne par étape, résultat final encadré ou souligné.",
];

export default function MaitriseLangueEpreuveAnticipeePage() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    inLanguage: "fr-FR",
    datePublished: publishedIso,
    dateModified: publishedIso,
    image: absoluteUrl("/opengraph-image.png"),
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(pagePath) },
    author: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
  };

  return (
    <SeoPageLayout showUrgencyBanner={false} urgencySourcePage={pagePath}>
      <JsonLd
        data={[
          articleJsonLd,
          faqJsonLd(faqItems),
          breadcrumbJsonLd([
            { name: "Accueil", path: "/" },
            { name: "Épreuve anticipée de maths", path: "/epreuve-anticipee-maths-premiere" },
            { name: "Maîtrise de la langue", path: pagePath },
          ]),
        ]}
      />

      <ChapterHero
        compactOnMobile
        eyebrow="Première générale · textes officiels vérifiés le 12 décembre 2026"
        title="Maîtrise de la langue en maths : comment gagner les 2 points en juin 2027"
        description="À l’épreuve anticipée de mathématiques du 21 juin 2027, 2 points sur 20 récompensent l’orthographe, la syntaxe, le vocabulaire juste et un raisonnement bien formulé. Voici ce que dit le texte officiel, ce qui fait perdre des points et trois exemples avant / après."
        ctas={[]}
      />

      <ResourceToc
        label="Sommaire sur la maîtrise de la langue"
        items={[
          { href: "#reponse", label: "Réponse immédiate" },
          { href: "#criteres", label: "Les 4 critères" },
          { href: "#exemples", label: "3 exemples avant / après" },
          { href: "#checklist", label: "Checklist de 5 minutes" },
          { href: "#faq", label: "FAQ" },
          { href: "#aller-plus-loin", label: "S’entraîner" },
        ]}
      />

      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl space-y-16">
          <div id="reponse" className="scroll-mt-24">
            <QuickAnswer title="2 points sur 20, inclus dans la note, pour rédiger correctement" tone="emerald">
              <p>
                <strong>Fait officiel.</strong> La note de service du 11 septembre 2026
                (BO spécial n° 4 du 17 septembre 2026, NOR : MENE2622640N) prend en compte
                la maîtrise de la langue « à hauteur de deux points sur vingt », dédiés à
                la maîtrise des normes orthographiques et syntaxiques, à la capacité à
                formuler un raisonnement et à utiliser un vocabulaire juste et adapté. Ces
                2 points font partie des 20 : ils ne s’ajoutent pas.
              </p>
              <p>
                <strong>Précision académique.</strong> L’inspection pédagogique régionale
                de Normandie indique qu’ils portent exclusivement sur la seconde partie
                (14 points dont 2). Le texte national ne le détaille pas.
              </p>
              <p className="text-base">
                <strong>Repère SprintMaths, non officiel :</strong> pour s’entraîner, on
                peut lire le barème comme 6 + 12 + 2 = 20 : 6 points d’automatismes,
                12 points de résolution et 2 points de langue comptés une seule fois
                dans la seconde partie. C’est un repère de travail, pas un barème publié.
              </p>
            </QuickAnswer>
          </div>

          <section id="criteres" className="scroll-mt-24">
            <h2 className="text-3xl font-bold text-slate-950">Les 4 critères et ce qui fait perdre des points</h2>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700">
              L’annexe officielle « Attendus et observables rédactionnels » retient quatre
              critères, chacun évalué sur quatre niveaux, de « très insuffisant » à « très
              satisfaisant ». La colonne de droite est un repère pédagogique de SprintMaths :
              elle illustre des fautes courantes, elle ne reprend pas les descripteurs
              officiels.
            </p>
            <div className="mt-7">
              <ResourceTable
                prominent
                caption="Les quatre critères de la grille officielle et des fautes courantes"
                headers={["Critère officiel", "Ce que l’on attend", "Ce qui fait perdre des points (repère)"]}
                rows={criteria}
              />
            </div>
          </section>

          <section id="exemples" className="scroll-mt-24">
            <h2 className="text-3xl font-bold text-slate-950">Trois exemples : rédaction fragile ou rédaction qui sécurise</h2>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700">
              Les calculs sont identiques à gauche et à droite, sans calculatrice et avec
              des notions du programme de Première spécialité. Seule la rédaction change.
              Ces exemples illustrent la méthode : ils ne garantissent aucune note.
            </p>
            <div className="mt-8 space-y-10">
              {examples.map((example, index) => (
                <article
                  key={example.id}
                  id={example.id}
                  className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                >
                  <h3 className="text-2xl font-bold text-slate-950">
                    Exemple {index + 1} : {example.title}
                  </h3>
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 leading-7 text-slate-800">
                    <strong>Énoncé.</strong> {example.statement}
                  </p>
                  <div className="mt-5 grid gap-5 lg:grid-cols-2">
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                      <h4 className="font-bold text-red-950">Rédaction fragile</h4>
                      <ul className="mt-3 space-y-2 leading-7 text-red-950">
                        {example.fragile.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                      <h4 className="font-bold text-emerald-950">Rédaction qui sécurise les 2 points</h4>
                      <ul className="mt-3 space-y-2 leading-7 text-emerald-950">
                        {example.solid.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="mt-5 leading-7 text-slate-700">{example.verdict}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="checklist" className="scroll-mt-24 rounded-2xl border border-blue-200 bg-blue-50 p-6 sm:p-8">
            <ListChecks className="h-8 w-8 text-blue-800" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-bold text-slate-950">Checklist : 5 réflexes avant de rendre sa copie</h2>
            <p className="mt-3 leading-7 text-slate-700">
              Compte environ 5 minutes en fin d’épreuve, un conseil de gestion du temps et
              non une règle du texte officiel.
            </p>
            <ol className="mt-5 grid gap-3">
              {checklist.map((item, index) => (
                <li key={item} className="rounded-xl bg-white p-4 leading-7 text-slate-800">
                  <strong>{index + 1}.</strong> {item}
                </li>
              ))}
            </ol>
          </section>

          <div id="faq" className="scroll-mt-24">
            <StaticFaq items={faqItems} />
          </div>

          <section id="aller-plus-loin" className="scroll-mt-24 space-y-8">
            <h2 className="text-3xl font-bold text-slate-950">S’entraîner à rédiger</h2>
            <p className="max-w-4xl leading-7 text-slate-700">
              Les automatismes (6 points) sont gratuits sur SprintMaths. Pour travailler la
              rédaction, un sujet blanc complet au format 2027 est corrigé en ligne. Le{" "}
              <Link href={PACK_PREMIERE_PATH} className="font-bold text-blue-900 underline underline-offset-4">
                Pack épreuve anticipée Première
              </Link>{" "}
              est présenté sur sa page, avec son état d’ouverture.
            </p>
            <PremiereWaitlist sourcePage={pagePath} />
            <ChapterInternalLinks
              title="Continuer la préparation"
              variant="cards"
              links={[
                { href: "/automatismes-maths-premiere", label: "50 automatismes corrigés (partie 1)" },
                { href: "/sujet-blanc-epreuve-anticipee-maths-premiere-2027", label: "Sujet blanc n° 1 corrigé au format 2027" },
                { href: "/epreuve-anticipee-maths-premiere", label: "Tout comprendre sur le format 2027" },
                { href: PACK_PREMIERE_PATH, label: "Pack épreuve anticipée Première" },
              ]}
            />
          </section>

          <OfficialSources
            sources={[
              {
                href: officialExamUrl,
                label: "BO spécial n° 4 du 17 septembre 2026 — note de service du 11 septembre 2026",
                description: "NOR : MENE2622640N. Barème sur 20, maîtrise de la langue à hauteur de deux points sur vingt.",
              },
              {
                href: languageGridUrl,
                label: "Annexe — attendus et observables rédactionnels",
                description: "Grille officielle : orthographe, syntaxe, lexique, mise en forme et organisation de la réflexion.",
              },
              {
                href: normandyUrl,
                label: "Académie de Normandie — inspection pédagogique régionale, page EAM 2027",
                description: "Repère académique du 2 décembre 2026 : les 2 points portent exclusivement sur la seconde partie. Source locale, non texte national.",
              },
            ]}
          />

          <p className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            Sources vérifiées le 12 décembre 2026. Au 2 décembre 2026, de nouveaux sujets zéro
            au format réponses courtes n’étaient pas encore publiés par l’académie de Normandie.
          </p>
        </div>
      </section>
    </SeoPageLayout>
  );
}

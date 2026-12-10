import type { Metadata } from "next";
import Link from "next/link";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";
import { TrackingPreferenceControls } from "@/components/tracking/TrackingPreferenceControls";
import { absoluteUrl, SITE_NAME } from "@/lib/site";

const pagePath = "/preferences-confidentialite";

export const metadata: Metadata = {
  title: "Gérer mes cookies",
  description:
    "Gérer la préférence locale de mesure d’audience SprintMaths sur cet appareil.",
  alternates: {
    canonical: absoluteUrl(pagePath),
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "SprintMaths — Exercices corrigés et méthodes de maths, avec une courbe stylisée sur fond bleu." }],
    title: `Gérer mes cookies | ${SITE_NAME}`,
    description:
      "Informations et préférence locale pour la mesure d’audience SprintMaths.",
    url: absoluteUrl(pagePath),
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PreferencesConfidentialitePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900">
              <span className="text-xl font-bold text-white">S</span>
            </div>
            <span className="text-xl font-bold text-blue-900">SprintMaths</span>
          </Link>
        </div>
      </header>

      <main className="px-4 py-12 sm:py-16">
        <article className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-4xl font-extrabold leading-tight text-slate-950 sm:text-5xl">
            Gérer mes cookies
          </h1>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
            <TrackingPreferenceControls />
          </div>
        </article>
      </main>

      <footer className="border-t border-slate-200 bg-slate-950 px-4 py-10 text-center text-sm text-slate-400">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="inline-flex items-center justify-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-slate-700 text-xs font-bold text-white">
              M
            </div>
            <span className="font-bold text-white">SprintMaths</span>
          </Link>
          <p className="mt-4">© {new Date().getFullYear()} SprintMaths. Tous droits réservés.</p>
          <LegalFooterLinks
            className="mt-5 gap-4 sm:gap-6"
            linkClassName="hover:text-white transition-colors"
          />
        </div>
      </footer>
    </div>
  );
}

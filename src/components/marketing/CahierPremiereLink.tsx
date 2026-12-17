import { TrackedLink } from "@/components/tracking/TrackedLink";

export function CahierPremiereLink({ sourcePage }: { sourcePage: string }) {
  return (
    <aside
      aria-labelledby="cahier-premiere-title"
      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 pt-4 pb-2 sm:px-5 print:hidden"
    >
      <h2 id="cahier-premiere-title" className="font-bold text-slate-950">
        Épreuve anticipée de maths Première 2027
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-700">
        Cahier papier SprintMaths de 120 pages A4 pour la Première générale, spécialité
        maths. 150 automatismes corrigés, 3 sujets blancs et une méthode de rédaction.
      </p>
      <TrackedLink
        href="https://www.amazon.fr/dp/B0HWF3L1ZN"
        eventName="click_cahier_premiere_amazon"
        eventParams={{ source_page: sourcePage }}
        className="inline-flex min-h-11 items-center text-sm font-bold text-blue-900 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
      >
        Voir le cahier sur Amazon.fr
      </TrackedLink>
    </aside>
  );
}

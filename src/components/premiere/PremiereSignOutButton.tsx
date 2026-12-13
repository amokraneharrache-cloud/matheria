"use client";

import { LogOut } from "lucide-react";
import { signOutPremiereSpace } from "@/actions/premiereSession";
import { removeStorageItem } from "@/lib/storageKeys";

export function PremiereSignOutButton() {
  return (
    <form
      action={signOutPremiereSpace}
      onSubmit={() => {
        // Profil local de l'ancien espace : retiré pour qu'un poste partagé ou
        // un parent avec deux packs ne reste pas « connecté » en apparence.
        removeStorageItem("studentProfile");
      }}
      className="print:hidden"
    >
      <button
        type="submit"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        Se déconnecter / changer de code
      </button>
    </form>
  );
}

import { setInternalDevice } from "@/lib/audienceConsent";

// ?interne=1 marque ce navigateur comme interne, ?interne=0 retire la marque.
export function applyInternalModeParam() {
  const url = new URL(window.location.href);
  const value = url.searchParams.get("interne");
  if (value === null) return;
  url.searchParams.delete("interne");
  // Conserve l'état d'historique de Next (comme readPurchaseReturn).
  try {
    window.history.replaceState(window.history.state, "", url);
  } catch {
    // L'URL reste telle quelle si l'historique est indisponible.
  }
  if (value === "1") setInternalDevice(true);
  else if (value === "0") setInternalDevice(false);
}

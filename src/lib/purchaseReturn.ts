let returnSessionId: string | null = null;

export function readPurchaseReturn() {
  const url = new URL(window.location.href);
  if (url.pathname !== "/merci") {
    returnSessionId = null;
  } else if (url.searchParams.has("session_id")) {
    returnSessionId = url.searchParams.get("session_id");
    url.searchParams.delete("session_id");
    window.history.replaceState(null, "", url);
  }
  return returnSessionId;
}

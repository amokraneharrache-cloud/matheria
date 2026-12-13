// Fakes de `next/headers`, `next/navigation` et `react` (cache) pour tester
// les gardes serveur hors Next. Jar de cookies et en-têtes pilotés par le test.
export function jar() {
  if (!globalThis.__QA_JAR__) resetJar();
  return globalThis.__QA_JAR__;
}

export function resetJar() {
  globalThis.__QA_JAR__ = {
    cookies: new Map(), // name -> { value, options }
    setCalls: [],
    headers: new Map(),
    failSet: false,
    failRead: false,
  };
  return globalThis.__QA_JAR__;
}

export async function cookies() {
  const state = jar();
  if (state.failRead) throw new Error("cookies() indisponible");
  return {
    get(name) {
      const entry = state.cookies.get(name);
      return entry ? { name, value: entry.value } : undefined;
    },
    set(name, value, options) {
      if (state.failSet) throw new Error("écriture de cookie impossible");
      state.setCalls.push({ name, value, options });
      if (options && options.maxAge === 0) state.cookies.delete(name);
      else state.cookies.set(name, { value, options });
    },
  };
}

export async function headers() {
  const state = jar();
  return { get: (name) => state.headers.get(name.toLowerCase()) ?? null };
}

export class RedirectSignal extends Error {
  constructor(url) {
    super(`NEXT_REDIRECT ${url}`);
    this.url = url;
    this.digest = "NEXT_REDIRECT";
  }
}

export function redirect(url) {
  throw new RedirectSignal(url);
}

export const cache = (fn) => fn;

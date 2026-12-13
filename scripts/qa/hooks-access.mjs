// Hooks additionnels (chaînés après scripts/qa/hooks.mjs) pour les tests des droits
// payants : fake Supabase dédié + fakes `next/headers`, `next/navigation`, `react`.
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve as pathResolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const url = (file) => pathToFileURL(pathResolve(here, file)).href;

const REDIRECT = {
  "@supabase/supabase-js": url("fake-access-supabase.mjs"),
  "next/headers": url("fake-next-runtime.mjs"),
  "next/navigation": url("fake-next-runtime.mjs"),
  react: url("fake-next-runtime.mjs"),
};

export async function resolve(specifier, context, nextResolve) {
  if (REDIRECT[specifier]) {
    return { url: REDIRECT[specifier], shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

// Hooks de résolution ESM :
//  - alias "@/x"            -> <repo>/src/x(.ts|.tsx|/index.ts)
//  - "@supabase/supabase-js" et "resend" -> fakes locaux en mémoire
//  - "server-only" -> marqueur Next remplacé par un module vide dans ces tests Node
// Tout le reste passe par le résolveur Node natif (stripe, node:*, etc.).
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve as pathResolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = pathResolve(here, "..", "..", "src");

const REDIRECT = {
  "server-only": "data:text/javascript,",
  "@supabase/supabase-js": pathToFileURL(pathResolve(here, "fake-supabase.mjs")).href,
  resend: pathToFileURL(pathResolve(here, "fake-resend.mjs")).href,
};

export async function resolve(specifier, context, nextResolve) {
  if (REDIRECT[specifier]) {
    return { url: REDIRECT[specifier], shortCircuit: true };
  }
  if (specifier.startsWith("@/")) {
    let p = pathResolve(srcRoot, specifier.slice(2));
    // `foo.server` n'a pas d'extension de fichier : on teste l'existence plutôt que la forme du nom.
    if (!existsSync(p) || statSync(p).isDirectory()) {
      if (existsSync(p + ".ts")) p += ".ts";
      else if (existsSync(p + ".tsx")) p += ".tsx";
      else if (existsSync(p + "/index.ts")) p += "/index.ts";
    }
    return { url: pathToFileURL(p).href, shortCircuit: true };
  }
  // Imports relatifs sans extension (src/data/**, comme le fait le bundler Next) : .ts, .tsx, /index.ts.
  if (specifier.startsWith(".") && !/\.[a-z]+$/.test(specifier) && context.parentURL?.startsWith("file:")) {
    const base = pathResolve(dirname(fileURLToPath(context.parentURL)), specifier);
    for (const candidate of [base + ".ts", base + ".tsx", base + "/index.ts"]) {
      if (existsSync(candidate)) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
  }
  return nextResolve(specifier, context);
}

// Les banques de données (src/data/**) importent des types sans `import type` : le retrait de
// types natif de Node ne peut pas les élider, la transpilation TypeScript oui (comme le bundler Next).
export async function load(url, context, nextLoad) {
  if (url.startsWith("file:") && url.endsWith(".ts") && url.includes("/src/data/")) {
    const ts = (await import("typescript")).default;
    const source = readFileSync(fileURLToPath(url), "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  }
  return nextLoad(url, context);
}

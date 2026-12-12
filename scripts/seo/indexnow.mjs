#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { articles } from "../../src/data/articles.ts";
import { bac2026CorrectionRoutes } from "../../src/data/bac2026Corrections.ts";
import { DEFAULT_SITE_URL, legalRoutes, publicSeoRoutes } from "../../src/lib/site.ts";

const endpoint = "https://api.indexnow.org/indexnow";
const origin = DEFAULT_SITE_URL;
const key = "682e6a232c9dd273536bf03383f8e0e4";
const keyFile = new URL(`../../public/${key}.txt`, import.meta.url);

// Mêmes sources que src/app/sitemap.ts pour les pages publiques canoniques.
const publicPaths = new Set([
  ...publicSeoRoutes,
  ...legalRoutes,
  ...bac2026CorrectionRoutes,
  ...articles.map(({ slug }) => `/articles/${slug}`),
]);

const usage = `Usage : node scripts/seo/indexnow.mjs [--dry-run | --submit] /route [...routes]

Indiquer les chemins publics du sitemap ou les URL complètes sur ${origin}.
--dry-run affiche la requête sans réseau (mode par défaut).
--submit envoie la requête après publication de la clé à la racine.
-h, --help affiche cette aide.`;

function canonicalUrl(input) {
  let path = input;
  if (input === origin || input.startsWith(`${origin}/`)) {
    path = input.slice(origin.length) || "/";
  }

  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error(`Chemin absolu ou URL sur ${origin} attendu : ${input}`);
  }
  path = path.length > 1 ? path.replace(/\/$/, "") : path;
  if (!publicPaths.has(path)) {
    throw new Error(`Route publique canonique absente du sitemap : ${input}`);
  }
  return path === "/" ? origin : `${origin}${path}`;
}

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      "dry-run": { type: "boolean" },
      submit: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
    allowPositionals: true,
  });

  if (values.help || process.argv.length === 2) {
    console.log(usage);
    return;
  }
  if (values["dry-run"] && values.submit) {
    throw new Error("Choisir un seul mode parmi --dry-run et --submit.");
  }
  if (positionals.length === 0) {
    throw new Error("Indiquer au moins une route publique modifiée.");
  }

  const urlList = [...new Set(positionals.map(canonicalUrl))];
  if (urlList.length > 10_000) {
    throw new Error("IndexNow accepte jusqu’à 10 000 URL par requête.");
  }
  if (readFileSync(keyFile, "utf8") !== key) {
    throw new Error(`Contenu de la clé différent de son nom dans public/${key}.txt.`);
  }

  const payload = { host: new URL(origin).host, key, urlList };
  if (!values.submit) {
    console.log(`Essai à blanc, sans réseau. POST ${endpoint}`);
    console.log(`Clé à vérifier après déploiement : ${origin}/${key}.txt`);
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 200) {
    console.log(`HTTP 200 : ${urlList.length} URL reçue(s) par IndexNow.`);
  } else if (response.status === 202) {
    console.log(`HTTP 202 : ${urlList.length} URL reçue(s), vérification de la clé en attente.`);
  } else {
    throw new Error(`Réponse IndexNow HTTP ${response.status} ${response.statusText}`.trimEnd());
  }
}

main().catch((error) => {
  console.error(`IndexNow : ${error.message}`);
  process.exitCode = 1;
});

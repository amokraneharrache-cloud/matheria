# QA — Webhook achat SprintMaths (isolé, sans infra réelle)

Test e2e du webhook Stripe **sans paiement réel, sans secret, sans I/O externe**.

```bash
npm run test:webhook
```

## Ce qui est réellement exercé

- La **vraie** vérification de signature Stripe (`stripe.webhooks.constructEvent`).
- Le **vrai** code métier : `src/app/api/stripe/webhook/route.ts`,
  `src/lib/accessCodes.ts`, `src/lib/email/resend.ts`.

## Ce qui est simulé (aucune I/O)

- `@supabase/supabase-js` → `fake-supabase.mjs` (Postgres en mémoire).
- `resend` → `fake-resend.mjs` (capture l'email au lieu de l'envoyer).
- Les variables d'env sont des valeurs **factices** injectées par `register.mjs`
  (jamais de vraies clés ; rien n'est lu depuis `.env.local`).

## Cas couverts

1. Paiement payé → 200, code `MATH-XXXX` créé (`source=stripe`, `status=unused`), email contenant le code.
2. Rejeu de la même `checkout.session` → idempotent (pas de doublon de code ni d'email).
3. Signature falsifiée → 400 `Invalid Stripe signature`.
4. Signature absente → 400 `Missing Stripe signature`.
5. Session non payée → 200 ignoré, aucun code créé.

## Limite

Ce harness valide la **logique** du webhook, pas l'intégration réelle
(Stripe mode test + projet Supabase de test + Resend). Pour ce niveau, suivre la
section 5 de [`docs/qa-funnel-bac-2027.md`](../../docs/qa-funnel-bac-2027.md)
avec des clés **mode test** et un **projet Supabase de test confirmé**.

## Droits payants : `paid-access-guards.test.mjs`

```bash
npm run test:access
```

Suite hors ligne (89 tests) du cookie de session `sm_access_session`
(`src/lib/appSession.ts`), de la garde serveur (`src/lib/paidAccess.ts`), des
redirections sûres (`src/lib/accessNavigation.ts`) et de `activateBetaAccess` /
`restoreBetaAccess` / `savePracticeSession` (`src/actions/beta.ts`), avec et sans
la RPC `activate_access_code`.

- Le fichier de test enregistre lui-même des hooks supplémentaires
  (`hooks-access.mjs`) : `fake-access-supabase.mjs` (tables `access_codes`,
  `beta_access`, `practice_sessions`, port JS de la RPC) et
  `fake-next-runtime.mjs` (`next/headers`, `next/navigation`, `react.cache`).
  `register.mjs`, `hooks.mjs` et `fake-supabase.mjs` ne sont pas modifiés.
- Limite : la RPC est un port JS de la migration SQL. Sa syntaxe PL/pgSQL a été
  analysée par le parseur PostgreSQL, mais elle n'a pas été exécutée sur une vraie
  base : voir le rapport du lot avant d'appliquer la migration en production.

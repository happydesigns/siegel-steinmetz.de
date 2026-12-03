# Site verification

Run `pnpm verify` for fast feedback: lint, Nuxt typechecking and the existing Vitest unit/Nuxt project. Keep the existing Studio renderer and album tests as part of this gate. A dependency update also needs a clean `pnpm install --frozen-lockfile`.

## Worker smoke suite

Run the production Cloudflare preset locally (`pnpm build`, then Wrangler with its generated Worker config and local bindings), not Nuxt dev. Use the repository content snapshot and a disposable local D1 database; never use production D1, Studio OAuth tokens, or real third-party maps credentials. Keep a separate optional run against a known commit preview with read-only requests.

| Surface | Assertions |
| --- | --- |
| `/` | HTTP 200; German H1 and primary call to action; hero image decodes before capture. |
| `/grabmale`, `/kontakt`, `/impressum` | HTTP 200; unique heading and expected published collection content. Do not initialize external maps to assert the contact page. |
| `/galerie/grabmallager` | Expected album selection, available image count, enter/escape and focus handling where the lightbox is present. Use the stock album or synthetic images in visual fixtures rather than extracting names/dates from published memorial photos. |
| `/galerie/grabmallager/` | Non-followed redirect to the canonical no-slash gallery route, then HTTP 200. |
| Unknown page | HTTP 404 rather than a 200 fallback or a Worker 500. |
| `/sitemap.xml`, `/assets/index/hero.webp` | Sitemap XML contains canonical site paths; hero asset returns the image media type. |
| Album editor API | An unauthenticated production-mode POST is unavailable (404). Exercise validation and editor changes only on local fixtures; don't submit to a live Studio or Git branch. |

For Nitro changes, compare this route contract on identically configured Nitro 2 and Nitro 3 Worker artifacts and explicitly check D1, image provider, route rules and the Studio preview/edit lifecycle. A Nuxt development server or successful `nuxt prepare` is not proof of Worker compatibility.

## Visual checks and README captures

Use the isolated Playwright context and fixed desktop/mobile viewports from `pnpm media:readme`. Wait for the hero decode and fonts, prefer reduced motion, and use the pinned browser from the lockfile. Start with two home screenshots, then add narrow, stable fixture-based comparisons only where they catch real regressions. Reserve transient timestamps, dynamic third-party widgets and editorial/user-generated data for behavioral tests instead of masking broken layouts. Keep files as review artifacts until explicitly selected for the README.

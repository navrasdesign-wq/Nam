// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Déploiement sur GitHub Pages (projet) : le site est servi sous /Nam/.
// `site` = domaine github.io, `base` = nom du dépôt.
// ➜ Quand un vrai domaine sera branché (ex. https://www.nam-thai-food.fr),
//    remettre `site` sur ce domaine et SUPPRIMER `base` (ou le mettre à "/").
export default defineConfig({
  site: "https://navrasdesign-wq.github.io",
  base: "/Nam",
  integrations: [sitemap()],
});

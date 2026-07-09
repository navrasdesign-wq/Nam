// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// IMPORTANT : remplacer `site` par l'URL de production réelle une fois le domaine
// choisi. Elle est nécessaire pour générer le sitemap et les URL canoniques SEO.
export default defineConfig({
  site: "https://www.nam-thai-food.fr",
  integrations: [sitemap()],
});

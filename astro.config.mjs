import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://agrodt.github.io",
  base: "/agrotool-knowledge-portal",
  output: "static",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "ru",
    locales: ["ru", "en", "es", "zh-Hans"],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});

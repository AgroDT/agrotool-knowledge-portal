import { defineConfig } from "astro/config";

const v2ContractFixture = process.env.AGROTOOL_V2_CONTRACT_FIXTURE === "1";

export default defineConfig({
  site: "https://agrodt.github.io",
  base: "/agrotool-knowledge-portal",
  output: "static",
  publicDir: v2ContractFixture ? "./tests/.tmp/v2-portal/public" : "./public",
  outDir: v2ContractFixture ? "./tests/.tmp/v2-portal/dist" : "./dist",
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

import { defineConfig } from "astro/config";

const v2ContractFixture = process.env.AGROTOOL_V2_CONTRACT_FIXTURE === "1";
const v3ContractFixture = process.env.AGROTOOL_V3_CONTRACT_FIXTURE === "1";
const v4ContractFixture = process.env.AGROTOOL_V4_CONTRACT_FIXTURE === "1";
const v3AllowlistPreview = process.env.AGROTOOL_V3_ALLOWLIST_PREVIEW === "1";
const fixturePortal = v2ContractFixture
  ? "v2-portal"
  : v3ContractFixture
    ? "v3-portal"
    : v4ContractFixture
      ? "v4-portal"
      : v3AllowlistPreview
        ? "v3-allowlist-preview-portal"
        : null;

export default defineConfig({
  site: "https://agrodt.github.io",
  base: "/agrotool-knowledge-portal",
  output: "static",
  publicDir: fixturePortal
    ? `./tests/.tmp/${fixturePortal}/public`
    : "./public",
  outDir: fixturePortal ? `./tests/.tmp/${fixturePortal}/dist` : "./dist",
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

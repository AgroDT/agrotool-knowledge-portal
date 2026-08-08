import { access, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const distRoot = resolve("tests", ".tmp", "v3-portal", "dist");
const locales = ["ru", "en", "es", "zh-Hans"];
const requiredPages = [
  "index.html",
  "components/index.html",
  "components/CMPWATER/index.html",
  "evidence/index.html",
  "community/index.html",
  "open-work/index.html",
  "graphs/GPTEST001/index.html",
];

for (const locale of locales) {
  for (const page of requiredPages) {
    await access(join(distRoot, locale, page));
  }
}

const home = await readFile(join(distRoot, "ru", "index.html"), "utf8");
for (const required of [
  "0.0.0-synthetic-v3+20260807",
  "Карта модели, состояния и доказательств",
  "Пять проверяемых пользовательских маршрутов",
  "CVOVERVIEW",
]) {
  if (!home.includes(required)) {
    throw new Error(`v3 home is missing ${required}`);
  }
}

const component = await readFile(
  join(distRoot, "ru", "components", "CMPWATER", "index.html"),
  "utf8",
);
for (const required of [
  "scientific_model",
  "software",
  "data",
  "validation",
  "Есть противоречащие применимые свидетельства",
  "Неизвестно: применимое свидетельство отсутствует",
  "ETEST012",
]) {
  if (!component.includes(required)) {
    throw new Error(`v3 component profile is missing ${required}`);
  }
}

const openWork = await readFile(
  join(distRoot, "ru", "open-work", "index.html"),
  "utf8",
);
for (const required of [
  "GAPVALID001",
  "GAPCOVER001",
  "ISTEST001",
  "не оценка готовности",
]) {
  if (!openWork.includes(required)) {
    throw new Error(`v3 open-work page is missing ${required}`);
  }
}

console.log("V3_PORTAL_BUILD_OK");

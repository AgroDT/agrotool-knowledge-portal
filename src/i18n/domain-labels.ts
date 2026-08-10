import type { Locale } from "./config";

const labels: Record<string, Record<Locale, string>> = {
  bibliographic_authorship: {
    ru: "Библиографическое авторство",
    en: "Bibliographic authorship",
    es: "Autoría bibliográfica",
    "zh-Hans": "书目作者关系",
  },
  coverage_gap_candidate: {
    ru: "Кандидат пробела покрытия",
    en: "Coverage-gap candidate",
    es: "Candidato de vacío de cobertura",
    "zh-Hans": "覆盖空白候选",
  },
  scientific_model: {
    ru: "Научная модель",
    en: "Scientific model",
    es: "Modelo científico",
    "zh-Hans": "科学模型",
  },
  software: { ru: "ПО", en: "Software", es: "Software", "zh-Hans": "软件" },
  data: { ru: "Данные", en: "Data", es: "Datos", "zh-Hans": "数据" },
  validation: {
    ru: "Валидация",
    en: "Validation",
    es: "Validación",
    "zh-Hans": "验证",
  },
  A_CORE: {
    ru: "A — ядро",
    en: "A — core",
    es: "A — núcleo",
    "zh-Hans": "A — 核心",
  },
  B_COMPONENT: {
    ru: "B — компонент",
    en: "B — component",
    es: "B — componente",
    "zh-Hans": "B — 组件",
  },
  C_ECOSYSTEM: {
    ru: "C — экосистема",
    en: "C — ecosystem",
    es: "C — ecosistema",
    "zh-Hans": "C — 生态系统",
  },
  D_CONTEXT: {
    ru: "D — контекст",
    en: "D — context",
    es: "D — contexto",
    "zh-Hans": "D — 背景",
  },
};

export function humanLabel(value: string, locale: Locale): string {
  return (
    labels[value]?.[locale] ??
    value
      .replaceAll("_", " ")
      .replace(/^./u, (letter) => letter.toLocaleUpperCase(locale))
  );
}

export const locales = ["ru", "en", "es", "zh-Hans"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ru";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

type InterfaceCopy = {
  languageName: string;
  pageTitle: string;
  skipToContent: string;
  navigationLabel: string;
  home: string;
  status: string;
  repository: string;
  eyebrow: string;
  heading: string;
  summary: string;
  boundaryTitle: string;
  boundaryBody: string;
  releaseTitle: string;
  releaseBody: string;
  nextTitle: string;
  nextBody: string;
  statusHeading: string;
  statusIntro: string;
  statusItems: readonly string[];
};

export const interfaceCopy: Record<Locale, InterfaceCopy> = {
  ru: {
    languageName: "Русский",
    pageTitle: "AgroTool Knowledge Portal",
    skipToContent: "Перейти к основному содержимому",
    navigationLabel: "Основная навигация",
    home: "Обзор",
    status: "Статус",
    repository: "Репозиторий",
    eyebrow: "Публичный исследовательский портал",
    heading: "История знаний вокруг модели AgroTool",
    summary:
      "Портал объединит каталоги, тематические маршруты и воспроизводимые графы исследователей без подмены научных доказательств сетевыми метриками.",
    boundaryTitle: "Граница публикации",
    boundaryBody:
      "Научные данные поступят только из проверенного версионированного экспорта приватного канонического корпуса. Этот каркас не содержит реальных записей корпуса.",
    releaseTitle: "Текущий выпуск данных",
    releaseBody:
      "Публичный scientific release ещё не подключён. Его отсутствие показывается явно и не скрывается демонстрационными данными.",
    nextTitle: "Следующий проверяемый этап",
    nextBody:
      "Публичные схемы и синтетический fixture должны пройти privacy, provenance, licensing и referential-integrity gates до первого импорта.",
    statusHeading: "Состояние реализации",
    statusIntro:
      "Каркас сайта отделён от научного release и готовится по последовательным gates.",
    statusItems: [
      "Техническое задание и публичный контракт согласованы.",
      "Четыре locale route генерируются статически.",
      "Реальные научные записи отсутствуют до прохождения контрактных проверок.",
    ],
  },
  en: {
    languageName: "English",
    pageTitle: "AgroTool Knowledge Portal",
    skipToContent: "Skip to main content",
    navigationLabel: "Primary navigation",
    home: "Overview",
    status: "Status",
    repository: "Repository",
    eyebrow: "Public research portal",
    heading: "The history of knowledge around the AgroTool model",
    summary:
      "The portal will combine catalogues, thematic routes, and reproducible researcher graphs without treating network metrics as scientific evidence.",
    boundaryTitle: "Publication boundary",
    boundaryBody:
      "Scientific data will enter only through a validated, versioned export of the private canonical corpus. This shell contains no real corpus records.",
    releaseTitle: "Current data release",
    releaseBody:
      "No public scientific release is connected yet. Its absence is explicit and is not hidden behind demonstration data.",
    nextTitle: "Next verifiable stage",
    nextBody:
      "Public schemas and a synthetic fixture must pass privacy, provenance, licensing, and referential-integrity gates before the first import.",
    statusHeading: "Implementation status",
    statusIntro:
      "The site shell is separated from the scientific release and advances through sequential gates.",
    statusItems: [
      "The technical specification and public contract are aligned.",
      "Four locale routes are generated statically.",
      "Real scientific records remain absent until contract checks pass.",
    ],
  },
  es: {
    languageName: "Español",
    pageTitle: "Portal de conocimiento de AgroTool",
    skipToContent: "Ir al contenido principal",
    navigationLabel: "Navegación principal",
    home: "Resumen",
    status: "Estado",
    repository: "Repositorio",
    eyebrow: "Portal público de investigación",
    heading: "La historia del conocimiento en torno al modelo AgroTool",
    summary:
      "El portal combinará catálogos, rutas temáticas y grafos reproducibles de investigadores sin presentar las métricas de red como evidencia científica.",
    boundaryTitle: "Límite de publicación",
    boundaryBody:
      "Los datos científicos llegarán únicamente mediante una exportación validada y versionada del corpus canónico privado. Este armazón no contiene registros reales.",
    releaseTitle: "Versión actual de datos",
    releaseBody:
      "Todavía no se ha conectado una versión científica pública. Su ausencia es explícita y no se oculta con datos de demostración.",
    nextTitle: "Siguiente etapa verificable",
    nextBody:
      "Los esquemas públicos y un conjunto sintético deben superar los controles de privacidad, procedencia, licencias e integridad referencial antes de la primera importación.",
    statusHeading: "Estado de implementación",
    statusIntro:
      "El armazón del sitio está separado de la versión científica y avanza mediante controles secuenciales.",
    statusItems: [
      "La especificación técnica y el contrato público están alineados.",
      "Cuatro rutas de idioma se generan de forma estática.",
      "No hay registros científicos reales hasta superar los controles contractuales.",
    ],
  },
  "zh-Hans": {
    languageName: "简体中文",
    pageTitle: "AgroTool 知识门户",
    skipToContent: "跳转到主要内容",
    navigationLabel: "主导航",
    home: "概览",
    status: "状态",
    repository: "代码仓库",
    eyebrow: "公共研究门户",
    heading: "AgroTool 模型相关知识的发展历史",
    summary:
      "本门户将整合目录、主题路线和可复现的研究者图谱，同时不会把网络指标当作科学证据。",
    boundaryTitle: "发布边界",
    boundaryBody:
      "科学数据只能通过私有规范语料库经过验证且带版本的导出进入。本网站框架不包含真实语料记录。",
    releaseTitle: "当前数据版本",
    releaseBody:
      "目前尚未连接公共科学数据版本。该缺失会明确显示，不会用演示数据掩盖。",
    nextTitle: "下一项可验证阶段",
    nextBody:
      "在首次导入前，公共模式和合成测试数据必须通过隐私、来源、许可和引用完整性检查。",
    statusHeading: "实施状态",
    statusIntro: "网站框架与科学数据版本相互分离，并按顺序通过各项检查。",
    statusItems: [
      "技术规范与公共数据合同已经一致。",
      "四种语言路径均以静态方式生成。",
      "在合同检查通过前，不会加入真实科学记录。",
    ],
  },
};

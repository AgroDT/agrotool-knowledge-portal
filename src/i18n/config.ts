export const locales = ["ru", "en", "es", "zh-Hans"] as const;

export type Locale = (typeof locales)[number];
export type NavActive =
  | "home"
  | "catalog"
  | "graph"
  | "routes"
  | "methodology"
  | "downloads"
  | "corrections"
  | "status"
  | "components"
  | "evidence"
  | "community"
  | "open_work";

export const defaultLocale: Locale = "ru";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export type Copy = {
  languageName: string;
  pageTitle: string;
  skipToContent: string;
  navigationLabel: string;
  languageLabel: string;
  home: string;
  catalog: string;
  graph: string;
  routes: string;
  methodology: string;
  limitations: string;
  downloads: string;
  corrections: string;
  status: string;
  repository: string;
  eyebrow: string;
  heading: string;
  summary: string;
  releaseTitle: string;
  releaseIntro: string;
  snapshot: string;
  records: string;
  works: string;
  persons: string;
  sources: string;
  groups: string;
  group_versions: string;
  historical_stages: string;
  topics: string;
  organizations: string;
  verifiedOnly: string;
  provisionalNotice: string;
  catalogueHeading: string;
  catalogueIntro: string;
  openCatalogue: string;
  previous: string;
  next: string;
  page: string;
  of: string;
  details: string;
  originalTitle: string;
  russianTranslation: string;
  translationStatus: string;
  fallbackNotice: string;
  identifiers: string;
  relatedRecords: string;
  evidenceStatus: string;
  externalLinks: string;
  reportCorrection: string;
  methodHeading: string;
  methodIntro: string;
  limitationsHeading: string;
  limitationsIntro: string;
  downloadsHeading: string;
  downloadsIntro: string;
  correctionsHeading: string;
  correctionsIntro: string;
  statusHeading: string;
  statusIntro: string;
  noValue: string;
};

export const interfaceCopy: Record<Locale, Copy> = {
  ru: {
    languageName: "Русский",
    pageTitle: "Портал знаний AgroTool",
    skipToContent: "Перейти к основному содержимому",
    navigationLabel: "Основная навигация",
    languageLabel: "Выбор языка",
    home: "Обзор",
    catalog: "Каталог",
    graph: "Графы",
    routes: "Маршруты",
    methodology: "Методика",
    limitations: "Ограничения",
    downloads: "Данные",
    corrections: "Исправления",
    status: "Статус",
    repository: "Репозиторий",
    eyebrow: "Публичный исследовательский портал",
    heading: "История знаний вокруг модели AgroTool",
    summary:
      "Проверяемые каталоги, тематические маршруты и воспроизводимые графы исследователей — с явным разделением библиографических фактов, научных свидетельств и алгоритмических гипотез.",
    releaseTitle: "Текущий кандидат выпуска",
    releaseIntro:
      "Все числа ниже прочитаны из манифеста версионированного публичного экспорта.",
    snapshot: "Снимок данных",
    records: "Записи",
    works: "Публикации",
    persons: "Персоны",
    sources: "Источники",
    groups: "Группы и версии",
    group_versions: "Версии групп",
    historical_stages: "Исторические этапы",
    topics: "Темы",
    organizations: "Организации",
    verifiedOnly:
      "По умолчанию показаны только персоны с подтверждённой идентичностью.",
    provisionalNotice:
      "Предварительная идентичность. Эту запись нельзя трактовать как подтверждённый профиль исследователя.",
    catalogueHeading: "Каталоги выпуска",
    catalogueIntro:
      "Каждая запись имеет стабильный идентификатор и доступна без выполнения JavaScript.",
    openCatalogue: "Открыть каталог",
    previous: "Назад",
    next: "Далее",
    page: "Страница",
    of: "из",
    details: "Подробности",
    originalTitle: "Оригинальное название",
    russianTranslation: "Перевод на русский",
    translationStatus: "Статус перевода",
    fallbackNotice:
      "Текст отсутствует на выбранном языке; показан русский оригинал (fallback_ru).",
    identifiers: "Идентификаторы и статус",
    relatedRecords: "Связанные записи",
    evidenceStatus: "Статусы доказательств",
    externalLinks: "Внешние ссылки",
    reportCorrection: "Сообщить об исправлении для этой записи",
    methodHeading: "Методика и воспроизводимость",
    methodIntro:
      "Публичный выпуск строится детерминированно из приватного канонического корпуса и блокируется при нарушении схем, приватности, лицензий, происхождения или ссылочной целостности.",
    limitationsHeading: "Ограничения интерпретации",
    limitationsIntro:
      "Сетевая близость и центральность не измеряют научное качество, руководство или вклад. Алгоритмические сообщества — рабочие гипотезы, а не автоматически установленные научные школы.",
    downloadsHeading: "Скачать и проверить данные",
    downloadsIntro:
      "JSON, CSV, GraphML, схемы, контрольные суммы и сведения о происхождении публикуются как единый неизменяемый выпуск.",
    correctionsHeading: "Исправления и обратная связь",
    correctionsIntro:
      "Публичное обращение не меняет данные автоматически: оно проходит проверку в приватном каноническом корпусе и может войти только в следующий выпуск.",
    statusHeading: "Состояние выпуска",
    statusIntro:
      "Это кандидат выпуска. Поле public_commit заполняется только вторым публичным коммитом после фиксации неизменяемого payload.",
    noValue: "Не указано",
  },
  en: {
    languageName: "English",
    pageTitle: "AgroTool Knowledge Portal",
    skipToContent: "Skip to main content",
    navigationLabel: "Primary navigation",
    languageLabel: "Language selector",
    home: "Overview",
    catalog: "Catalogues",
    graph: "Graphs",
    routes: "Routes",
    methodology: "Methodology",
    limitations: "Limitations",
    downloads: "Data",
    corrections: "Corrections",
    status: "Status",
    repository: "Repository",
    eyebrow: "Public research portal",
    heading: "The history of knowledge around the AgroTool model",
    summary:
      "Auditable catalogues, thematic routes, and reproducible researcher graphs, with bibliographic facts, scientific evidence, and algorithmic hypotheses kept distinct.",
    releaseTitle: "Current release candidate",
    releaseIntro:
      "Every count below is read from the versioned public export manifest.",
    snapshot: "Data snapshot",
    records: "Records",
    works: "Works",
    persons: "People",
    sources: "Sources",
    groups: "Groups and versions",
    group_versions: "Group versions",
    historical_stages: "Historical stages",
    topics: "Topics",
    organizations: "Organizations",
    verifiedOnly: "Only people with verified identities are shown by default.",
    provisionalNotice:
      "Provisional identity. This record must not be treated as a verified researcher profile.",
    catalogueHeading: "Release catalogues",
    catalogueIntro:
      "Every record has a stable identifier and remains accessible without JavaScript.",
    openCatalogue: "Open catalogue",
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    details: "Details",
    originalTitle: "Original title",
    russianTranslation: "Russian translation",
    translationStatus: "Translation status",
    fallbackNotice:
      "No text is available in this language; the Russian source is shown (fallback_ru).",
    identifiers: "Identifiers and status",
    relatedRecords: "Related records",
    evidenceStatus: "Evidence statuses",
    externalLinks: "External links",
    reportCorrection: "Report a correction for this record",
    methodHeading: "Methodology and reproducibility",
    methodIntro:
      "The public release is built deterministically from the private canonical corpus and fails closed on schema, privacy, licensing, provenance, or referential-integrity violations.",
    limitationsHeading: "Interpretation limitations",
    limitationsIntro:
      "Network proximity and centrality do not measure scientific quality, leadership, or contribution. Algorithmic communities are working hypotheses, not automatically established scientific schools.",
    downloadsHeading: "Download and verify the data",
    downloadsIntro:
      "JSON, CSV, GraphML, schemas, checksums, and provenance metadata are published as one immutable release.",
    correctionsHeading: "Corrections and feedback",
    correctionsIntro:
      "A public report never changes data automatically. It is reviewed in the private canonical corpus and can enter only a later release.",
    statusHeading: "Release status",
    statusIntro:
      "This is a release candidate. public_commit is populated only in the second public commit after the immutable payload is fixed.",
    noValue: "Not provided",
  },
  es: {
    languageName: "Español",
    pageTitle: "Portal de conocimiento de AgroTool",
    skipToContent: "Ir al contenido principal",
    navigationLabel: "Navegación principal",
    languageLabel: "Selector de idioma",
    home: "Resumen",
    catalog: "Catálogos",
    graph: "Grafos",
    routes: "Rutas",
    methodology: "Metodología",
    limitations: "Limitaciones",
    downloads: "Datos",
    corrections: "Correcciones",
    status: "Estado",
    repository: "Repositorio",
    eyebrow: "Portal público de investigación",
    heading: "La historia del conocimiento en torno al modelo AgroTool",
    summary:
      "Catálogos auditables, rutas temáticas y grafos reproducibles, manteniendo separados los hechos bibliográficos, la evidencia científica y las hipótesis algorítmicas.",
    releaseTitle: "Candidato de versión actual",
    releaseIntro:
      "Todas las cifras proceden del manifiesto de la exportación pública versionada.",
    snapshot: "Instantánea de datos",
    records: "Registros",
    works: "Publicaciones",
    persons: "Personas",
    sources: "Fuentes",
    groups: "Grupos y versiones",
    group_versions: "Versiones de grupos",
    historical_stages: "Etapas históricas",
    topics: "Temas",
    organizations: "Organizaciones",
    verifiedOnly: "Por defecto solo se muestran identidades verificadas.",
    provisionalNotice:
      "Identidad provisional. Este registro no constituye un perfil verificado.",
    catalogueHeading: "Catálogos de la versión",
    catalogueIntro:
      "Cada registro tiene un identificador estable y funciona sin JavaScript.",
    openCatalogue: "Abrir catálogo",
    previous: "Anterior",
    next: "Siguiente",
    page: "Página",
    of: "de",
    details: "Detalles",
    originalTitle: "Título original",
    russianTranslation: "Traducción al ruso",
    translationStatus: "Estado de traducción",
    fallbackNotice:
      "No hay texto en este idioma; se muestra la fuente rusa (fallback_ru).",
    identifiers: "Identificadores y estado",
    relatedRecords: "Registros relacionados",
    evidenceStatus: "Estados de evidencia",
    externalLinks: "Enlaces externos",
    reportCorrection: "Comunicar una corrección para este registro",
    methodHeading: "Metodología y reproducibilidad",
    methodIntro:
      "La versión pública se genera de forma determinista y falla de forma cerrada ante infracciones de esquema, privacidad, licencia, procedencia o integridad referencial.",
    limitationsHeading: "Limitaciones de interpretación",
    limitationsIntro:
      "La proximidad y la centralidad no miden calidad, liderazgo ni contribución científica. Las comunidades algorítmicas son hipótesis de trabajo, no escuelas científicas establecidas.",
    downloadsHeading: "Descargar y verificar los datos",
    downloadsIntro:
      "JSON, CSV, GraphML, esquemas, sumas de comprobación y procedencia forman una versión inmutable.",
    correctionsHeading: "Correcciones y comentarios",
    correctionsIntro:
      "Un aviso público nunca modifica los datos automáticamente; se revisa en el corpus canónico privado y solo puede entrar en una versión posterior.",
    statusHeading: "Estado de la versión",
    statusIntro:
      "Este es un candidato. public_commit se completa solo en el segundo commit público tras fijar la carga inmutable.",
    noValue: "No indicado",
  },
  "zh-Hans": {
    languageName: "简体中文",
    pageTitle: "AgroTool 知识门户",
    skipToContent: "跳转到主要内容",
    navigationLabel: "主导航",
    languageLabel: "语言选择",
    home: "概览",
    catalog: "目录",
    graph: "图谱",
    routes: "路线",
    methodology: "方法",
    limitations: "局限",
    downloads: "数据",
    corrections: "更正",
    status: "状态",
    repository: "代码仓库",
    eyebrow: "公共研究门户",
    heading: "AgroTool 模型相关知识的发展历史",
    summary:
      "可审计目录、主题路线和可复现研究者图谱，明确区分书目事实、科学证据与算法假设。",
    releaseTitle: "当前候选版本",
    releaseIntro: "以下数量均直接读取自带版本的公共导出清单。",
    snapshot: "数据快照",
    records: "记录",
    works: "出版物",
    persons: "人物",
    sources: "来源",
    groups: "群组及版本",
    group_versions: "群组版本",
    historical_stages: "历史阶段",
    topics: "主题",
    organizations: "机构",
    verifiedOnly: "默认仅显示身份已验证的人物。",
    provisionalNotice: "身份为暂定状态，不得将此记录视为已验证的研究者档案。",
    catalogueHeading: "版本目录",
    catalogueIntro: "每条记录都有稳定标识符，无需 JavaScript 即可访问。",
    openCatalogue: "打开目录",
    previous: "上一页",
    next: "下一页",
    page: "第",
    of: "页，共",
    details: "详情",
    originalTitle: "原标题",
    russianTranslation: "俄语译名",
    translationStatus: "翻译状态",
    fallbackNotice: "所选语言无文本；显示俄语原文（fallback_ru）。",
    identifiers: "标识符与状态",
    relatedRecords: "相关记录",
    evidenceStatus: "证据状态",
    externalLinks: "外部链接",
    reportCorrection: "报告此记录的更正",
    methodHeading: "方法与可复现性",
    methodIntro:
      "公共版本由私有规范语料库确定性生成；模式、隐私、许可、来源或引用完整性检查失败时禁止发布。",
    limitationsHeading: "解释局限",
    limitationsIntro:
      "网络邻近度和中心性不衡量科学质量、领导力或贡献。算法社区是工作假设，并非自动成立的科学学派。",
    downloadsHeading: "下载并验证数据",
    downloadsIntro:
      "JSON、CSV、GraphML、模式、校验和与来源元数据作为一个不可变版本发布。",
    correctionsHeading: "更正与反馈",
    correctionsIntro:
      "公开报告不会自动修改数据；它在私有规范语料库中审核，只能进入后续版本。",
    statusHeading: "版本状态",
    statusIntro:
      "这是候选版本。固定不可变载荷后，仅在第二个公共提交中填写 public_commit。",
    noValue: "未提供",
  },
};

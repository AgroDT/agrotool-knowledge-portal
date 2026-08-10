import type { Locale } from "./config";

type Labels = Record<Locale, string>;

const labels: Record<string, Labels> = {
  // Relation layers and model lines.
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

  // Public epistemic and lifecycle statuses.
  active: { ru: "Активно", en: "Active", es: "Activo", "zh-Hans": "有效" },
  archived: {
    ru: "Архивировано",
    en: "Archived",
    es: "Archivado",
    "zh-Hans": "已归档",
  },
  included: {
    ru: "Включено",
    en: "Included",
    es: "Incluido",
    "zh-Hans": "已纳入",
  },
  undetermined: {
    ru: "Не определено",
    en: "Undetermined",
    es: "No determinado",
    "zh-Hans": "未确定",
  },
  needs_expert_review: {
    ru: "Нужна экспертная проверка",
    en: "Expert review needed",
    es: "Requiere revisión experta",
    "zh-Hans": "需要专家审核",
  },
  accessible: {
    ru: "Доступно",
    en: "Accessible",
    es: "Accesible",
    "zh-Hans": "可访问",
  },
  metadata_only: {
    ru: "Только метаданные",
    en: "Metadata only",
    es: "Solo metadatos",
    "zh-Hans": "仅元数据",
  },
  local_fulltext_verified: {
    ru: "Локальный полный текст проверен",
    en: "Local full text verified",
    es: "Texto completo local verificado",
    "zh-Hans": "本地全文已核验",
  },
  metadata_or_citation_only: {
    ru: "Только метаданные или цитирование",
    en: "Metadata or citation only",
    es: "Solo metadatos o cita",
    "zh-Hans": "仅元数据或引文",
  },
  partial_or_abstract: {
    ru: "Фрагмент или аннотация",
    en: "Partial text or abstract",
    es: "Texto parcial o resumen",
    "zh-Hans": "部分文本或摘要",
  },
  remote_fulltext_verified: {
    ru: "Удалённый полный текст проверен",
    en: "Remote full text verified",
    es: "Texto completo remoto verificado",
    "zh-Hans": "远程全文已核验",
  },
  confirmed: {
    ru: "Подтверждено",
    en: "Confirmed",
    es: "Confirmado",
    "zh-Hans": "已确认",
  },
  search_boundary: {
    ru: "Достигнута граница поиска",
    en: "Search boundary reached",
    es: "Límite de búsqueda alcanzado",
    "zh-Hans": "已达到检索边界",
  },
  body_verified: {
    ru: "Текст проверен",
    en: "Body verified",
    es: "Texto verificado",
    "zh-Hans": "正文已核验",
  },
  metadata_verified: {
    ru: "Метаданные проверены",
    en: "Metadata verified",
    es: "Metadatos verificados",
    "zh-Hans": "元数据已核验",
  },
  needs_review: {
    ru: "Нужна проверка",
    en: "Review needed",
    es: "Requiere revisión",
    "zh-Hans": "需要审核",
  },
  verified: {
    ru: "Подтверждено",
    en: "Verified",
    es: "Verificado",
    "zh-Hans": "已核验",
  },
  provisional: {
    ru: "Предварительно",
    en: "Provisional",
    es: "Provisional",
    "zh-Hans": "暂定",
  },
  probable: {
    ru: "Вероятно",
    en: "Probable",
    es: "Probable",
    "zh-Hans": "可能",
  },
  source_asserted: {
    ru: "Утверждается источником",
    en: "Source-asserted",
    es: "Afirmado por la fuente",
    "zh-Hans": "来源陈述",
  },
  source: {
    ru: "Текст источника",
    en: "Source text",
    es: "Texto de la fuente",
    "zh-Hans": "来源文本",
  },
  reviewed: {
    ru: "Проверено",
    en: "Reviewed",
    es: "Revisado",
    "zh-Hans": "已审核",
  },
  approved: {
    ru: "Утверждено",
    en: "Approved",
    es: "Aprobado",
    "zh-Hans": "已批准",
  },
  machine_draft: {
    ru: "Машинный черновик",
    en: "Machine draft",
    es: "Borrador automático",
    "zh-Hans": "机器草稿",
  },
  fallback_ru: {
    ru: "Fallback на русский",
    en: "Russian fallback",
    es: "Texto alternativo en ruso",
    "zh-Hans": "俄语回退",
  },
  algorithmic: {
    ru: "Алгоритмически определено",
    en: "Algorithmic",
    es: "Algorítmico",
    "zh-Hans": "算法生成",
  },
  curated: {
    ru: "Кураторская разметка",
    en: "Curated",
    es: "Curado",
    "zh-Hans": "人工整理",
  },
  passed: {
    ru: "Проверка пройдена",
    en: "Passed",
    es: "Aprobado",
    "zh-Hans": "已通过",
  },
  evidence_supported: {
    ru: "Поддержано свидетельствами",
    en: "Evidence-supported",
    es: "Respaldado por evidencia",
    "zh-Hans": "有证据支持",
  },
  working_hypothesis: {
    ru: "Рабочая гипотеза",
    en: "Working hypothesis",
    es: "Hipótesis de trabajo",
    "zh-Hans": "工作假设",
  },
  last_known: {
    ru: "Последнее известное состояние",
    en: "Last known state",
    es: "Último estado conocido",
    "zh-Hans": "最后已知状态",
  },
  conflict: {
    ru: "Конфликт свидетельств",
    en: "Evidence conflict",
    es: "Conflicto de evidencias",
    "zh-Hans": "证据冲突",
  },
  unknown: {
    ru: "Неизвестно",
    en: "Unknown",
    es: "Desconocido",
    "zh-Hans": "未知",
  },

  // Evidence and resolver vocabulary.
  "1_indirect": {
    ru: "1 — косвенная связь",
    en: "1 — indirect",
    es: "1 — indirecta",
    "zh-Hans": "1 — 间接",
  },
  "2_strong": {
    ru: "2 — сильная связь",
    en: "2 — strong",
    es: "2 — fuerte",
    "zh-Hans": "2 — 强",
  },
  "3_explicit": {
    ru: "3 — явная связь",
    en: "3 — explicit",
    es: "3 — explícita",
    "zh-Hans": "3 — 明确",
  },
  bibliographic_authorship: {
    ru: "Библиографическое авторство",
    en: "Bibliographic authorship",
    es: "Autoría bibliográfica",
    "zh-Hans": "书目作者关系",
  },
  academic_supervision: {
    ru: "Научное руководство",
    en: "Academic supervision",
    es: "Supervisión académica",
    "zh-Hans": "学术指导",
  },
  component_definition: {
    ru: "Определение компонента",
    en: "Component definition",
    es: "Definición del componente",
    "zh-Hans": "组件定义",
  },
  data_component_mapping: {
    ru: "Связь компонента с данными",
    en: "Data-component mapping",
    es: "Vinculación componente-datos",
    "zh-Hans": "数据组件映射",
  },
  scientific_model_component_mapping: {
    ru: "Связь компонента с научной моделью",
    en: "Scientific-model component mapping",
    es: "Vinculación con el modelo científico",
    "zh-Hans": "科学模型组件映射",
  },
  software_component_mapping: {
    ru: "Связь компонента с ПО",
    en: "Software-component mapping",
    es: "Vinculación componente-software",
    "zh-Hans": "软件组件映射",
  },
  validation_component_mapping: {
    ru: "Связь компонента с валидацией",
    en: "Validation-component mapping",
    es: "Vinculación componente-validación",
    "zh-Hans": "验证组件映射",
  },
  historical_evidence_event: {
    ru: "Историческое событие со свидетельством",
    en: "Historical evidence event",
    es: "Evento histórico con evidencia",
    "zh-Hans": "历史证据事件",
  },
  documentation_status: {
    ru: "Статус документированности",
    en: "Documentation status",
    es: "Estado de documentación",
    "zh-Hans": "文档状态",
  },
  announced: {
    ru: "Объявлено",
    en: "Announced",
    es: "Anunciado",
    "zh-Hans": "已宣布",
  },
  described: {
    ru: "Описано",
    en: "Described",
    es: "Descrito",
    "zh-Hans": "已描述",
  },
  reported: {
    ru: "Упоминается в источнике",
    en: "Reported",
    es: "Reportado",
    "zh-Hans": "已有报告",
  },
  bibliographic_signal: {
    ru: "Библиографический сигнал",
    en: "Bibliographic signal",
    es: "Señal bibliográfica",
    "zh-Hans": "书目信号",
  },
  bibliographic_signal_data: {
    ru: "Библиографический сигнал о данных",
    en: "Bibliographic data signal",
    es: "Señal bibliográfica de datos",
    "zh-Hans": "数据书目信号",
  },
  bibliographic_signal_validation: {
    ru: "Библиографический сигнал о валидации",
    en: "Bibliographic validation signal",
    es: "Señal bibliográfica de validación",
    "zh-Hans": "验证书目信号",
  },
  terminology_signal: {
    ru: "Терминологический сигнал",
    en: "Terminology signal",
    es: "Señal terminológica",
    "zh-Hans": "术语信号",
  },
  external_record: {
    ru: "Внешняя запись",
    en: "External record",
    es: "Registro externo",
    "zh-Hans": "外部记录",
  },
  coverage_gap_candidate: {
    ru: "Кандидат пробела покрытия",
    en: "Coverage-gap candidate",
    es: "Candidato de vacío de cobertura",
    "zh-Hans": "覆盖空白候选",
  },

  // Community and organization vocabulary.
  algorithmic_collaboration_community: {
    ru: "Алгоритмический кандидат сообщества сотрудничества",
    en: "Algorithmic collaboration-community candidate",
    es: "Candidato algorítmico de comunidad de colaboración",
    "zh-Hans": "算法协作群体候选",
  },
  algorithmic_candidate: {
    ru: "Алгоритмический кандидат",
    en: "Algorithmic candidate",
    es: "Candidato algorítmico",
    "zh-Hans": "算法候选",
  },
  research_organization: {
    ru: "Исследовательская организация",
    en: "Research organization",
    es: "Organización de investigación",
    "zh-Hans": "研究机构",
  },
  person: { ru: "Персона", en: "Person", es: "Persona", "zh-Hans": "人物" },
  work: {
    ru: "Публикация",
    en: "Publication",
    es: "Publicación",
    "zh-Hans": "出版物",
  },
  topic: { ru: "Тема", en: "Topic", es: "Tema", "zh-Hans": "主题" },
  organization: {
    ru: "Организация",
    en: "Organization",
    es: "Organización",
    "zh-Hans": "机构",
  },
  group: { ru: "Группа", en: "Group", es: "Grupo", "zh-Hans": "群组" },
  group_version: {
    ru: "Версия группы",
    en: "Group version",
    es: "Versión del grupo",
    "zh-Hans": "群组版本",
  },
  authored: {
    ru: "Автор публикации",
    en: "Authored",
    es: "Autoría",
    "zh-Hans": "著作",
  },
  coauthored_with: {
    ru: "Соавторство",
    en: "Coauthored with",
    es: "Coautoría",
    "zh-Hans": "共同著作",
  },
  affiliated_with: {
    ru: "Связан с организацией",
    en: "Affiliated with",
    es: "Afiliado a",
    "zh-Hans": "隶属于",
  },
  member_of_group_version: {
    ru: "Участник версии группы",
    en: "Member of group version",
    es: "Miembro de la versión del grupo",
    "zh-Hans": "群组版本成员",
  },
  same_project_as: {
    ru: "Тот же проект",
    en: "Same project as",
    es: "Mismo proyecto",
    "zh-Hans": "同一项目",
  },
  supervised_by: {
    ru: "Научное руководство",
    en: "Supervised by",
    es: "Supervisado por",
    "zh-Hans": "受指导于",
  },
  version_of_group: {
    ru: "Версия группы",
    en: "Version of group",
    es: "Versión del grupo",
    "zh-Hans": "群组版本",
  },
  worked_on_component: {
    ru: "Работа над компонентом",
    en: "Worked on component",
    es: "Trabajo en el componente",
    "zh-Hans": "参与组件工作",
  },
  person_person: {
    ru: "Связи между персонами",
    en: "Person-to-person relations",
    es: "Relaciones entre personas",
    "zh-Hans": "人物间关系",
  },
  person_work: {
    ru: "Персоны и публикации",
    en: "People and publications",
    es: "Personas y publicaciones",
    "zh-Hans": "人物与出版物",
  },
  person_component: {
    ru: "Персоны и компоненты",
    en: "People and components",
    es: "Personas y componentes",
    "zh-Hans": "人物与组件",
  },
  person_organization: {
    ru: "Персоны и организации",
    en: "People and organizations",
    es: "Personas y organizaciones",
    "zh-Hans": "人物与机构",
  },
  high: { ru: "Высокая", en: "High", es: "Alta", "zh-Hans": "高" },
  medium: { ru: "Средняя", en: "Medium", es: "Media", "zh-Hans": "中" },
  low: { ru: "Низкая", en: "Low", es: "Baja", "zh-Hans": "低" },

  // Filter-field labels.
  screening_status: {
    ru: "Статус отбора",
    en: "Screening status",
    es: "Estado de selección",
    "zh-Hans": "筛选状态",
  },
  relevance_status: {
    ru: "Релевантность",
    en: "Relevance status",
    es: "Estado de relevancia",
    "zh-Hans": "相关性状态",
  },
  body_status: {
    ru: "Доступность текста",
    en: "Body status",
    es: "Estado del texto",
    "zh-Hans": "正文状态",
  },
  doi_status: {
    ru: "Статус DOI",
    en: "DOI status",
    es: "Estado del DOI",
    "zh-Hans": "DOI 状态",
  },
  access_status: {
    ru: "Статус доступа",
    en: "Access status",
    es: "Estado de acceso",
    "zh-Hans": "访问状态",
  },
  verification_status: {
    ru: "Статус проверки",
    en: "Verification status",
    es: "Estado de verificación",
    "zh-Hans": "核验状态",
  },

  // Historical change types.
  data_change: {
    ru: "Изменение данных",
    en: "Data change",
    es: "Cambio de datos",
    "zh-Hans": "数据变更",
  },
  multi_line_change: {
    ru: "Изменение нескольких линий",
    en: "Multi-line change",
    es: "Cambio en varias líneas",
    "zh-Hans": "多线变更",
  },
  scientific_model_change: {
    ru: "Изменение научной модели",
    en: "Scientific-model change",
    es: "Cambio del modelo científico",
    "zh-Hans": "科学模型变更",
  },
  software_release_change: {
    ru: "Изменение выпуска ПО",
    en: "Software-release change",
    es: "Cambio de versión de software",
    "zh-Hans": "软件发布变更",
  },
  validation_change: {
    ru: "Изменение валидации",
    en: "Validation change",
    es: "Cambio de validación",
    "zh-Hans": "验证变更",
  },

  // Source classes.
  author_repository: {
    ru: "Авторский репозиторий",
    en: "Author repository",
    es: "Repositorio del autor",
    "zh-Hans": "作者仓库",
  },
  authoritative_metadata: {
    ru: "Авторитетные метаданные",
    en: "Authoritative metadata",
    es: "Metadatos autorizados",
    "zh-Hans": "权威元数据",
  },
  primary: {
    ru: "Первичный источник",
    en: "Primary source",
    es: "Fuente primaria",
    "zh-Hans": "一手来源",
  },
  bibliographic_registry: {
    ru: "Библиографический реестр",
    en: "Bibliographic registry",
    es: "Registro bibliográfico",
    "zh-Hans": "书目登记库",
  },
  conference_archive: {
    ru: "Архив конференции",
    en: "Conference archive",
    es: "Archivo de conferencia",
    "zh-Hans": "会议档案",
  },
  institutional: {
    ru: "Институциональный источник",
    en: "Institutional source",
    es: "Fuente institucional",
    "zh-Hans": "机构来源",
  },
  library_catalog: {
    ru: "Библиотечный каталог",
    en: "Library catalogue",
    es: "Catálogo de biblioteca",
    "zh-Hans": "图书馆目录",
  },
  other: {
    ru: "Другой источник",
    en: "Other source",
    es: "Otra fuente",
    "zh-Hans": "其他来源",
  },
  publisher: {
    ru: "Издатель",
    en: "Publisher",
    es: "Editorial",
    "zh-Hans": "出版商",
  },
  secondary: {
    ru: "Вторичный источник",
    en: "Secondary source",
    es: "Fuente secundaria",
    "zh-Hans": "二手来源",
  },
  web_archive: {
    ru: "Веб-архив",
    en: "Web archive",
    es: "Archivo web",
    "zh-Hans": "网页档案",
  },

  // Publication types present in the public v3 package.
  bachelor_thesis: {
    ru: "Бакалаврская работа",
    en: "Bachelor thesis",
    es: "Tesis de grado",
    "zh-Hans": "学士论文",
  },
  book: { ru: "Книга", en: "Book", es: "Libro", "zh-Hans": "图书" },
  book_chapter: {
    ru: "Глава книги",
    en: "Book chapter",
    es: "Capítulo de libro",
    "zh-Hans": "书籍章节",
  },
  conference_abstract: {
    ru: "Тезисы конференции",
    en: "Conference abstract",
    es: "Resumen de conferencia",
    "zh-Hans": "会议摘要",
  },
  conference_chapter: {
    ru: "Глава сборника конференции",
    en: "Conference chapter",
    es: "Capítulo de actas",
    "zh-Hans": "会议文集章节",
  },
  conference_or_collection_paper: {
    ru: "Статья в сборнике или материалах конференции",
    en: "Conference or collection paper",
    es: "Artículo de conferencia o colección",
    "zh-Hans": "会议或文集论文",
  },
  conference_paper: {
    ru: "Доклад конференции",
    en: "Conference paper",
    es: "Artículo de conferencia",
    "zh-Hans": "会议论文",
  },
  conference_poster_abstract: {
    ru: "Аннотация постера конференции",
    en: "Conference poster abstract",
    es: "Resumen de póster",
    "zh-Hans": "会议海报摘要",
  },
  conference_presentation: {
    ru: "Презентация конференции",
    en: "Conference presentation",
    es: "Presentación de conferencia",
    "zh-Hans": "会议演示",
  },
  conference_proceedings: {
    ru: "Материалы конференции",
    en: "Conference proceedings",
    es: "Actas de conferencia",
    "zh-Hans": "会议论文集",
  },
  deposited_report: {
    ru: "Депонированный отчёт",
    en: "Deposited report",
    es: "Informe depositado",
    "zh-Hans": "存档报告",
  },
  dissertation: {
    ru: "Диссертация",
    en: "Dissertation",
    es: "Disertación",
    "zh-Hans": "学位论文",
  },
  dissertation_abstract: {
    ru: "Автореферат диссертации",
    en: "Dissertation abstract",
    es: "Resumen de disertación",
    "zh-Hans": "学位论文摘要",
  },
  edited_book: {
    ru: "Книга под редакцией",
    en: "Edited book",
    es: "Libro editado",
    "zh-Hans": "编著",
  },
  edited_monograph: {
    ru: "Монография под редакцией",
    en: "Edited monograph",
    es: "Monografía editada",
    "zh-Hans": "编纂专著",
  },
  journal_article: {
    ru: "Статья в журнале",
    en: "Journal article",
    es: "Artículo de revista",
    "zh-Hans": "期刊论文",
  },
  lecture_notes: {
    ru: "Конспект лекций",
    en: "Lecture notes",
    es: "Apuntes de clase",
    "zh-Hans": "讲义",
  },
  monograph: {
    ru: "Монография",
    en: "Monograph",
    es: "Monografía",
    "zh-Hans": "专著",
  },
  patent: { ru: "Патент", en: "Patent", es: "Patente", "zh-Hans": "专利" },
  report: { ru: "Отчёт", en: "Report", es: "Informe", "zh-Hans": "报告" },
  report_chapter: {
    ru: "Раздел отчёта",
    en: "Report chapter",
    es: "Capítulo de informe",
    "zh-Hans": "报告章节",
  },
  research_report: {
    ru: "Исследовательский отчёт",
    en: "Research report",
    es: "Informe de investigación",
    "zh-Hans": "研究报告",
  },
  review_article: {
    ru: "Обзорная статья",
    en: "Review article",
    es: "Artículo de revisión",
    "zh-Hans": "综述论文",
  },
  software_manual: {
    ru: "Руководство по ПО",
    en: "Software manual",
    es: "Manual de software",
    "zh-Hans": "软件手册",
  },
  software_record: {
    ru: "Запись о ПО",
    en: "Software record",
    es: "Registro de software",
    "zh-Hans": "软件记录",
  },
  teaching_manual: {
    ru: "Учебное пособие",
    en: "Teaching manual",
    es: "Manual docente",
    "zh-Hans": "教学手册",
  },
  technical_manual: {
    ru: "Техническое руководство",
    en: "Technical manual",
    es: "Manual técnico",
    "zh-Hans": "技术手册",
  },
  technical_report: {
    ru: "Технический отчёт",
    en: "Technical report",
    es: "Informe técnico",
    "zh-Hans": "技术报告",
  },
  technical_standard: {
    ru: "Технический стандарт",
    en: "Technical standard",
    es: "Norma técnica",
    "zh-Hans": "技术标准",
  },
  thesis: {
    ru: "Выпускная работа",
    en: "Thesis",
    es: "Tesis",
    "zh-Hans": "论文",
  },
  tutorial: {
    ru: "Учебное руководство",
    en: "Tutorial",
    es: "Tutorial",
    "zh-Hans": "教程",
  },
};

/**
 * Present a public enum as interface copy. Unknown future values remain
 * readable but are not silently treated as approved translations.
 */
export function humanLabel(value: string, locale: Locale): string {
  return (
    labels[value]?.[locale] ??
    value
      .replaceAll("_", " ")
      .replace(/^./u, (letter) => letter.toLocaleUpperCase(locale))
  );
}

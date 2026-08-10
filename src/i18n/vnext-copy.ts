import type { Locale } from "./config";

type VNextCopy = {
  map: string;
  mapIntro: string;
  components: string;
  evidence: string;
  community: string;
  openWork: string;
  synthetic: string;
  syntheticLong: string;
  preview: string;
  previewLong: string;
  stable: string;
  stableLong: string;
  alternateViews: string;
  viewPurpose: string;
  openComponent: string;
  fourLines: string;
  unknown: string;
  lastKnown: string;
  conflict: string;
  sourceEvidence: string;
  noEvidence: string;
  versionContext: string;
  contextUnavailable: string;
  rawEventLedger: string;
  rawEventLedgerIntro: string;
  resolutionReason: string;
  capturedAt: string;
  notReadiness: string;
  archived: string;
  homeTitle: string;
  homeIntro: string;
  questionRoutesTitle: string;
  questionRoutesIntro: string;
  noMaturityTitle: string;
  noMaturityText: string;
  methodology: string;
  evidenceIntro: string;
  publicationsTitle: string;
  publicationTranslationNote: string;
  publicationCard: string;
  evidenceSearchTitle: string;
  evidenceSearchIntro: string;
  evidenceSearchLabel: string;
  search: string;
  records: string;
  publicSource: string;
  noMatches: string;
  communityIntro: string;
  verifiedPeople: string;
  provisionalExcluded: string;
  groupsNoPrimary: string;
  evidencedRoles: string;
  noRole: string;
  noMembership: string;
  networkMetrics: string;
  networkMetricsWarning: string;
  metricFilters: string;
  noMetrics: string;
  nameVariants: string;
  fullCard: string;
  notRankingTitle: string;
  notRankingText: string;
  limitations: string;
  openWorkIntro: string;
  issueSnapshots: string;
  issueEmptyTitle: string;
  issueEmptyText: string;
  issueScope: string;
  componentsLabel: string;
  openIssue: string;
  activeGaps: string;
  componentContext: string;
  archiveIntro: string;
  archiveEmpty: string;
  snapshotNotLive: string;
  status: string;
  changed: string;
  reason: string;
  replacement: string;
  mappingsTitle: string;
  rolesTitle: string;
  groupPredecessors: string;
  groupSuccessors: string;
  noGroupPredecessors: string;
  noGroupSuccessors: string;
  algorithmParameters: string;
  algorithmRuns: string;
  algorithms: string;
  implementation: string;
  seedsAndResolutions: string;
  thresholds: string;
  inputFingerprint: string;
  algorithmParametersUnavailable: string;
  publicEvidence: string;
  invalidView: string;
  development: string;
  developmentIntro: string;
  evidencedStages: string;
  affectedLines: string;
  period: string;
  workingHypothesis: string;
  questions: string[];
};

export const vnextCopy: Record<Locale, VNextCopy> = {
  ru: {
    map: "Карта модели",
    mapIntro:
      "Несколько версионированных представлений связывают научную модель, программную реализацию, данные и валидацию, не выдавая одно из них за единственно истинную структуру.",
    components: "Компоненты",
    evidence: "Поиск и доказательства",
    community: "Люди и рабочие группы",
    openWork: "Открытые направления",
    synthetic: "Синтетический v3-прототип",
    syntheticLong:
      "Все записи этой сборки созданы для проверки контракта и интерфейса. Они не описывают реальное состояние AgroTool.",
    preview: "Кандидат публичного выпуска",
    previewLong:
      "Эта сборка использует проверенный allowlist-срез канонического корпуса. Она предназначена для проверки перед публикацией и ещё не является текущим стабильным выпуском.",
    stable: "Публичный выпуск v3",
    stableLong:
      "Это текущий стабильный публичный выпуск allowlist-данных AgroTool. Ограничения доказательности и перевода остаются частью манифеста выпуска.",
    alternateViews: "Представление карты",
    viewPurpose: "Назначение и ограничения",
    openComponent: "Открыть компонент",
    fourLines: "Четыре независимые линии состояния",
    unknown: "Неизвестно: применимое свидетельство отсутствует",
    lastKnown: "Последнее известное состояние",
    conflict: "Есть противоречащие применимые свидетельства",
    sourceEvidence: "Проверить основание",
    noEvidence: "Портал не делает отрицательного вывода из отсутствия записи.",
    versionContext: "Контекст версии",
    contextUnavailable:
      "Контекст целевой версии отсутствует в allowlist-пакете. Состояние не вычисляется только по дате.",
    rawEventLedger: "Журнал исходных событий",
    rawEventLedgerIntro:
      "Полный журнал отделён от вычисленного состояния. При отсутствии контекста версии ни одно событие не выбирается только по дате.",
    resolutionReason: "Причина результата",
    capturedAt: "Снимок получен",
    notReadiness:
      "Открытый issue или кандидат пробела — сигнал для исследования, а не оценка готовности задачи или приглашение новичку.",
    archived: "Архив жизненного цикла",
    homeTitle: "Карта модели, состояния и доказательств",
    homeIntro:
      "Публичный маршрут от компонента и исследовательского вопроса к применимому состоянию, публикации, человеку или открытой работе.",
    questionRoutesTitle: "Пять проверяемых пользовательских маршрутов",
    questionRoutesIntro:
      "Главная начинается с задачи пользователя; экспертный граф остаётся отдельным инструментом, а не обязательным входом.",
    noMaturityTitle: "Нет единого maturity score",
    noMaturityText:
      "Научная модель, software, данные и валидация имеют разные иерархии свидетельств. «Неизвестно» не превращается в «не реализовано», а конфликт не скрывается выбором одной записи.",
    methodology: "Методика",
    evidenceIntro:
      "Поиск возвращает исходное утверждение, его тип, субъект, источник и locator. Он не генерирует новый научный вывод.",
    publicationsTitle: "Публикации в снимке",
    publicationTranslationNote:
      "Перевод показан отдельно и не заменяет оригинальное название.",
    publicationCard: "Карточка публикации",
    evidenceSearchTitle: "Найти основание утверждения",
    evidenceSearchIntro:
      "Без JavaScript доступны первая страница реестра и пять подготовленных маршрутов вопросов; произвольный поиск — progressive enhancement.",
    evidenceSearchLabel: "Термин, ID, тип утверждения или источник",
    search: "Найти",
    records: "записей",
    publicSource: "Открыть публичный источник",
    noMatches:
      "Совпадений нет. Измените запрос или откройте подготовленный маршрут вопроса.",
    communityIntro:
      "Портал показывает только подтверждённые связи из снимка корпуса. Порядок авторов, сетевые метрики и членство в группе не превращаются в утверждение о лидерстве.",
    verifiedPeople: "Подтверждённые персоны и роли",
    provisionalExcluded:
      "provisional-записей исключено из этого представления; они доступны в отдельном каталоге с предупреждением.",
    groupsNoPrimary: "Группы (без primary)",
    evidencedRoles: "Подтверждённые роли",
    noRole: "Применимое утверждение о роли отсутствует.",
    noMembership: "Подтверждённое членство в группе отсутствует.",
    networkMetrics: "Описательные сетевые метрики",
    networkMetricsWarning:
      "Эти значения описывают только указанную проекцию и фильтры. Они не измеряют научное качество, вклад, руководство или лидерство и не образуют рейтинг.",
    metricFilters: "Фильтры вычисления",
    noMetrics:
      "В этом публичном снимке для персоны нет опубликованных сетевых метрик.",
    nameVariants: "Допустимые варианты имени",
    fullCard: "Полная карточка",
    notRankingTitle: "Не рейтинг и не биография",
    notRankingText:
      "Профили не дополняются внешним биографическим поиском. Несколько групп сохраняются как равноправные связи; «главная группа» и «руководитель» не вычисляются.",
    limitations: "Ограничения",
    openWorkIntro:
      "Два разных сигнала помогают увидеть, где продолжить исследование: зафиксированные GitHub Issues и воспроизводимые кандидаты пробелов. Ни один сигнал сам по себе не доказывает научную пустоту.",
    issueSnapshots: "Зафиксированные Issues",
    issueEmptyTitle: "В этом снимке нет записей Issues",
    issueEmptyText:
      "Это означает только нулевое число allowlisted issue_snapshots в текущем неизменяемом выпуске. Портал не делает live-запрос к GitHub и не утверждает, что открытых Issues сейчас нет.",
    issueScope: "Область снимка",
    componentsLabel: "Компоненты",
    openIssue: "Открыть исходный issue",
    activeGaps: "Активные кандидаты пробелов",
    componentContext: "Контекст компонента",
    archiveIntro:
      "Отклонённый или закрытый сигнал сохраняется, чтобы следующий выпуск объяснял изменение состояния.",
    archiveEmpty:
      "В текущем выпуске нет архивированных кандидатов. Это нулевое состояние выпуска, а не подтверждение отсутствия закрытых направлений вне снимка.",
    snapshotNotLive:
      "Статус относится только к captured_at; текущий статус GitHub не проверяется.",
    status: "Статус",
    changed: "Изменён",
    reason: "Причина",
    replacement: "Замена",
    mappingsTitle: "Связи с реализациями и темами",
    rolesTitle: "Подтверждённые роли",
    groupPredecessors: "Группы-предшественники",
    groupSuccessors: "Группы-продолжатели",
    noGroupPredecessors:
      "В этом публичном снимке связи с группами-предшественниками не зафиксированы; это не доказывает их отсутствие.",
    noGroupSuccessors:
      "В этом публичном снимке связи с группами-продолжателями не зафиксированы; это не доказывает их отсутствие.",
    algorithmParameters: "Параметры воспроизводимого алгоритма",
    algorithmRuns: "Запуски",
    algorithms: "Алгоритмы",
    implementation: "Реализация",
    seedsAndResolutions: "Seed и resolution",
    thresholds: "Пороги core / periphery",
    inputFingerprint: "Версия и входной отпечаток",
    algorithmParametersUnavailable:
      "Параметры указанных запусков отсутствуют в публичных graph-артефактах этого выпуска; портал их не восстанавливает.",
    publicEvidence: "Публичное основание",
    invalidView:
      "Запрошенное представление карты отсутствует в этом выпуске. Показано представление по умолчанию.",
    development: "Развитие AgroTool",
    developmentIntro:
      "Именованный этап появляется только как отдельное, ограниченное свидетельствами утверждение об изменении. Четыре линии не сливаются в одну историю.",
    evidencedStages: "Этапы с явным основанием",
    affectedLines: "Затронутые линии",
    period: "Период",
    workingHypothesis: "Рабочая гипотеза",
    questions: [
      "Как развивался AgroTool и какие подтверждённые этапы изменили модель?",
      "Каково текущее состояние компонента по четырём независимым линиям?",
      "Какие методы используются и какие публикации это подтверждают?",
      "Кто внёс подтверждённый вклад и с какими группами связан?",
      "Какие направления и открытые работы существуют сейчас?",
    ],
  },
  en: {
    map: "Model map",
    mapIntro:
      "Versioned views connect the scientific model, software, data, and validation without presenting one structure as the only true ontology.",
    components: "Components",
    evidence: "Search and evidence",
    community: "People and working groups",
    openWork: "Open directions",
    synthetic: "Synthetic v3 prototype",
    syntheticLong:
      "Every record in this build exists to test the contract and interface. It does not describe the real AgroTool.",
    preview: "Public release candidate",
    previewLong:
      "This build uses a validated allowlist slice of the canonical corpus. It is provided for pre-publication review and is not yet the current stable release.",
    stable: "Public v3 release",
    stableLong:
      "This is the current stable public AgroTool allowlist release. Evidence and translation limitations remain part of the release manifest.",
    alternateViews: "Map view",
    viewPurpose: "Purpose and limitations",
    openComponent: "Open component",
    fourLines: "Four independent state lines",
    unknown: "Unknown: no applicable evidence is present",
    lastKnown: "Latest known state",
    conflict: "Applicable evidence conflicts",
    sourceEvidence: "Inspect evidence",
    noEvidence: "The portal makes no negative claim from a missing record.",
    versionContext: "Version context",
    contextUnavailable:
      "The allowlist package has no target-version context. State is not resolved from date alone.",
    rawEventLedger: "Source-event ledger",
    rawEventLedgerIntro:
      "The complete ledger is separate from resolved state. Without a version context, no event is selected by date alone.",
    resolutionReason: "Resolution reason",
    capturedAt: "Captured at",
    notReadiness:
      "An open issue or gap candidate is a research signal, not a readiness assessment or a newcomer invitation.",
    archived: "Lifecycle archive",
    homeTitle: "A map of the model, state, and evidence",
    homeIntro:
      "A public route from a component or research question to an applicable state, publication, person, or open work item.",
    questionRoutesTitle: "Five testable user routes",
    questionRoutesIntro:
      "The home page starts with the user's question; the expert graph remains a separate tool, not a required entry point.",
    noMaturityTitle: "There is no single maturity score",
    noMaturityText:
      "The scientific model, software, data, and validation have distinct evidence hierarchies. Unknown does not become not implemented, and conflicting records are not silently collapsed.",
    methodology: "Methodology",
    evidenceIntro:
      "Search returns the source claim, claim type, subject, source, and locator. It does not generate a new scientific conclusion.",
    publicationsTitle: "Publications in this snapshot",
    publicationTranslationNote:
      "A translation is displayed separately and never replaces the original title.",
    publicationCard: "Publication record",
    evidenceSearchTitle: "Find the basis for a claim",
    evidenceSearchIntro:
      "Without JavaScript, the first registry page and five prepared question routes remain available; arbitrary search is progressive enhancement.",
    evidenceSearchLabel: "Term, ID, claim type, or source",
    search: "Search",
    records: "records",
    publicSource: "Open public source",
    noMatches:
      "No matches. Change the query or open a prepared question route.",
    communityIntro:
      "The portal shows only evidenced relationships from the corpus snapshot. Author order, network metrics, and group membership do not become leadership claims.",
    verifiedPeople: "Verified people and roles",
    provisionalExcluded:
      "provisional records are excluded from this view and remain available in a separately warned catalogue.",
    groupsNoPrimary: "Groups (no primary group)",
    evidencedRoles: "Evidenced roles",
    noRole: "No applicable role claim is present.",
    noMembership: "No evidenced group membership is present.",
    networkMetrics: "Descriptive network metrics",
    networkMetricsWarning:
      "These values describe only the stated projection and filters. They do not measure scientific quality, contribution, supervision or leadership and do not form a ranking.",
    metricFilters: "Computation filters",
    noMetrics:
      "This public snapshot contains no published network metric for this person.",
    nameVariants: "Recorded name variants",
    fullCard: "Full record",
    notRankingTitle: "Neither a ranking nor a biography",
    notRankingText:
      "Profiles are not expanded through external biography searches. Multiple groups remain equal relationships; no primary group or leader is inferred.",
    limitations: "Limitations",
    openWorkIntro:
      "Two distinct signals show where research may continue: captured GitHub Issues and reproducible gap candidates. Neither signal alone proves a scientific void.",
    issueSnapshots: "Captured Issues",
    issueEmptyTitle: "This snapshot contains no Issue records",
    issueEmptyText:
      "This means only that the current immutable release has zero allowlisted issue_snapshots. The portal does not query GitHub live and does not claim that no Issues are open now.",
    issueScope: "Snapshot scope",
    componentsLabel: "Components",
    openIssue: "Open source issue",
    activeGaps: "Active gap candidates",
    componentContext: "Component context",
    archiveIntro:
      "Rejected or closed signals are retained so the next release can explain the state change.",
    archiveEmpty:
      "This release has no archived candidates. This is a release-level zero state, not proof that no directions were closed outside the snapshot.",
    snapshotNotLive:
      "The status applies only at captured_at; the current GitHub state is not checked.",
    status: "Status",
    changed: "Changed",
    reason: "Reason",
    replacement: "Replacement",
    mappingsTitle: "Links to implementations and topics",
    rolesTitle: "Evidenced roles",
    groupPredecessors: "Predecessor groups",
    groupSuccessors: "Successor groups",
    noGroupPredecessors:
      "This public snapshot records no predecessor-group links; it does not prove that none exist.",
    noGroupSuccessors:
      "This public snapshot records no successor-group links; it does not prove that none exist.",
    algorithmParameters: "Reproducible algorithm parameters",
    algorithmRuns: "Runs",
    algorithms: "Algorithms",
    implementation: "Implementation",
    seedsAndResolutions: "Seeds and resolutions",
    thresholds: "Core / periphery thresholds",
    inputFingerprint: "Version and input fingerprint",
    algorithmParametersUnavailable:
      "Parameters for the listed runs are absent from this release's public graph artifacts; the portal does not reconstruct them.",
    publicEvidence: "Public evidence",
    invalidView:
      "The requested map view is absent from this release. The default view is shown.",
    development: "AgroTool development",
    developmentIntro:
      "A named stage appears only as a separate, evidence-bounded change claim. The four lines are not collapsed into a single history.",
    evidencedStages: "Stages with explicit evidence",
    affectedLines: "Affected lines",
    period: "Period",
    workingHypothesis: "Working hypothesis",
    questions: [
      "How did AgroTool develop and which evidenced stages changed it?",
      "What is the current component state across four independent lines?",
      "Which methods are used and which publications support them?",
      "Who made an evidenced contribution and which groups are connected?",
      "Which directions and open work exist now?",
    ],
  },
  es: {
    map: "Mapa del modelo",
    mapIntro:
      "Las vistas versionadas conectan el modelo científico, el software, los datos y la validación sin declarar una ontología única.",
    components: "Componentes",
    evidence: "Búsqueda y evidencia",
    community: "Personas y grupos de trabajo",
    openWork: "Direcciones abiertas",
    synthetic: "Prototipo v3 sintético",
    syntheticLong:
      "Todos los registros sirven para probar el contrato y la interfaz; no describen AgroTool real.",
    preview: "Candidato de publicación pública",
    previewLong:
      "Esta compilación utiliza un subconjunto allowlist validado del corpus canónico. Está destinada a revisión previa y aún no es la versión estable actual.",
    stable: "Versión pública v3",
    stableLong:
      "Esta es la versión pública estable actual del allowlist de AgroTool. Las limitaciones de evidencia y traducción forman parte del manifiesto.",
    alternateViews: "Vista del mapa",
    viewPurpose: "Propósito y limitaciones",
    openComponent: "Abrir componente",
    fourLines: "Cuatro líneas de estado independientes",
    unknown: "Desconocido: no hay evidencia aplicable",
    lastKnown: "Último estado conocido",
    conflict: "La evidencia aplicable es contradictoria",
    sourceEvidence: "Examinar evidencia",
    noEvidence: "El portal no infiere una negación de un registro ausente.",
    versionContext: "Contexto de versión",
    contextUnavailable:
      "El paquete allowlist no contiene el contexto de versión objetivo. El estado no se resuelve solo por fecha.",
    rawEventLedger: "Registro de eventos fuente",
    rawEventLedgerIntro:
      "El registro completo se separa del estado resuelto. Sin contexto de versión, ningún evento se selecciona solo por fecha.",
    resolutionReason: "Motivo de la resolución",
    capturedAt: "Capturado el",
    notReadiness:
      "Un issue abierto o candidato a vacío es una señal, no una evaluación de preparación ni una invitación.",
    archived: "Archivo del ciclo de vida",
    homeTitle: "Mapa del modelo, estado y evidencia",
    homeIntro:
      "Una ruta pública desde un componente o pregunta de investigación hasta un estado aplicable, publicación, persona o trabajo abierto.",
    questionRoutesTitle: "Cinco rutas de usuario verificables",
    questionRoutesIntro:
      "La portada comienza con la pregunta del usuario; el grafo experto es una herramienta separada, no una entrada obligatoria.",
    noMaturityTitle: "No existe una única puntuación de madurez",
    noMaturityText:
      "El modelo científico, el software, los datos y la validación tienen jerarquías de evidencia distintas. Desconocido no significa no implementado y los conflictos no se ocultan.",
    methodology: "Metodología",
    evidenceIntro:
      "La búsqueda devuelve la afirmación original, su tipo, sujeto, fuente y localizador. No genera una conclusión científica nueva.",
    publicationsTitle: "Publicaciones de esta instantánea",
    publicationTranslationNote:
      "La traducción se muestra por separado y nunca reemplaza el título original.",
    publicationCard: "Ficha de publicación",
    evidenceSearchTitle: "Encontrar la base de una afirmación",
    evidenceSearchIntro:
      "Sin JavaScript están disponibles la primera página del registro y cinco rutas de preguntas preparadas; la búsqueda libre es una mejora progresiva.",
    evidenceSearchLabel: "Término, ID, tipo de afirmación o fuente",
    search: "Buscar",
    records: "registros",
    publicSource: "Abrir fuente pública",
    noMatches:
      "No hay coincidencias. Cambie la consulta o abra una ruta de pregunta preparada.",
    communityIntro:
      "El portal muestra solo relaciones documentadas de la instantánea. El orden de autoría, las métricas de red y la pertenencia a grupos no implican liderazgo.",
    verifiedPeople: "Personas y roles verificados",
    provisionalExcluded:
      "registros provisionales se excluyen de esta vista y están en un catálogo separado con advertencia.",
    groupsNoPrimary: "Grupos (sin grupo principal)",
    evidencedRoles: "Roles documentados",
    noRole: "No existe una afirmación de rol aplicable.",
    noMembership: "No existe una pertenencia a grupo demostrada.",
    networkMetrics: "Métricas descriptivas de red",
    networkMetricsWarning:
      "Estos valores describen solo la proyección y los filtros indicados. No miden calidad científica, contribución, supervisión o liderazgo ni forman una clasificación.",
    metricFilters: "Filtros de cálculo",
    noMetrics:
      "Esta instantánea pública no contiene métricas de red publicadas para esta persona.",
    nameVariants: "Variantes de nombre registradas",
    fullCard: "Ficha completa",
    notRankingTitle: "Ni clasificación ni biografía",
    notRankingText:
      "Los perfiles no se amplían con búsquedas biográficas externas. Los grupos múltiples son relaciones equivalentes; no se infiere un grupo principal ni un líder.",
    limitations: "Limitaciones",
    openWorkIntro:
      "Dos señales distintas indican dónde continuar: Issues de GitHub capturados y candidatos reproducibles de vacíos. Ninguna señal demuestra por sí sola un vacío científico.",
    issueSnapshots: "Issues capturados",
    issueEmptyTitle: "Este snapshot no contiene registros de Issues",
    issueEmptyText:
      "Esto solo significa que la versión inmutable actual tiene cero issue_snapshots allowlisted. El portal no consulta GitHub en vivo ni afirma que no haya Issues abiertos ahora.",
    issueScope: "Alcance del snapshot",
    componentsLabel: "Componentes",
    openIssue: "Abrir issue original",
    activeGaps: "Candidatos activos de vacíos",
    componentContext: "Contexto del componente",
    archiveIntro:
      "Las señales rechazadas o cerradas se conservan para explicar el cambio de estado en la siguiente versión.",
    archiveEmpty:
      "Esta versión no contiene candidatos archivados. Es un estado cero de la versión, no una prueba de que no se cerraron direcciones fuera del snapshot.",
    snapshotNotLive:
      "El estado solo corresponde a captured_at; no se comprueba el estado actual de GitHub.",
    status: "Estado",
    changed: "Modificado",
    reason: "Motivo",
    replacement: "Reemplazo",
    mappingsTitle: "Vínculos con implementaciones y temas",
    rolesTitle: "Roles documentados",
    groupPredecessors: "Grupos predecesores",
    groupSuccessors: "Grupos sucesores",
    noGroupPredecessors:
      "Esta instantánea pública no registra vínculos con grupos predecesores; no demuestra que no existan.",
    noGroupSuccessors:
      "Esta instantánea pública no registra vínculos con grupos sucesores; no demuestra que no existan.",
    algorithmParameters: "Parámetros reproducibles del algoritmo",
    algorithmRuns: "Ejecuciones",
    algorithms: "Algoritmos",
    implementation: "Implementación",
    seedsAndResolutions: "Semillas y resoluciones",
    thresholds: "Umbrales de núcleo / periferia",
    inputFingerprint: "Versión y huella de entrada",
    algorithmParametersUnavailable:
      "Los parámetros de las ejecuciones indicadas no están en los artefactos públicos del grafo de esta versión; el portal no los reconstruye.",
    publicEvidence: "Evidencia pública",
    invalidView:
      "La vista de mapa solicitada no existe en esta versión. Se muestra la vista predeterminada.",
    development: "Desarrollo de AgroTool",
    developmentIntro:
      "Una etapa nombrada aparece solo como una afirmación de cambio separada y limitada por evidencia. Las cuatro líneas no se fusionan en una sola historia.",
    evidencedStages: "Etapas con evidencia explícita",
    affectedLines: "Líneas afectadas",
    period: "Período",
    workingHypothesis: "Hipótesis de trabajo",
    questions: [
      "¿Cómo se desarrolló AgroTool y qué etapas documentadas lo cambiaron?",
      "¿Cuál es el estado actual del componente en cuatro líneas?",
      "¿Qué métodos se usan y qué publicaciones los respaldan?",
      "¿Quién hizo una contribución documentada y qué grupos se relacionan?",
      "¿Qué direcciones y trabajos abiertos existen ahora?",
    ],
  },
  "zh-Hans": {
    map: "模型地图",
    mapIntro:
      "版本化视图连接科学模型、软件、数据和验证，但不把一种结构宣称为唯一真实本体。",
    components: "组件",
    evidence: "检索与证据",
    community: "人员与工作组",
    openWork: "开放方向",
    synthetic: "合成 v3 原型",
    syntheticLong: "本构建中的记录仅用于测试契约和界面，不描述真实 AgroTool。",
    preview: "公开发布候选版",
    previewLong:
      "此构建使用经过验证的规范语料库 allowlist 切片，用于发布前审查，尚不是当前稳定版本。",
    stable: "公开 v3 版本",
    stableLong:
      "这是当前稳定的 AgroTool 公开 allowlist 版本。证据和翻译限制仍记录在发布清单中。",
    alternateViews: "地图视图",
    viewPurpose: "用途与限制",
    openComponent: "打开组件",
    fourLines: "四条独立状态线",
    unknown: "未知：没有适用证据",
    lastKnown: "最后已知状态",
    conflict: "适用证据存在冲突",
    sourceEvidence: "查看证据",
    noEvidence: "门户不会从缺失记录推导否定结论。",
    versionContext: "版本上下文",
    contextUnavailable:
      "allowlist 数据包中没有目标版本上下文。门户不会仅按日期解析状态。",
    rawEventLedger: "源事件记录",
    rawEventLedgerIntro:
      "完整事件记录与解析后的状态分开显示。没有版本上下文时，不会仅按日期选择事件。",
    resolutionReason: "解析原因",
    capturedAt: "捕获时间",
    notReadiness: "开放 issue 或空白候选只是研究信号，不代表任务准备度或邀请。",
    archived: "生命周期档案",
    homeTitle: "模型、状态与证据地图",
    homeIntro:
      "从组件或研究问题出发，连接适用状态、出版物、人员或开放工作的公共路径。",
    questionRoutesTitle: "五条可验证的用户路径",
    questionRoutesIntro:
      "首页从用户问题出发；专家图谱是独立工具，而不是必经入口。",
    noMaturityTitle: "不存在单一成熟度评分",
    noMaturityText:
      "科学模型、软件、数据和验证各有独立的证据层级。未知不等于未实现，冲突记录也不会被静默合并。",
    methodology: "方法",
    evidenceIntro:
      "检索返回原始主张、类型、主体、来源和定位信息，不生成新的科学结论。",
    publicationsTitle: "本快照中的出版物",
    publicationTranslationNote: "译文单独显示，绝不替代原始标题。",
    publicationCard: "出版物记录",
    evidenceSearchTitle: "查找主张的依据",
    evidenceSearchIntro:
      "无 JavaScript 时仍可访问登记表首页和五个预设问题路线；自由检索属于渐进增强。",
    evidenceSearchLabel: "术语、ID、主张类型或来源",
    search: "检索",
    records: "条记录",
    publicSource: "打开公共来源",
    noMatches: "没有匹配项。请更改查询或打开预设问题路线。",
    communityIntro:
      "门户仅显示语料快照中有证据的关系。作者顺序、网络指标和群组成员身份不构成领导关系主张。",
    verifiedPeople: "已核实人员与角色",
    provisionalExcluded:
      "条临时记录未在此视图显示，可在带警告的独立目录中查看。",
    groupsNoPrimary: "群组（无主要群组）",
    evidencedRoles: "有证据的角色",
    noRole: "没有适用的角色主张。",
    noMembership: "没有有证据支持的群组成员关系。",
    networkMetrics: "描述性网络指标",
    networkMetricsWarning:
      "这些数值仅描述所列图投影与筛选条件，不衡量科研质量、贡献、指导或领导力，也不构成排名。",
    metricFilters: "计算筛选条件",
    noMetrics: "此公共快照没有该人物的已发布网络指标。",
    nameVariants: "已记录的姓名变体",
    fullCard: "完整记录",
    notRankingTitle: "既非排名，也非传记",
    notRankingText:
      "档案不会通过外部传记检索扩充。多个群组保持平等关系；不会推断主要群组或负责人。",
    limitations: "局限性",
    openWorkIntro:
      "两类独立信号提示可继续研究之处：已捕获的 GitHub Issues 和可复现的空白候选。任何一种都不能单独证明科学空白。",
    issueSnapshots: "已捕获的 Issues",
    issueEmptyTitle: "此快照不包含 Issue 记录",
    issueEmptyText:
      "这只表示当前不可变版本中的 allowlisted issue_snapshots 数量为零。门户不会实时查询 GitHub，也不声称现在没有开放的 Issues。",
    issueScope: "快照范围",
    componentsLabel: "组件",
    openIssue: "打开原始 issue",
    activeGaps: "活跃空白候选",
    componentContext: "组件上下文",
    archiveIntro: "被拒绝或关闭的信号仍会保留，以便下一版本解释状态变化。",
    archiveEmpty:
      "当前版本没有已归档候选项。这只是版本中的零状态，并不证明快照之外没有已关闭方向。",
    snapshotNotLive: "该状态仅对应 captured_at；门户不会检查 GitHub 当前状态。",
    status: "状态",
    changed: "变更时间",
    reason: "原因",
    replacement: "替代项",
    mappingsTitle: "与实现和主题的关联",
    rolesTitle: "有证据的角色",
    groupPredecessors: "前身群组",
    groupSuccessors: "后续群组",
    noGroupPredecessors: "此公共快照未记录前身群组关联；这并不证明其不存在。",
    noGroupSuccessors: "此公共快照未记录后续群组关联；这并不证明其不存在。",
    algorithmParameters: "可复现算法参数",
    algorithmRuns: "运行次数",
    algorithms: "算法",
    implementation: "实现",
    seedsAndResolutions: "随机种子与分辨率",
    thresholds: "核心 / 边缘阈值",
    inputFingerprint: "版本与输入指纹",
    algorithmParametersUnavailable:
      "本版本的公共图谱工件不含所列运行的参数；门户不会重建这些参数。",
    publicEvidence: "公共证据",
    invalidView: "请求的地图视图不在此版本中，现已显示默认视图。",
    development: "AgroTool 发展",
    developmentIntro:
      "命名阶段仅作为受证据边界约束的独立变更主张出现；四条状态线不会合并为单一历史。",
    evidencedStages: "有明确证据的阶段",
    affectedLines: "受影响的状态线",
    period: "时期",
    workingHypothesis: "工作假设",
    questions: [
      "AgroTool 如何发展，哪些有证据的阶段改变了模型？",
      "组件在四条独立状态线上的当前状态是什么？",
      "使用了哪些方法，哪些出版物提供支持？",
      "谁有可核查贡献，与哪些群组相关？",
      "当前有哪些方向和开放工作？",
    ],
  },
};

import type { Locale } from "./config";

type PageCopy = {
  searchTitle: string;
  searchThisRelease: string;
  searchQuery: string;
  searchIncludeProvisional: string;
  searchAction: string;
  searchNoScript: string;
  searchResults: string;
  provisionalTitle: string;
  explicitOptIn: string;
  workingHypothesis: string;
  memberships: string;
  graphProjection: string;
  routeCount: string;
  routeIntro: string;
  evidence: string;
  evidenceLayersHeading: string;
  evidenceLayersText: string;
  deterministicHeading: string;
  deterministicText: string;
  graphAnalysisHeading: string;
  graphAnalysisText: string;
  limitationItems: readonly string[];
  releaseWarnings: string;
  artifactInventory: string;
  artifactPath: string;
  artifactType: string;
  artifactBytes: string;
  dataDictionary: string;
  provenance: string;
  publicationCorrection: string;
  personCorrection: string;
  relationGroupCorrection: string;
  translationCorrection: string;
  publicSafety: string;
  publicSafetyText: string;
  graphIntro: string;
  defaultGraph: string;
  graphModePerson: string;
  graphModeWork: string;
  graphModeComponent: string;
  graphModeOrganization: string;
  graphVersioned: string;
  graphStableUrl: string;
  graphWarning: string;
  staticAlternative: string;
  staticCaption: string;
  downloadPng: string;
  downloadGraphMl: string;
  downloadJson: string;
  downloadFilteredSvg: string;
  downloadFilteredPng: string;
  includePeripheral: string;
  applyShareable: string;
  graphFilters: string;
  graphMode: string;
  graphLayers: string;
  graphIdentity: string;
  graphStage: string;
  graphCustomPeriod: string;
  graphFrom: string;
  graphTo: string;
  graphTimeline: string;
  graphTimelineHint: string;
  graphGroup: string;
  graphGroupStatus: string;
  graphMembershipStatus: string;
  graphTopics: string;
  graphRelationTypes: string;
  graphOrganizations: string;
  graphEvidenceLevel: string;
  graphWorks: string;
  graphIdsHint: string;
  resetFilters: string;
  allValues: string;
  allPeriod: string;
  verifiedOnly: string;
  provisionalOptIn: string;
  selectNode: string;
  visibleNodes: string;
  visibleEdges: string;
  selectedNodes: string;
  coreOnly: string;
  coreAndPeripheral: string;
  loadGraph: string;
  loading: string;
  graphLoaded: string;
  graphNavigation: string;
  graphNavigationHelp: string;
  graphFindNode: string;
  graphFind: string;
  graphZoomIn: string;
  graphZoomOut: string;
  graphFit: string;
  graphFocusSelection: string;
  graphShowAll: string;
  graphClearSelection: string;
  graphNodeDetails: string;
  graphConnections: string;
  graphRelations: string;
  graphOpenEntity: string;
  graphNodeNotFound: string;
  graphLegend: string;
  graphNodeTypes: string;
  graphMembershipOutline: string;
  graphMembershipCoreSegment: string;
  graphMembershipPeripheralSegment: string;
  accessibleTable: string;
  graphNodeSummary: string;
  accessibleRelationTable: string;
  graphEdgeSummary: string;
  sourceNode: string;
  targetNode: string;
  relationDirection: string;
  directed: string;
  undirected: string;
  relationStatus: string;
  relationConfidence: string;
  relationPeriod: string;
  relationEvidence: string;
  relationSources: string;
  relationDerivation: string;
  id: string;
  entityType: string;
  label: string;
  groupVersions: string;
  position: string;
  peripheral: string;
  organizationTimeWarning: string;
  communityRuns: string;
  notApplicable: string;
  graphUnavailable: string;
};

export const pageCopy: Record<Locale, PageCopy> = {
  ru: {
    searchTitle: "Поиск",
    searchThisRelease: "Поиск по этому выпуску",
    searchQuery: "Запрос",
    searchIncludeProvisional:
      "Включить предварительные идентичности и алгоритмические кандидаты",
    searchAction: "Найти",
    searchNoScript:
      "Для поиска нужен JavaScript. Полный каталог остаётся доступен без него.",
    searchResults: "результатов",
    provisionalTitle: "Предварительные идентичности",
    explicitOptIn: "Явное включение",
    workingHypothesis: "Рабочая гипотеза",
    memberships: "членств",
    graphProjection: "Проекция графа",
    routeCount: "маршрутов",
    routeIntro:
      "Версионированные маршруты по свидетельствам выпуска. Каждый шаг ссылается на те же стабильные сущности, что каталоги и графы.",
    evidence: "Свидетельства",
    evidenceLayersHeading: "Слои свидетельств",
    evidenceLayersText:
      "A_CORE, B_COMPONENT, C_ECOSYSTEM и D_CONTEXT — независимые слои охвата. Релевантность, наличие полного текста, разрешение DOI, доступ, статус идентичности и экспертная проверка остаются отдельными утверждениями.",
    deterministicHeading: "Детерминированный выпуск",
    deterministicText:
      "Стабильная сортировка, закреплённые версии схем и алгоритмов, заданные seed, хеши артефактов и fail-closed валидация обеспечивают воспроизводимость. Выпуск не содержит сырые приватные файлы или полные внутренние карточки свидетельств.",
    graphAnalysisHeading: "Анализ графа",
    graphAnalysisText:
      "Вес соавторства равен сумме 2/(n×(n−1)) по совместным работам. Чувствительность сообществ оценивается по фиксированным алгоритмам, разрешениям и seed; браузер не пересчитывает сообщества.",
    limitationItems: [
      "Граница поиска DOI или сбой провайдера не доказывают отсутствие DOI.",
      "Доступ только к метаданным не означает отсутствия полного текста в другом месте.",
      "Порядок авторов не доказывает вклад, руководство или научное наставничество.",
      "Персона может входить в несколько групп; принудительной основной группы нет.",
      "Отсутствующие переводы являются предупреждениями и показываются со статусом fallback.",
      "Центральность — описательная сетевая метрика, её нельзя использовать для рейтингов исследователей.",
      "Текущий выпуск визуализирует соавторство, авторство, работу над компонентами и принадлежность к организациям. Связи руководства и общего проекта присутствуют в person_relations, но пока не входят в графовые проекции.",
    ],
    releaseWarnings: "Предупреждения выпуска",
    artifactInventory: "Реестр артефактов",
    artifactPath: "Путь",
    artifactType: "Тип",
    artifactBytes: "Байты",
    dataDictionary: "Словарь данных",
    provenance: "Происхождение и воспроизводимость",
    publicationCorrection: "Исправление публикации",
    personCorrection: "Исправление персоны",
    relationGroupCorrection: "Исправление связи или группы",
    translationCorrection: "Исправление перевода",
    publicSafety: "Безопасность публичного обращения",
    publicSafetyText:
      "Не прикладывайте приватные файлы, закрытые полные тексты, контактные данные, учётные данные или личную переписку. Используйте только публичные ссылки и короткие цитаты, разрешённые лицензией.",
    graphIntro:
      "Четыре независимых режима используют заранее рассчитанные позиции и версионированные фильтры. Стабильный URL открывает таблицу, метаданные, файлы и необязательное интерактивное представление.",
    defaultGraph: "Открыть проекцию A+B с подтверждёнными идентичностями",
    graphModePerson: "Персона ↔ персона",
    graphModeWork: "Персона ↔ публикация",
    graphModeComponent: "Персона ↔ компонент",
    graphModeOrganization: "Персона ↔ организация",
    graphVersioned: "Версионированная проекция графа",
    graphStableUrl:
      "Этот URL фиксирует режим, слои свидетельств, политику идентичности, период, версию алгоритма и хеш входа.",
    graphWarning:
      "Сетевая центральность не измеряет научное качество, вклад, руководство или наставничество. Алгоритмические сообщества — рабочие гипотезы. Легенда перечисляет только фактические типы связей выбранной проекции.",
    staticAlternative: "Статическая альтернатива графа",
    staticCaption:
      "Статический SVG создан из того же выпуска, фильтров и заранее рассчитанных позиций; периферийные членства по умолчанию исключены.",
    downloadPng: "Скачать PNG",
    downloadGraphMl: "Скачать GraphML",
    downloadJson: "Скачать эту проекцию в JSON",
    downloadFilteredSvg: "Экспортировать текущий отфильтрованный SVG",
    downloadFilteredPng: "Экспортировать текущий отфильтрованный PNG",
    includePeripheral: "Включить периферийные членства (явный выбор)",
    applyShareable: "Применить и обновить общий URL",
    graphFilters: "Фильтры и воспроизводимый URL",
    graphMode: "Режим",
    graphLayers: "Слои",
    graphIdentity: "Статус идентичности",
    graphStage: "Опубликованная проекция периода",
    graphCustomPeriod: "Произвольный точный диапазон",
    graphFrom: "С года",
    graphTo: "По год",
    graphTimeline: "Быстрый выбор временного диапазона",
    graphTimelineHint:
      "Ползунки изменяют те же начальный и конечный годы. Для применения фильтра и обновления общего URL нажмите кнопку ниже.",
    graphGroup: "Версия группы",
    graphGroupStatus: "Статус группы",
    graphMembershipStatus: "Статус членства",
    graphTopics: "Темы или компоненты",
    graphRelationTypes: "Типы отношений",
    graphOrganizations: "Организации",
    graphEvidenceLevel: "Уровень доказательности",
    graphWorks: "Публикации",
    graphIdsHint: "Несколько стабильных ID разделяются запятыми.",
    resetFilters: "Сбросить фильтры",
    allValues: "Все",
    allPeriod: "Весь период выпуска",
    verifiedOnly: "Только подтверждённые",
    provisionalOptIn: "Подтверждённые и предварительные (явное включение)",
    selectNode: "Выбрать",
    visibleNodes: "видимых узлов",
    visibleEdges: "видимых связей",
    selectedNodes: "выбрано узлов",
    coreOnly:
      "Показаны только основные членства. Статический SVG использует этот режим.",
    coreAndPeripheral:
      "Показаны основные и периферийные членства. Явный выбор записан в URL.",
    loadGraph: "Загрузить интерактивный граф",
    loading: "Загрузка…",
    graphLoaded: "Интерактивный граф загружен",
    graphNavigation: "Навигация по интерактивному графу",
    graphNavigationHelp:
      "Найдите узел по названию или ID, выберите его и сфокусируйтесь на ближайших связях. В крупных графах подпись появляется при наведении или выборе. Перетаскивайте поле для панорамирования. На полотне: плюс и минус меняют масштаб, 0 показывает весь граф, F фокусирует выбор, Escape очищает выбор.",
    graphFindNode: "Найти узел по названию или ID",
    graphFind: "Найти и выбрать",
    graphZoomIn: "Увеличить",
    graphZoomOut: "Уменьшить",
    graphFit: "Показать весь граф",
    graphFocusSelection: "Показать выбор и соседей",
    graphShowAll: "Снять фокус",
    graphClearSelection: "Очистить выбор",
    graphNodeDetails: "Выбранный узел",
    graphConnections: "Видимые соседние связи",
    graphRelations: "Типы связей",
    graphOpenEntity: "Открыть карточку сущности",
    graphNodeNotFound: "Видимый узел с таким названием или ID не найден.",
    graphLegend: "Условные обозначения",
    graphNodeTypes: "Типы узлов",
    graphMembershipOutline:
      "Сегменты показывают множественное членство; точные версии групп перечислены в таблице.",
    graphMembershipCoreSegment: "Сплошной сегмент — основное членство.",
    graphMembershipPeripheralSegment:
      "Штриховой сегмент — периферийное членство.",
    accessibleTable: "Доступная таблица узлов",
    graphNodeSummary:
      "узлов; множественное членство сохранено, основная группа не назначается принудительно.",
    accessibleRelationTable: "Доступная таблица связей",
    graphEdgeSummary:
      "связей; направление, доказательства и происхождение указаны явно.",
    sourceNode: "Исходный узел",
    targetNode: "Целевой узел",
    relationDirection: "Направление",
    directed: "Направленная",
    undirected: "Ненаправленная",
    relationStatus: "Статус",
    relationConfidence: "Уверенность",
    relationPeriod: "Период",
    relationEvidence: "Evidence IDs",
    relationSources: "Source IDs",
    relationDerivation: "Метод и версия вывода",
    id: "ID",
    entityType: "Тип",
    label: "Название",
    groupVersions: "Версии групп",
    position: "Позиция",
    peripheral: "периферийные",
    organizationTimeWarning:
      "Принадлежность к организации взята из метаданных корпуса и не считается синхронизированной с выбранным периодом публикаций.",
    communityRuns: "запуски анализа сообществ",
    notApplicable: "не применимо",
    graphUnavailable: "Граф недоступен",
  },
  en: {
    searchTitle: "Search",
    searchThisRelease: "Search this release",
    searchQuery: "Query",
    searchIncludeProvisional:
      "Include provisional identities and algorithmic candidates",
    searchAction: "Search",
    searchNoScript:
      "Search requires JavaScript. The full catalogue remains available without it.",
    searchResults: "results",
    provisionalTitle: "Provisional identities",
    explicitOptIn: "Explicit opt-in",
    workingHypothesis: "Working hypothesis",
    memberships: "memberships",
    graphProjection: "Graph projection",
    routeCount: "routes",
    routeIntro:
      "Versioned, evidence-oriented paths through the release. Every step links to the same stable entities used by the catalogues and graphs.",
    evidence: "Evidence",
    evidenceLayersHeading: "Evidence layers",
    evidenceLayersText:
      "A_CORE, B_COMPONENT, C_ECOSYSTEM and D_CONTEXT are independent scope layers. Relevance, body/full-text status, DOI resolution, access resolution, identity status and expert review remain separate claims.",
    deterministicHeading: "Deterministic release",
    deterministicText:
      "Stable sorting, pinned schema and algorithm versions, configured seeds, artifact hashes and fail-closed validation make the result reproducible. The release contains no raw private files or unrestricted evidence cards.",
    graphAnalysisHeading: "Graph analysis",
    graphAnalysisText:
      "Co-author weight is the sum of 2/(n×(n−1)) over joint works. Community sensitivity is evaluated across fixed algorithms, resolutions and seeds; browser code does not recompute communities.",
    limitationItems: [
      "A DOI search boundary or provider failure is not proof that a DOI does not exist.",
      "Metadata-only access does not imply absence of a full text elsewhere.",
      "Author order is not evidence of contribution, supervision or leadership.",
      "A person can belong to multiple groups; no primary group is forced.",
      "Missing translations are warnings and display their fallback status.",
      "Centrality is descriptive and must not be used for researcher rankings.",
      "The current release visualizes co-authorship, authorship, component work and organization affiliation. Supervision and shared-project relations exist in person_relations but are not yet included in graph projections.",
    ],
    releaseWarnings: "Release warnings",
    artifactInventory: "Artifact inventory",
    artifactPath: "Path",
    artifactType: "Type",
    artifactBytes: "Bytes",
    dataDictionary: "Data dictionary",
    provenance: "Provenance and reproducibility",
    publicationCorrection: "Publication correction",
    personCorrection: "Person correction",
    relationGroupCorrection: "Relation or group correction",
    translationCorrection: "Translation correction",
    publicSafety: "Public safety",
    publicSafetyText:
      "Do not attach private files, restricted full texts, contact details, credentials or personal correspondence. Use only public links and short quotations permitted by their licence.",
    graphIntro:
      "Four independent graph modes use precomputed positions and versioned filters. A stable URL opens the table, metadata, files and optional interactive view.",
    defaultGraph: "Open the verified A+B projection",
    graphModePerson: "Person ↔ person",
    graphModeWork: "Person ↔ work",
    graphModeComponent: "Person ↔ component",
    graphModeOrganization: "Person ↔ organization",
    graphVersioned: "Versioned graph projection",
    graphStableUrl:
      "This URL fixes the mode, evidence layers, identity policy, period, algorithm version and input hash.",
    graphWarning:
      "Network centrality is not scientific quality, contribution, supervision or leadership. Algorithmic communities are working hypotheses. The legend lists only relation types actually present in the selected projection.",
    staticAlternative: "Static graph alternative",
    staticCaption:
      "The static SVG uses the same release, filters and precomputed positions; peripheral memberships are excluded by default.",
    downloadPng: "Download PNG",
    downloadGraphMl: "Download GraphML",
    downloadJson: "Download this projection as JSON",
    downloadFilteredSvg: "Export current filtered SVG",
    downloadFilteredPng: "Export current filtered PNG",
    includePeripheral: "Include peripheral memberships (explicit opt-in)",
    applyShareable: "Apply and update shareable URL",
    graphFilters: "Filters and reproducible URL",
    graphMode: "Mode",
    graphLayers: "Layers",
    graphIdentity: "Identity status",
    graphStage: "Published period projection",
    graphCustomPeriod: "Custom exact range",
    graphFrom: "From year",
    graphTo: "To year",
    graphTimeline: "Quick time-range selection",
    graphTimelineHint:
      "The sliders update the same start and end years. Use the button below to apply the filter and update the shareable URL.",
    graphGroup: "Group version",
    graphGroupStatus: "Group status",
    graphMembershipStatus: "Membership status",
    graphTopics: "Topics or components",
    graphRelationTypes: "Relation types",
    graphOrganizations: "Organizations",
    graphEvidenceLevel: "Evidence level",
    graphWorks: "Works",
    graphIdsHint: "Separate multiple stable IDs with commas.",
    resetFilters: "Reset filters",
    allValues: "All",
    allPeriod: "Full release period",
    verifiedOnly: "Verified only",
    provisionalOptIn: "Verified and provisional (explicit opt-in)",
    selectNode: "Select",
    visibleNodes: "visible nodes",
    visibleEdges: "visible edges",
    selectedNodes: "selected nodes",
    coreOnly: "Core memberships only. The static SVG uses this default.",
    coreAndPeripheral:
      "Core and peripheral memberships are visible. The URL records this explicit opt-in.",
    loadGraph: "Load interactive graph",
    loading: "Loading…",
    graphLoaded: "Interactive graph loaded",
    graphNavigation: "Interactive graph navigation",
    graphNavigationHelp:
      "Find a node by label or ID, select it, and focus on its immediate connections. In large graphs, labels appear on hover or selection. Drag the canvas to pan. On the canvas: plus and minus zoom, 0 fits the graph, F focuses the selection, and Escape clears it.",
    graphFindNode: "Find a node by label or ID",
    graphFind: "Find and select",
    graphZoomIn: "Zoom in",
    graphZoomOut: "Zoom out",
    graphFit: "Fit the full graph",
    graphFocusSelection: "Show selection and neighbours",
    graphShowAll: "Clear focus",
    graphClearSelection: "Clear selection",
    graphNodeDetails: "Selected node",
    graphConnections: "Visible adjacent connections",
    graphRelations: "Relation types",
    graphOpenEntity: "Open entity profile",
    graphNodeNotFound: "No visible node matches that label or ID.",
    graphLegend: "Legend",
    graphNodeTypes: "Node types",
    graphMembershipOutline:
      "Segments show multiple memberships; the table lists the exact group versions.",
    graphMembershipCoreSegment: "Solid segment: core membership.",
    graphMembershipPeripheralSegment: "Dashed segment: peripheral membership.",
    accessibleTable: "Accessible node table",
    graphNodeSummary:
      "nodes; multi-membership is preserved and no primary group is forced.",
    accessibleRelationTable: "Accessible relation table",
    graphEdgeSummary:
      "relations; direction, evidence, and provenance are explicit.",
    sourceNode: "Source node",
    targetNode: "Target node",
    relationDirection: "Direction",
    directed: "Directed",
    undirected: "Undirected",
    relationStatus: "Status",
    relationConfidence: "Confidence",
    relationPeriod: "Period",
    relationEvidence: "Evidence IDs",
    relationSources: "Source IDs",
    relationDerivation: "Derivation method and version",
    id: "ID",
    entityType: "Type",
    label: "Label",
    groupVersions: "Group versions",
    position: "Position",
    peripheral: "peripheral",
    organizationTimeWarning:
      "Organization affiliation is corpus metadata and is not assumed to be time-aligned with the selected publication period.",
    communityRuns: "community runs",
    notApplicable: "not applicable",
    graphUnavailable: "Graph unavailable",
  },
  es: {
    searchTitle: "Buscar",
    searchThisRelease: "Buscar en esta versión",
    searchQuery: "Consulta",
    searchIncludeProvisional:
      "Incluir identidades provisionales y candidatos algorítmicos",
    searchAction: "Buscar",
    searchNoScript:
      "La búsqueda requiere JavaScript. El catálogo completo sigue disponible sin él.",
    searchResults: "resultados",
    provisionalTitle: "Identidades provisionales",
    explicitOptIn: "Inclusión explícita",
    workingHypothesis: "Hipótesis de trabajo",
    memberships: "pertenencias",
    graphProjection: "Proyección del grafo",
    routeCount: "rutas",
    routeIntro:
      "Rutas versionadas orientadas a la evidencia. Cada paso enlaza las mismas entidades estables usadas por los catálogos y grafos.",
    evidence: "Evidencia",
    evidenceLayersHeading: "Capas de evidencia",
    evidenceLayersText:
      "A_CORE, B_COMPONENT, C_ECOSYSTEM y D_CONTEXT son capas de alcance independientes. Relevancia, texto completo, resolución de DOI, acceso, identidad y revisión experta siguen siendo afirmaciones separadas.",
    deterministicHeading: "Versión determinista",
    deterministicText:
      "La ordenación estable, versiones fijadas, semillas configuradas, hashes y validación fail-closed permiten reproducir el resultado. La versión no contiene archivos privados sin procesar ni fichas internas completas.",
    graphAnalysisHeading: "Análisis del grafo",
    graphAnalysisText:
      "El peso de coautoría es la suma de 2/(n×(n−1)) en los trabajos conjuntos. La sensibilidad de comunidades usa algoritmos, resoluciones y semillas fijos; el navegador no recalcula comunidades.",
    limitationItems: [
      "El límite de una búsqueda DOI o un fallo del proveedor no prueba que el DOI no exista.",
      "El acceso solo a metadatos no implica que no haya texto completo en otro lugar.",
      "El orden de autoría no demuestra contribución, supervisión ni liderazgo.",
      "Una persona puede pertenecer a varios grupos; no se fuerza un grupo principal.",
      "Las traducciones ausentes son advertencias y muestran su estado fallback.",
      "La centralidad es descriptiva y no debe usarse para clasificar investigadores.",
      "La versión actual visualiza coautoría, autoría, trabajo en componentes y afiliación institucional. Las relaciones de supervisión y proyecto común existen en person_relations, pero aún no forman parte de las proyecciones.",
    ],
    releaseWarnings: "Advertencias de la versión",
    artifactInventory: "Inventario de artefactos",
    artifactPath: "Ruta",
    artifactType: "Tipo",
    artifactBytes: "Bytes",
    dataDictionary: "Diccionario de datos",
    provenance: "Procedencia y reproducibilidad",
    publicationCorrection: "Corrección de publicación",
    personCorrection: "Corrección de persona",
    relationGroupCorrection: "Corrección de relación o grupo",
    translationCorrection: "Corrección de traducción",
    publicSafety: "Seguridad pública",
    publicSafetyText:
      "No adjunte archivos privados, textos completos restringidos, datos de contacto, credenciales ni correspondencia personal. Use solo enlaces públicos y citas breves permitidas por su licencia.",
    graphIntro:
      "Cuatro modos independientes usan posiciones precalculadas y filtros versionados. Una URL estable abre tabla, metadatos, archivos y una vista interactiva opcional.",
    defaultGraph: "Abrir la proyección A+B verificada",
    graphModePerson: "Persona ↔ persona",
    graphModeWork: "Persona ↔ publicación",
    graphModeComponent: "Persona ↔ componente",
    graphModeOrganization: "Persona ↔ organización",
    graphVersioned: "Proyección versionada del grafo",
    graphStableUrl:
      "Esta URL fija modo, capas de evidencia, política de identidad, periodo, versión del algoritmo y hash de entrada.",
    graphWarning:
      "La centralidad no mide calidad, contribución, supervisión ni liderazgo científicos. Las comunidades algorítmicas son hipótesis de trabajo. La leyenda enumera solo los tipos de relación presentes en la proyección elegida.",
    staticAlternative: "Alternativa estática del grafo",
    staticCaption:
      "El SVG estático usa la misma versión, filtros y posiciones; las pertenencias periféricas se excluyen por defecto.",
    downloadPng: "Descargar PNG",
    downloadGraphMl: "Descargar GraphML",
    downloadJson: "Descargar esta proyección en JSON",
    downloadFilteredSvg: "Exportar el SVG filtrado actual",
    downloadFilteredPng: "Exportar el PNG filtrado actual",
    includePeripheral: "Incluir pertenencias periféricas (elección explícita)",
    applyShareable: "Aplicar y actualizar la URL compartible",
    graphFilters: "Filtros y URL reproducible",
    graphMode: "Modo",
    graphLayers: "Capas",
    graphIdentity: "Estado de identidad",
    graphStage: "Proyección de periodo publicada",
    graphCustomPeriod: "Intervalo exacto personalizado",
    graphFrom: "Año inicial",
    graphTo: "Año final",
    graphTimeline: "Selección rápida del intervalo temporal",
    graphTimelineHint:
      "Los controles deslizantes actualizan los mismos años inicial y final. Use el botón inferior para aplicar el filtro y actualizar la URL compartible.",
    graphGroup: "Versión del grupo",
    graphGroupStatus: "Estado del grupo",
    graphMembershipStatus: "Estado de pertenencia",
    graphTopics: "Temas o componentes",
    graphRelationTypes: "Tipos de relación",
    graphOrganizations: "Organizaciones",
    graphEvidenceLevel: "Nivel de evidencia",
    graphWorks: "Publicaciones",
    graphIdsHint: "Separe varios ID estables con comas.",
    resetFilters: "Restablecer filtros",
    allValues: "Todos",
    allPeriod: "Periodo completo de la versión",
    verifiedOnly: "Solo verificadas",
    provisionalOptIn: "Verificadas y provisionales (inclusión explícita)",
    selectNode: "Seleccionar",
    visibleNodes: "nodos visibles",
    visibleEdges: "relaciones visibles",
    selectedNodes: "nodos seleccionados",
    coreOnly: "Solo pertenencias centrales. El SVG estático usa este valor.",
    coreAndPeripheral:
      "Se muestran pertenencias centrales y periféricas. La elección queda en la URL.",
    loadGraph: "Cargar grafo interactivo",
    loading: "Cargando…",
    graphLoaded: "Grafo interactivo cargado",
    graphNavigation: "Navegación del grafo interactivo",
    graphNavigationHelp:
      "Busque un nodo por etiqueta o ID, selecciónelo y enfoque sus conexiones inmediatas. En grafos grandes, las etiquetas aparecen al pasar el puntero o seleccionar. Arrastre el lienzo para desplazarse. En el lienzo: más y menos cambian el zoom, 0 muestra todo el grafo, F enfoca la selección y Escape la borra.",
    graphFindNode: "Buscar un nodo por etiqueta o ID",
    graphFind: "Buscar y seleccionar",
    graphZoomIn: "Acercar",
    graphZoomOut: "Alejar",
    graphFit: "Ajustar el grafo completo",
    graphFocusSelection: "Mostrar selección y vecinos",
    graphShowAll: "Quitar enfoque",
    graphClearSelection: "Borrar selección",
    graphNodeDetails: "Nodo seleccionado",
    graphConnections: "Conexiones adyacentes visibles",
    graphRelations: "Tipos de relación",
    graphOpenEntity: "Abrir ficha de la entidad",
    graphNodeNotFound: "No se encontró un nodo visible con esa etiqueta o ID.",
    graphLegend: "Leyenda",
    graphNodeTypes: "Tipos de nodo",
    graphMembershipOutline:
      "Los segmentos muestran pertenencias múltiples; la tabla enumera las versiones exactas de los grupos.",
    graphMembershipCoreSegment: "Segmento continuo: pertenencia central.",
    graphMembershipPeripheralSegment:
      "Segmento discontinuo: pertenencia periférica.",
    accessibleTable: "Tabla accesible de nodos",
    graphNodeSummary:
      "nodos; se conserva la pertenencia múltiple y no se fuerza un grupo principal.",
    accessibleRelationTable: "Tabla accesible de relaciones",
    graphEdgeSummary:
      "relaciones; la dirección, la evidencia y la procedencia son explícitas.",
    sourceNode: "Nodo de origen",
    targetNode: "Nodo de destino",
    relationDirection: "Dirección",
    directed: "Dirigida",
    undirected: "No dirigida",
    relationStatus: "Estado",
    relationConfidence: "Confianza",
    relationPeriod: "Periodo",
    relationEvidence: "ID de evidencia",
    relationSources: "ID de fuentes",
    relationDerivation: "Método y versión de derivación",
    id: "ID",
    entityType: "Tipo",
    label: "Etiqueta",
    groupVersions: "Versiones de grupo",
    position: "Posición",
    peripheral: "periféricas",
    organizationTimeWarning:
      "La afiliación institucional procede de los metadatos y no se supone sincronizada con el periodo de publicación elegido.",
    communityRuns: "ejecuciones de comunidades",
    notApplicable: "no aplicable",
    graphUnavailable: "Grafo no disponible",
  },
  "zh-Hans": {
    searchTitle: "搜索",
    searchThisRelease: "搜索此版本",
    searchQuery: "查询",
    searchIncludeProvisional: "包含暂定身份和算法候选项",
    searchAction: "搜索",
    searchNoScript: "搜索需要 JavaScript；完整目录在无 JavaScript 时仍可使用。",
    searchResults: "条结果",
    provisionalTitle: "暂定身份",
    explicitOptIn: "明确选择加入",
    workingHypothesis: "工作假设",
    memberships: "项成员关系",
    graphProjection: "图谱投影",
    routeCount: "条路线",
    routeIntro:
      "面向证据的版本化路线。每一步均链接到目录和图谱使用的同一稳定实体。",
    evidence: "证据",
    evidenceLayersHeading: "证据层",
    evidenceLayersText:
      "A_CORE、B_COMPONENT、C_ECOSYSTEM 与 D_CONTEXT 是相互独立的范围层。相关性、全文状态、DOI 解析、访问解析、身份状态和专家审核始终是独立声明。",
    deterministicHeading: "确定性版本",
    deterministicText:
      "稳定排序、固定的模式和算法版本、设定的随机种子、制品哈希与 fail-closed 验证共同保证可复现性。版本不包含原始私有文件或完整内部证据卡。",
    graphAnalysisHeading: "图谱分析",
    graphAnalysisText:
      "合著权重为所有共同作品的 2/(n×(n−1)) 之和。社区敏感性使用固定算法、分辨率与随机种子评估；浏览器不重新计算社区。",
    limitationItems: [
      "DOI 搜索边界或提供方故障不能证明 DOI 不存在。",
      "仅能访问元数据不代表其他位置不存在全文。",
      "作者顺序不能证明贡献、指导或领导关系。",
      "同一人物可属于多个群组；系统不强制指定主群组。",
      "缺失翻译属于警告，并显示其 fallback 状态。",
      "中心性仅为描述性网络指标，不得用于研究者排名。",
      "当前版本可视化合著、作者关系、组件工作和机构隶属关系。指导关系与共同项目关系虽存在于 person_relations 中，但尚未进入图谱投影。",
    ],
    releaseWarnings: "版本警告",
    artifactInventory: "制品清单",
    artifactPath: "路径",
    artifactType: "类型",
    artifactBytes: "字节",
    dataDictionary: "数据字典",
    provenance: "来源与可复现性",
    publicationCorrection: "出版物更正",
    personCorrection: "人物更正",
    relationGroupCorrection: "关系或群组更正",
    translationCorrection: "翻译更正",
    publicSafety: "公开提交安全",
    publicSafetyText:
      "请勿附加私有文件、受限全文、联系方式、凭据或私人通信。仅使用公开链接及许可证允许的短引文。",
    graphIntro:
      "四种独立模式使用预计算位置和版本化筛选器。稳定 URL 提供表格、元数据、文件及可选交互视图。",
    defaultGraph: "打开已验证身份的 A+B 投影",
    graphModePerson: "人物 ↔ 人物",
    graphModeWork: "人物 ↔ 出版物",
    graphModeComponent: "人物 ↔ 组件",
    graphModeOrganization: "人物 ↔ 机构",
    graphVersioned: "版本化图谱投影",
    graphStableUrl:
      "此 URL 固定模式、证据层、身份策略、时期、算法版本和输入哈希。",
    graphWarning:
      "网络中心性不衡量科学质量、贡献、指导或领导力。算法社区仅为工作假设。图例仅列出所选投影中实际存在的关系类型。",
    staticAlternative: "静态图谱替代视图",
    staticCaption:
      "静态 SVG 使用相同版本、筛选器和预计算位置；默认不含外围成员关系。",
    downloadPng: "下载 PNG",
    downloadGraphMl: "下载 GraphML",
    downloadJson: "下载此投影的 JSON",
    downloadFilteredSvg: "导出当前筛选后的 SVG",
    downloadFilteredPng: "导出当前筛选后的 PNG",
    includePeripheral: "包含外围成员关系（明确选择）",
    applyShareable: "应用并更新可共享 URL",
    graphFilters: "筛选器和可复现 URL",
    graphMode: "模式",
    graphLayers: "证据层",
    graphIdentity: "身份状态",
    graphStage: "已发布的时期投影",
    graphCustomPeriod: "自定义精确年份范围",
    graphFrom: "起始年份",
    graphTo: "结束年份",
    graphTimeline: "快速选择时间范围",
    graphTimelineHint:
      "滑块会更新相同的起始和结束年份。请使用下方按钮应用筛选并更新可共享 URL。",
    graphGroup: "群组版本",
    graphGroupStatus: "群组状态",
    graphMembershipStatus: "成员关系状态",
    graphTopics: "主题或组件",
    graphRelationTypes: "关系类型",
    graphOrganizations: "机构",
    graphEvidenceLevel: "证据等级",
    graphWorks: "出版物",
    graphIdsHint: "多个稳定 ID 请用逗号分隔。",
    resetFilters: "重置筛选器",
    allValues: "全部",
    allPeriod: "此版本的完整时期",
    verifiedOnly: "仅已验证",
    provisionalOptIn: "已验证和暂定（明确选择加入）",
    selectNode: "选择",
    visibleNodes: "个可见节点",
    visibleEdges: "条可见关系",
    selectedNodes: "个已选节点",
    coreOnly: "仅显示核心成员关系；静态 SVG 使用此默认值。",
    coreAndPeripheral: "已显示核心和外围成员关系；此选择已记录在 URL 中。",
    loadGraph: "加载交互式图谱",
    loading: "加载中…",
    graphLoaded: "交互式图谱已加载",
    graphNavigation: "交互式图谱导航",
    graphNavigationHelp:
      "按标签或 ID 查找并选择节点，然后聚焦其直接连接。在大型图谱中，标签会在悬停或选择时显示。拖动画布可平移。在画布上：加号和减号缩放，0 显示完整图谱，F 聚焦所选内容，Escape 清除选择。",
    graphFindNode: "按标签或 ID 查找节点",
    graphFind: "查找并选择",
    graphZoomIn: "放大",
    graphZoomOut: "缩小",
    graphFit: "显示完整图谱",
    graphFocusSelection: "显示所选节点及邻居",
    graphShowAll: "取消聚焦",
    graphClearSelection: "清除选择",
    graphNodeDetails: "所选节点",
    graphConnections: "可见的相邻连接",
    graphRelations: "关系类型",
    graphOpenEntity: "打开实体页面",
    graphNodeNotFound: "未找到与该标签或 ID 匹配的可见节点。",
    graphLegend: "图例",
    graphNodeTypes: "节点类型",
    graphMembershipOutline: "分段表示多重成员关系；表格列出确切的群组版本。",
    graphMembershipCoreSegment: "实线分段：核心成员关系。",
    graphMembershipPeripheralSegment: "虚线分段：外围成员关系。",
    accessibleTable: "可访问的节点表",
    graphNodeSummary: "个节点；保留多重成员关系且不强制指定主群组。",
    accessibleRelationTable: "可访问的关系表",
    graphEdgeSummary: "条关系；方向、证据和来源均明确列出。",
    sourceNode: "源节点",
    targetNode: "目标节点",
    relationDirection: "方向",
    directed: "有向",
    undirected: "无向",
    relationStatus: "状态",
    relationConfidence: "置信度",
    relationPeriod: "时期",
    relationEvidence: "证据 ID",
    relationSources: "来源 ID",
    relationDerivation: "推导方法和版本",
    id: "ID",
    entityType: "类型",
    label: "标签",
    groupVersions: "群组版本",
    position: "位置",
    peripheral: "外围",
    organizationTimeWarning:
      "机构隶属关系来自语料库元数据，不假定与所选出版时期同步。",
    communityRuns: "社区分析运行次数",
    notApplicable: "不适用",
    graphUnavailable: "图谱不可用",
  },
};

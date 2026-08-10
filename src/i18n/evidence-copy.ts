import type { Locale } from "./config";

export type EvidenceAnswerState =
  "positive" | "partial" | "ambiguous" | "no_answer";

type EvidenceCopy = {
  preparedQuestions: string;
  preparedQuestionsIntro: string;
  answerState: string;
  algorithm: string;
  inputIds: string;
  searchLimitations: string;
  searchLimitationsText: string;
  applicability: string;
  applicabilityUnavailable: string;
  worksCatalogue: string;
  worksCatalogueIntro: string;
  sourceRecord: string;
  clearSearch: string;
  advancedFilters: string;
  entityType: string;
  component: string;
  continueRoute: string;
  states: Record<EvidenceAnswerState, { title: string; message: string }>;
};

export const evidenceCopy: Record<Locale, EvidenceCopy> = {
  ru: {
    preparedQuestions: "Подготовленные исследовательские маршруты",
    preparedQuestionsIntro:
      "Пять маршрутов работают без JavaScript и не генерируют научный вывод.",
    answerState: "Состояние ответа",
    algorithm: "Алгоритм",
    inputIds: "Входные записи",
    searchLimitations: "Ограничения ответа",
    searchLimitationsText:
      "Результат является детерминированной выборкой allowlisted полей текущего выпуска, а не новым научным синтезом. Отсутствие совпадения не доказывает отсутствие исследования.",
    applicability: "Применимость",
    applicabilityUnavailable:
      "Версионная применимость не заявлена в этой evidence summary.",
    worksCatalogue: "Открыть каталог публикаций",
    worksCatalogueIntro:
      "Публикации отделены от evidence search и доступны в постраничном каталоге с неизменёнными оригинальными названиями.",
    sourceRecord: "Карточка источника",
    clearSearch: "Сбросить поиск",
    advancedFilters: "Расширенные фильтры",
    entityType: "Тип сущности",
    component: "Компонент",
    continueRoute: "Продолжить маршрут",
    states: {
      positive: {
        title: "Найдено одно точное совпадение",
        message: "Ниже показана одна извлечённая запись с её источником.",
      },
      partial: {
        title: "Найдена частичная выборка",
        message:
          "Совпадения относятся к запросу, но не образуют полного научного ответа.",
      },
      ambiguous: {
        title: "Запрос требует уточнения",
        message:
          "Укажите компонент, линию состояния, метод, персону или стабильный ID.",
      },
      no_answer: {
        title: "Допустимого ответа нет",
        message:
          "Портал не заполняет пробел и не создаёт запрещённый вывод. Измените запрос или просмотрите полный список.",
      },
    },
  },
  en: {
    preparedQuestions: "Prepared research routes",
    preparedQuestionsIntro:
      "Five routes work without JavaScript and do not generate a scientific conclusion.",
    answerState: "Answer state",
    algorithm: "Algorithm",
    inputIds: "Input records",
    searchLimitations: "Answer limitations",
    searchLimitationsText:
      "The result is a deterministic selection of allowlisted fields in the current release, not a new scientific synthesis. No match does not prove that research is absent.",
    applicability: "Applicability",
    applicabilityUnavailable:
      "Version applicability is not asserted by this evidence summary.",
    worksCatalogue: "Open publications catalogue",
    worksCatalogueIntro:
      "Publications are separate from evidence search and remain available in a paginated catalogue with unchanged original titles.",
    sourceRecord: "Source record",
    clearSearch: "Clear search",
    advancedFilters: "Advanced filters",
    entityType: "Entity type",
    component: "Component",
    continueRoute: "Continue route",
    states: {
      positive: {
        title: "One exact match found",
        message: "One extractive record and its source are shown below.",
      },
      partial: {
        title: "A partial result set was found",
        message:
          "The matches relate to the query but do not constitute a complete scientific answer.",
      },
      ambiguous: {
        title: "The query needs clarification",
        message:
          "Specify a component, state line, method, person, or stable ID.",
      },
      no_answer: {
        title: "No admissible answer",
        message:
          "The portal does not fill the gap or create a prohibited inference. Change the query or review the full list.",
      },
    },
  },
  es: {
    preparedQuestions: "Rutas de investigación preparadas",
    preparedQuestionsIntro:
      "Cinco rutas funcionan sin JavaScript y no generan una conclusión científica.",
    answerState: "Estado de la respuesta",
    algorithm: "Algoritmo",
    inputIds: "Registros de entrada",
    searchLimitations: "Limitaciones de la respuesta",
    searchLimitationsText:
      "El resultado es una selección determinista de campos allowlisted de la versión actual, no una nueva síntesis científica. La ausencia de coincidencias no prueba que no exista investigación.",
    applicability: "Aplicabilidad",
    applicabilityUnavailable:
      "Esta evidencia no declara aplicabilidad de versión.",
    worksCatalogue: "Abrir catálogo de publicaciones",
    worksCatalogueIntro:
      "Las publicaciones están separadas de la búsqueda de evidencia y siguen disponibles en un catálogo paginado con títulos originales sin cambios.",
    sourceRecord: "Registro de la fuente",
    clearSearch: "Borrar búsqueda",
    advancedFilters: "Filtros avanzados",
    entityType: "Tipo de entidad",
    component: "Componente",
    continueRoute: "Continuar ruta",
    states: {
      positive: {
        title: "Se encontró una coincidencia exacta",
        message: "Se muestra un registro extractivo y su fuente.",
      },
      partial: {
        title: "Se encontró un conjunto parcial",
        message:
          "Las coincidencias se relacionan con la consulta, pero no forman una respuesta científica completa.",
      },
      ambiguous: {
        title: "La consulta requiere aclaración",
        message:
          "Especifique componente, línea de estado, método, persona o ID estable.",
      },
      no_answer: {
        title: "No hay una respuesta admisible",
        message:
          "El portal no rellena el vacío ni crea una inferencia prohibida. Cambie la consulta o revise la lista completa.",
      },
    },
  },
  "zh-Hans": {
    preparedQuestions: "预设研究路径",
    preparedQuestionsIntro: "五条路径无需 JavaScript，也不会生成新的科学结论。",
    answerState: "回答状态",
    algorithm: "算法",
    inputIds: "输入记录",
    searchLimitations: "回答限制",
    searchLimitationsText:
      "结果只是当前版本 allowlist 字段的确定性选取，不是新的科学综合。没有匹配项并不证明研究不存在。",
    applicability: "适用性",
    applicabilityUnavailable: "该证据摘要未声明版本适用性。",
    worksCatalogue: "打开出版物目录",
    worksCatalogueIntro:
      "出版物与证据搜索分开，并在分页目录中保留未改动的原始标题。",
    sourceRecord: "来源记录",
    clearSearch: "清除搜索",
    advancedFilters: "高级筛选",
    entityType: "实体类型",
    component: "组件",
    continueRoute: "继续路径",
    states: {
      positive: {
        title: "找到一个精确匹配",
        message: "下方显示一条提取记录及其来源。",
      },
      partial: {
        title: "找到部分结果集",
        message: "匹配项与查询相关，但不构成完整的科学回答。",
      },
      ambiguous: {
        title: "查询需要进一步说明",
        message: "请指定组件、状态线、方法、人员或稳定 ID。",
      },
      no_answer: {
        title: "没有可接受的回答",
        message: "门户不会填补空白或生成禁止的推断。请修改查询或查看完整列表。",
      },
    },
  },
};

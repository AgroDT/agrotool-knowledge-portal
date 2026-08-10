import type { Locale } from "./config";

type CatalogCopy = {
  filters: string;
  filterIntro: string;
  query: string;
  year: string;
  language: string;
  documentType: string;
  author: string;
  layer: string;
  module: string;
  evidenceStatus: string;
  any: string;
  apply: string;
  reset: string;
  loading: string;
  filterNoScript: string;
  facetRoutes: string;
  facetRoutesIntro: string;
  backToFilters: string;
  activeFacet: string;
  resultCount: string;
};

export const catalogCopy: Record<Locale, CatalogCopy> = {
  ru: {
    filters: "Фильтры публикаций",
    filterIntro:
      "Фильтры работают по детерминированному индексу текущего выпуска; URL сохраняет выбранные значения.",
    query: "Название, DOI или ID",
    year: "Год",
    language: "Язык",
    documentType: "Тип документа",
    author: "Автор: имя или ID",
    layer: "Слой A–D",
    module: "Модуль / тема",
    evidenceStatus: "Статус записи",
    any: "Любое значение",
    apply: "Применить",
    reset: "Сбросить",
    loading: "Загрузка индекса…",
    filterNoScript:
      "Без JavaScript доступны постраничный каталог и подготовленные маршруты по одному фильтру.",
    facetRoutes: "Фильтры без JavaScript",
    facetRoutesIntro:
      "Выберите одно значение года, языка, типа, слоя, темы или статуса. Поиск по названию и автору остаётся progressive enhancement.",
    backToFilters: "Все подготовленные фильтры",
    activeFacet: "Активный фильтр",
    resultCount: "публикаций найдено",
  },
  en: {
    filters: "Publication filters",
    filterIntro:
      "Filters use a deterministic index of the current release; the URL retains selected values.",
    query: "Title, DOI, or ID",
    year: "Year",
    language: "Language",
    documentType: "Document type",
    author: "Author name or ID",
    layer: "A–D layer",
    module: "Module / topic",
    evidenceStatus: "Record status",
    any: "Any value",
    apply: "Apply",
    reset: "Reset",
    loading: "Loading index…",
    filterNoScript:
      "The paginated catalogue and prepared single-filter routes are available without JavaScript.",
    facetRoutes: "Filters without JavaScript",
    facetRoutesIntro:
      "Choose one year, language, type, layer, topic, or status. Title and author search remain progressive enhancement.",
    backToFilters: "All prepared filters",
    activeFacet: "Active filter",
    resultCount: "publications found",
  },
  es: {
    filters: "Filtros de publicaciones",
    filterIntro:
      "Los filtros usan un índice determinista de la versión actual; la URL conserva los valores.",
    query: "Título, DOI o ID",
    year: "Año",
    language: "Idioma",
    documentType: "Tipo de documento",
    author: "Nombre o ID del autor",
    layer: "Capa A–D",
    module: "Módulo / tema",
    evidenceStatus: "Estado del registro",
    any: "Cualquier valor",
    apply: "Aplicar",
    reset: "Restablecer",
    loading: "Cargando índice…",
    filterNoScript:
      "El catálogo paginado y las rutas preparadas de un filtro están disponibles sin JavaScript.",
    facetRoutes: "Filtros sin JavaScript",
    facetRoutesIntro:
      "Elija un año, idioma, tipo, capa, tema o estado. La búsqueda por título y autor sigue siendo una mejora progresiva.",
    backToFilters: "Todos los filtros preparados",
    activeFacet: "Filtro activo",
    resultCount: "publicaciones encontradas",
  },
  "zh-Hans": {
    filters: "出版物筛选",
    filterIntro: "筛选使用当前版本的确定性索引；URL 会保留所选值。",
    query: "标题、DOI 或 ID",
    year: "年份",
    language: "语言",
    documentType: "文献类型",
    author: "作者姓名或 ID",
    layer: "A–D 层",
    module: "模块 / 主题",
    evidenceStatus: "记录状态",
    any: "任意值",
    apply: "应用",
    reset: "重置",
    loading: "正在加载索引…",
    filterNoScript: "没有 JavaScript 时仍可使用分页目录和预设单项筛选路径。",
    facetRoutes: "无 JavaScript 筛选",
    facetRoutesIntro:
      "选择一个年份、语言、类型、层、主题或状态。标题和作者搜索仍属于渐进增强。",
    backToFilters: "所有预设筛选",
    activeFacet: "当前筛选",
    resultCount: "条出版物",
  },
};

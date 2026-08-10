import type { Locale } from "./config";

type GraphCopy = {
  search: string;
  workingHypothesis: string;
  clusterTitle: string;
  clusterIntro: string;
  clusterWarning: string;
  clusterSearch: string;
  clusterSearchStatus: string;
  loadPreview: string;
  loadingPreview: string;
  previewUnavailable: string;
  openCluster: string;
  openInteractive: string;
  members: string;
  contextNodes: string;
  connections: string;
  technicalProjections: string;
  technicalProjectionsIntro: string;
  ungrouped: string;
  noPrimary: string;
  manifest: string;
  sourceProjection: string;
  clusterDetailIntro: string;
  allPeriods: string;
  additionalRecords: string;
};

export const graphCopy: Record<Locale, GraphCopy> = {
  ru: {
    search: "Найти",
    workingHypothesis: "Рабочая гипотеза",
    clusterTitle: "Исследовательский граф по тематическим кластерам",
    clusterIntro:
      "Начните с тематической рабочей гипотезы, затем откройте участников и связи. Детали загружаются отдельно от начальной страницы.",
    clusterWarning:
      "Кластеры — алгоритмические кандидаты, а не доказанные научные школы. Один человек может входить в несколько кластеров; основная группа и лидер не назначаются.",
    clusterSearch: "Найти кластер по названию, компоненту или ID",
    clusterSearchStatus: "кластеров показано",
    loadPreview: "Показать краткий состав",
    loadingPreview: "Загрузка кластера…",
    previewUnavailable: "Не удалось загрузить кластер",
    openCluster: "Открыть кластер",
    openInteractive: "Открыть интерактивную проекцию",
    members: "Участники",
    contextNodes: "Контекстные узлы",
    connections: "Связи",
    technicalProjections: "Технические проекции и совместимые URL",
    technicalProjectionsIntro:
      "126 проекций сохранены для воспроизводимости и совместимости, но их ID больше не являются основной навигацией.",
    ungrouped: "Без алгоритмического членства",
    noPrimary: "Перекрывающиеся членства; основной кластер не вычисляется",
    manifest: "Манифест кластеров",
    sourceProjection: "Исходная проекция",
    clusterDetailIntro:
      "Состав и связи прочитаны из адресуемого статического chunk текущего выпуска.",
    allPeriods: "все периоды",
    additionalRecords: "дополнительных записей",
  },
  en: {
    search: "Search",
    workingHypothesis: "Working hypothesis",
    clusterTitle: "Research graph by thematic cluster",
    clusterIntro:
      "Start with a thematic working hypothesis, then inspect people and connections. Details load separately from the initial page.",
    clusterWarning:
      "Clusters are algorithmic candidates, not demonstrated scientific schools. A person may appear in several clusters; no primary group or leader is assigned.",
    clusterSearch: "Find a cluster by label, component, or ID",
    clusterSearchStatus: "clusters shown",
    loadPreview: "Show short membership preview",
    loadingPreview: "Loading cluster…",
    previewUnavailable: "Cluster could not be loaded",
    openCluster: "Open cluster",
    openInteractive: "Open interactive projection",
    members: "Members",
    contextNodes: "Context nodes",
    connections: "Connections",
    technicalProjections: "Technical projections and compatible URLs",
    technicalProjectionsIntro:
      "All 126 projections remain for reproducibility and compatibility, but their IDs are no longer the primary navigation.",
    ungrouped: "No algorithmic membership",
    noPrimary: "Overlapping memberships; no primary cluster is computed",
    manifest: "Cluster manifest",
    sourceProjection: "Source projection",
    clusterDetailIntro:
      "Membership and connections are read from an addressable static chunk of the current release.",
    allPeriods: "all periods",
    additionalRecords: "additional records",
  },
  es: {
    search: "Buscar",
    workingHypothesis: "Hipótesis de trabajo",
    clusterTitle: "Grafo de investigación por clúster temático",
    clusterIntro:
      "Empiece con una hipótesis temática y luego examine personas y conexiones. Los detalles se cargan por separado.",
    clusterWarning:
      "Los clústeres son candidatos algorítmicos, no escuelas científicas demostradas. Una persona puede aparecer en varios; no se asigna grupo principal ni líder.",
    clusterSearch: "Buscar por nombre, componente o ID",
    clusterSearchStatus: "clústeres mostrados",
    loadPreview: "Mostrar vista breve",
    loadingPreview: "Cargando clúster…",
    previewUnavailable: "No se pudo cargar el clúster",
    openCluster: "Abrir clúster",
    openInteractive: "Abrir proyección interactiva",
    members: "Miembros",
    contextNodes: "Nodos de contexto",
    connections: "Conexiones",
    technicalProjections: "Proyecciones técnicas y URL compatibles",
    technicalProjectionsIntro:
      "Las 126 proyecciones se conservan para reproducibilidad y compatibilidad, pero sus ID ya no son la navegación principal.",
    ungrouped: "Sin pertenencia algorítmica",
    noPrimary: "Pertenencias solapadas; no se calcula un clúster principal",
    manifest: "Manifiesto de clústeres",
    sourceProjection: "Proyección fuente",
    clusterDetailIntro:
      "La pertenencia y las conexiones proceden de un chunk estático direccionable de la versión actual.",
    allPeriods: "todos los períodos",
    additionalRecords: "registros adicionales",
  },
  "zh-Hans": {
    search: "检索",
    workingHypothesis: "工作假设",
    clusterTitle: "按主题聚类浏览研究图谱",
    clusterIntro:
      "先选择主题工作假设，再查看人员与关系；详细数据与初始页面分开加载。",
    clusterWarning:
      "聚类只是算法候选，并非已证实的科学学派。一个人可属于多个聚类；门户不会指定主要群组或负责人。",
    clusterSearch: "按名称、组件或 ID 查找聚类",
    clusterSearchStatus: "个聚类已显示",
    loadPreview: "显示简要成员",
    loadingPreview: "正在加载聚类…",
    previewUnavailable: "无法加载聚类",
    openCluster: "打开聚类",
    openInteractive: "打开交互式投影",
    members: "成员",
    contextNodes: "上下文节点",
    connections: "关系",
    technicalProjections: "技术投影与兼容 URL",
    technicalProjectionsIntro:
      "126 个投影继续用于可复现性与兼容性，但其技术 ID 不再作为主要导航。",
    ungrouped: "无算法成员关系",
    noPrimary: "成员关系可重叠；不会计算主要聚类",
    manifest: "聚类清单",
    sourceProjection: "源投影",
    clusterDetailIntro: "成员与关系来自当前版本中可寻址的静态 chunk。",
    allPeriods: "全部时期",
    additionalRecords: "条附加记录",
  },
};

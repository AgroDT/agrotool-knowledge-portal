import type { Locale } from "./config";

export type UiReleaseCopy = {
  data: string;
  interface: string;
  stable: string;
  beta: string;
  accepted: string;
  notAccepted: string;
  betaNotice: string;
  stableNotice: string;
  buildMetadata: string;
  releaseStatus: string;
  limitations: string;
};

export const uiReleaseCopy: Record<Locale, UiReleaseCopy> = {
  ru: {
    data: "Данные",
    interface: "Интерфейс",
    stable: "stable",
    beta: "beta",
    accepted: "принят владельцем",
    notAccepted: "usability не принята",
    betaNotice:
      "Данные опубликованы как стабильный воспроизводимый снимок. Интерфейс остаётся beta до датированной приёмки пяти пользовательских сценариев.",
    stableNotice:
      "Интерфейс принят владельцем по пяти пользовательским сценариям на зафиксированном кандидате. Это не является независимой проверкой удобства широкой аудиторией.",
    buildMetadata: "Метаданные сборки интерфейса",
    releaseStatus: "Статусы данных и интерфейса",
    limitations: "Ограничения интерфейса",
  },
  en: {
    data: "Data",
    interface: "Interface",
    stable: "stable",
    beta: "beta",
    accepted: "owner accepted",
    notAccepted: "usability not accepted",
    betaNotice:
      "The data are a stable reproducible snapshot. The interface remains beta until the five user flows receive dated owner acceptance.",
    stableNotice:
      "The owner accepted the five user flows on the recorded candidate. This is not an independent broad-audience usability validation.",
    buildMetadata: "Interface build metadata",
    releaseStatus: "Data and interface status",
    limitations: "Interface limitations",
  },
  es: {
    data: "Datos",
    interface: "Interfaz",
    stable: "stable",
    beta: "beta",
    accepted: "aceptada por el propietario",
    notAccepted: "usabilidad no aceptada",
    betaNotice:
      "Los datos son una instantánea estable y reproducible. La interfaz sigue en beta hasta la aceptación fechada de los cinco flujos.",
    stableNotice:
      "El propietario aceptó los cinco flujos en el candidato registrado. Esto no es una validación independiente de usabilidad para un público amplio.",
    buildMetadata: "Metadatos de compilación de la interfaz",
    releaseStatus: "Estado de los datos y la interfaz",
    limitations: "Limitaciones de la interfaz",
  },
  "zh-Hans": {
    data: "数据",
    interface: "界面",
    stable: "稳定版",
    beta: "测试版",
    accepted: "所有者已验收",
    notAccepted: "可用性尚未验收",
    betaNotice:
      "数据是稳定且可复现的快照。界面在五个用户流程完成有日期的所有者验收前保持测试版状态。",
    stableNotice:
      "所有者已在记录的候选版本上验收五个用户流程。这不代表面向广泛用户的独立可用性验证。",
    buildMetadata: "界面构建元数据",
    releaseStatus: "数据和界面状态",
    limitations: "界面限制",
  },
};

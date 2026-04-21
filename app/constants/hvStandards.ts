// High-Voltage Worker Assessment Scoring Standards
// Based on: high-voltage-standard-interview-contract.md

export type Grade = "优" | "良" | "中" | "差";
export type EvidenceStatus = "充分" | "部分" | "缺失";
export type CoverageStrategy = "必答" | "随机" | "追问";

export interface GradeDescriptor {
  grade: Grade;
  label: string;
  description: string;
  behaviorEvidence: string;
}

export interface HVStandardItem {
  id: string;
  dimensionId: string;
  title: string;
  keyPoints: string[];
  redLineSignal?: string;
}

export interface HVDimension {
  id: string;
  name: string;
  weight: number;
  items: HVStandardItem[];
}

export interface HVScenarioQuestion {
  id: string;
  type: string;
  title: string;
  scene: string;
  coreItems: string[];
  coverageStrategy: CoverageStrategy;
}

export interface HVCoreRequiredItem {
  id: string;
  title: string;
  dimensionId: string;
  isMandatory: boolean;
}

export interface HVDemoRoute {
  id: string;
  name: string;
  description: string;
  questionSequence: string[];
  estimatedMinutes: number;
  recommended: boolean;
}

// ─── Grade Definitions ───────────────────────────────────────────────────────

export const HV_GRADE_DEFINITIONS: Record<Grade, GradeDescriptor> = {
  优: {
    grade: "优",
    label: "优秀",
    description: "行为证据充分，超出岗位要求",
    behaviorEvidence: "能主动识别风险，有预判和预防行为，能举出具体事例",
  },
  良: {
    grade: "良",
    label: "良好",
    description: "行为证据充分，符合岗位要求",
    behaviorEvidence: "能描述正确操作流程，有实际经验，偶有细节遗漏",
  },
  中: {
    grade: "中",
    label: "中等",
    description: "行为证据部分，基本符合岗位要求",
    behaviorEvidence: "知道基本规范，但描述模糊，缺乏具体行为细节",
  },
  差: {
    grade: "差",
    label: "较差",
    description: "行为证据缺失或存在严重偏差",
    behaviorEvidence: "回答错误、不知道规范要求，或触碰红线信号",
  },
};

// ─── Red Line Signals ─────────────────────────────────────────────────────────

export const HV_REDLINE_SIGNALS: string[] = [
  "不验电就接地",
  "单人操作高压设备",
  "无票作业（擅自操作）",
  "带电体距离不足未采取措施",
  "安全工器具未试验或超期使用",
  "恶劣天气强行作业不评估",
  "救援时直接接触触电者",
  "故障处理不汇报擅自决定",
];

// ─── Scoring Principles ───────────────────────────────────────────────────────

export const HV_SCORING_PRINCIPLES = {
  priorityOrder: ["行为证据优先", "规则知识为辅", "风险意识加分"],
  redLineRule: "触碰任意红线信号，该维度上限为「中」",
  evidenceRule: "无具体行为事例支撑的答案，不得评为「优」",
  mandatoryItemsRule: "12项必须覆盖，未覆盖则需追问",
};

// ─── Core Required Items ──────────────────────────────────────────────────────

export const HV_CORE_ITEMS: HVCoreRequiredItem[] = [
  { id: "HV-C01", title: "验电操作规范", dimensionId: "D1", isMandatory: true },
  { id: "HV-C02", title: "接地线挂设顺序", dimensionId: "D1", isMandatory: true },
  { id: "HV-C03", title: "安全距离判断", dimensionId: "D2", isMandatory: true },
  { id: "HV-C04", title: "个人防护用品使用", dimensionId: "D2", isMandatory: true },
  { id: "HV-C05", title: "工作票制度", dimensionId: "D3", isMandatory: true },
  { id: "HV-C06", title: "触电急救判断", dimensionId: "D4", isMandatory: true },
  { id: "HV-C07", title: "带电作业风险评估", dimensionId: "D5", isMandatory: true },
  { id: "HV-C08", title: "异常情况上报流程", dimensionId: "D6", isMandatory: true },
];

// ─── Dimensions & Standard Items ─────────────────────────────────────────────

export const HV_DIMENSIONS: HVDimension[] = [
  {
    id: "D1",
    name: "操作规范与安全程序",
    weight: 0.25,
    items: [
      {
        id: "D1-01",
        dimensionId: "D1",
        title: "停电验电操作顺序",
        keyPoints: ["停电→验电→挂接地线→挂标示牌", "验电必须使用合格验电器", "双人操作要求"],
        redLineSignal: "不验电就接地",
      },
      {
        id: "D1-02",
        dimensionId: "D1",
        title: "接地线挂设与拆除规范",
        keyPoints: ["先挂接地端后挂导线端", "拆除顺序相反", "接地线规格匹配"],
      },
      {
        id: "D1-03",
        dimensionId: "D1",
        title: "操作票与工作票使用",
        keyPoints: ["操作票逐项执行", "工作票双签制度", "无票不得作业"],
        redLineSignal: "无票作业（擅自操作）",
      },
      {
        id: "D1-04",
        dimensionId: "D1",
        title: "送电操作规范",
        keyPoints: ["拆接地线→撤标示牌→合闸送电", "核对设备名称编号", "操作唱票复诵"],
      },
      {
        id: "D1-05",
        dimensionId: "D1",
        title: "倒闸操作注意事项",
        keyPoints: ["防止误拉误合", "核实操作对象", "操作后检查位置"],
      },
    ],
  },
  {
    id: "D2",
    name: "安全防护意识",
    weight: 0.20,
    items: [
      {
        id: "D2-01",
        dimensionId: "D2",
        title: "安全距离规范",
        keyPoints: ["10kV安全距离0.7m", "35kV安全距离1.0m", "110kV安全距离1.5m"],
        redLineSignal: "带电体距离不足未采取措施",
      },
      {
        id: "D2-02",
        dimensionId: "D2",
        title: "个人防护用品正确使用",
        keyPoints: ["绝缘手套、绝缘靴、安全帽必备", "护目镜使用场景", "防护用品试验周期"],
        redLineSignal: "安全工器具未试验或超期使用",
      },
      {
        id: "D2-03",
        dimensionId: "D2",
        title: "危险点预判能力",
        keyPoints: ["作业前辨识危险点", "制定预控措施", "告知作业人员"],
      },
      {
        id: "D2-04",
        dimensionId: "D2",
        title: "带电作业风险识别",
        keyPoints: ["天气条件限制", "人员资质要求", "工具检验要求"],
        redLineSignal: "恶劣天气强行作业不评估",
      },
      {
        id: "D2-05",
        dimensionId: "D2",
        title: "防触电行为习惯",
        keyPoints: ["单手操作原则", "站在绝缘物上", "穿戴齐全再操作"],
        redLineSignal: "单人操作高压设备",
      },
    ],
  },
  {
    id: "D3",
    name: "规程制度掌握",
    weight: 0.15,
    items: [
      {
        id: "D3-01",
        dimensionId: "D3",
        title: "电气安全工作规程核心条款",
        keyPoints: ["两票三制理解", "安全隔离措施", "监护制度"],
      },
      {
        id: "D3-02",
        dimensionId: "D3",
        title: "设备操作规程执行",
        keyPoints: ["按规程不凭经验", "异常情况停止作业", "变更需审批"],
      },
      {
        id: "D3-03",
        dimensionId: "D3",
        title: "工作许可制度",
        keyPoints: ["许可人与工作负责人职责", "许可手续流程", "工作结束汇报"],
      },
    ],
  },
  {
    id: "D4",
    name: "应急处置能力",
    weight: 0.20,
    items: [
      {
        id: "D4-01",
        dimensionId: "D4",
        title: "触电急救处置",
        keyPoints: ["切断电源或用绝缘物脱离", "不直接接触触电者", "CPR技能"],
        redLineSignal: "救援时直接接触触电者",
      },
      {
        id: "D4-02",
        dimensionId: "D4",
        title: "电气火灾处置",
        keyPoints: ["先断电再灭火", "使用CO2或干粉灭火器", "不用水灭电气火"],
      },
      {
        id: "D4-03",
        dimensionId: "D4",
        title: "设备故障应急响应",
        keyPoints: ["保护自身安全优先", "立即汇报不擅自处理", "保护现场"],
        redLineSignal: "故障处理不汇报擅自决定",
      },
      {
        id: "D4-04",
        dimensionId: "D4",
        title: "人身伤亡事故处置",
        keyPoints: ["第一时间呼救", "不移动伤者（脊椎除外）", "联系120和上级"],
      },
      {
        id: "D4-05",
        dimensionId: "D4",
        title: "恶劣天气应急措施",
        keyPoints: ["强风雷雨停止室外作业", "检查设备固定情况", "低温防冻预案"],
      },
    ],
  },
  {
    id: "D5",
    name: "技术能力与经验",
    weight: 0.10,
    items: [
      {
        id: "D5-01",
        dimensionId: "D5",
        title: "高压设备结构原理",
        keyPoints: ["变压器工作原理", "断路器隔离开关区别", "PT/CT作用"],
      },
      {
        id: "D5-02",
        dimensionId: "D5",
        title: "常见故障判断与排查",
        keyPoints: ["根据现象判断故障类型", "测量工具使用", "不带电检测优先"],
      },
      {
        id: "D5-03",
        dimensionId: "D5",
        title: "仪器仪表正确使用",
        keyPoints: ["钳形电流表使用", "绝缘电阻测试", "接地电阻测量"],
      },
      {
        id: "D5-04",
        dimensionId: "D5",
        title: "运行状态判断",
        keyPoints: ["声音气味异常识别", "温度异常处理", "表计读数分析"],
      },
      {
        id: "D5-05",
        dimensionId: "D5",
        title: "施工图纸识读",
        keyPoints: ["一次接线图识读", "施工平面图理解", "设备编号规则"],
      },
    ],
  },
  {
    id: "D6",
    name: "职业素养与团队协作",
    weight: 0.10,
    items: [
      {
        id: "D6-01",
        dimensionId: "D6",
        title: "汇报沟通规范",
        keyPoints: ["及时准确汇报", "异常情况必须上报", "沟通确认再行动"],
      },
      {
        id: "D6-02",
        dimensionId: "D6",
        title: "监护配合能力",
        keyPoints: ["工作负责人与监护人职责", "唱票复诵执行", "相互监督文化"],
      },
      {
        id: "D6-03",
        dimensionId: "D6",
        title: "学习改进意志",
        keyPoints: ["主动参加培训", "事故案例学习", "规程更新跟进"],
      },
      {
        id: "D6-04",
        dimensionId: "D6",
        title: "安全责任感",
        keyPoints: ["对他人安全负责", "拒绝违章指挥", "安全文化传播"],
      },
      {
        id: "D6-05",
        dimensionId: "D6",
        title: "工作严谨性",
        keyPoints: ["操作前确认再三", "记录准确完整", "交接班认真负责"],
      },
    ],
  },
];

// ─── Scenario Questions ───────────────────────────────────────────────────────

export const HV_SCENARIO_QUESTIONS: HVScenarioQuestion[] = [
  {
    id: "T1",
    type: "操作规范",
    title: "停电检修操作流程",
    scene: "您需要对一台10kV变压器进行停电检修，请描述您的操作流程。",
    coreItems: ["D1-01", "D1-02", "D1-03", "D2-01"],
    coverageStrategy: "必答",
  },
  {
    id: "T2",
    type: "安全防护",
    title: "安全距离与防护用品",
    scene: "在进行高压带电作业时，您会如何确保自身和团队的安全？",
    coreItems: ["D2-01", "D2-02", "D2-04", "D2-05"],
    coverageStrategy: "必答",
  },
  {
    id: "T3",
    type: "应急处置",
    title: "触电事故急救",
    scene: "同事在作业中发生触电，您作为现场负责人应如何处置？",
    coreItems: ["D4-01", "D4-03", "D4-04"],
    coverageStrategy: "必答",
  },
  {
    id: "T4",
    type: "规程制度",
    title: "工作票制度执行",
    scene: "班长要求您跳过工作票手续直接开始作业，您会怎么做？",
    coreItems: ["D1-03", "D3-01", "D3-02", "D6-04"],
    coverageStrategy: "必答",
  },
  {
    id: "T5",
    type: "故障处理",
    title: "设备异常情况处置",
    scene: "巡检时发现变压器有异常声音和焦糊气味，您将如何处理？",
    coreItems: ["D4-03", "D5-04", "D6-01"],
    coverageStrategy: "随机",
  },
  {
    id: "T6",
    type: "技术能力",
    title: "绝缘测试与工器具",
    scene: "作业前需要对绝缘工器具进行检验，您通常如何操作？",
    coreItems: ["D2-02", "D5-03"],
    coverageStrategy: "随机",
  },
  {
    id: "T7",
    type: "团队协作",
    title: "监护配合与沟通",
    scene: "您作为工作监护人，操作人员在执行时出现犹豫，您会如何处理？",
    coreItems: ["D6-01", "D6-02", "D3-03"],
    coverageStrategy: "随机",
  },
  {
    id: "T8",
    type: "职业素养",
    title: "违章行为应对",
    scene: "您发现同事在未完成验电的情况下准备挂接地线，您会怎么做？",
    coreItems: ["D1-01", "D6-04", "D6-02"],
    coverageStrategy: "追问",
  },
];

// ─── Demo Routes ──────────────────────────────────────────────────────────────

export const HV_DEMO_ROUTES: HVDemoRoute[] = [
  {
    id: "A",
    name: "路线A — 全流程覆盖",
    description: "覆盖所有6个维度，适合综合评估",
    questionSequence: ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8"],
    estimatedMinutes: 60,
    recommended: false,
  },
  {
    id: "B",
    name: "路线B — 核心重点覆盖（推荐）",
    description: "聚焦安全操作与应急处置核心维度，效率更高",
    questionSequence: ["T1", "T2", "T3", "T4", "T8"],
    estimatedMinutes: 35,
    recommended: true,
  },
];

// ─── Helper Functions ─────────────────────────────────────────────────────────

export function getHVStandardItem(itemId: string): HVStandardItem | undefined {
  for (const dim of HV_DIMENSIONS) {
    const item = dim.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}

export function getHVCoreStandardItems(): HVStandardItem[] {
  return HV_CORE_ITEMS.map((core) => getHVStandardItem(core.id.replace("HV-C0", "D") + "-0" + core.id.slice(-1))).filter(
    Boolean
  ) as HVStandardItem[];
}

export function getStandardItemsByQuestion(questionId: string): HVStandardItem[] {
  const question = HV_SCENARIO_QUESTIONS.find((q) => q.id === questionId);
  if (!question) return [];
  return question.coreItems
    .map((id) => getHVStandardItem(id))
    .filter(Boolean) as HVStandardItem[];
}

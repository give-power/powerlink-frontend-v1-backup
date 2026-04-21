export interface Scenario {
  code: string;
  title: string;
  description: string;  // AI 朗读 + 卡片展示
  risk_tags: string[];
  difficulty: 1 | 2 | 3;
  reference_rule?: string;
  category1?: string;
}

export const SCENARIOS: Record<string, Scenario[]> = {
  "10kV_Distribution_Ops": [
    {
      code: "10kv_001",
      title: "停电操作·标识牌异常",
      description:
        "你接到调度令，需要对 10kV 某线路停电检修。到达现场后发现该线路开关柜上「禁止合闸，有人工作」的标识牌歪了，快要掉下来。你接下来怎么处理？",
      risk_tags: ["误操作风险", "接地保护缺失"],
      difficulty: 1,
      reference_rule: "DL 408-1991 电业安全工作规程",
    },
    {
      code: "10kv_002",
      title: "设备异常·焦糊味处置",
      description:
        "你在巡视中发现 10kV 开关柜内有轻微焦糊味，电流表显示正常，但柜体温度比平时高 5°C。现在是用电高峰期，上级要求优先保供电。你怎么做？",
      risk_tags: ["设备过热风险", "带病运行风险"],
      difficulty: 2,
    },
    {
      code: "10kv_003",
      title: "低压侧漏电·客户不允许停电",
      description:
        "现场一台变压器低压侧漏电，客户要求立即抢修，不允许停电。同事说可以「快进快出」带电处理。你是现场负责人，怎么决策？",
      risk_tags: ["违章带电作业", "触电风险"],
      difficulty: 3,
    },
  ],

  "Substation_Inspection": [
    {
      code: "sub_001",
      title: "主变油位偏低·未见明显漏油",
      description:
        "你在 110kV 变电站进行例行夜巡，发现主变压器油位计读数比上次低约 5mm，外观未见明显漏油点，变压器运行正常。你如何处理？",
      risk_tags: ["变压器油位异常", "隐患上报缺失"],
      difficulty: 1,
    },
    {
      code: "sub_002",
      title: "220kV 线路差动保护动作",
      description:
        "夜班 02:00，220kV 线路差动保护动作跳闸，重合闸未动作，监控后台显示无故障录波。调度要求你 15 分钟内汇报原因。你的排查顺序是什么？",
      risk_tags: ["继电保护误动", "未核实强送风险"],
      difficulty: 2,
    },
    {
      code: "sub_003",
      title: "陌生人翻越围栏进入高压区",
      description:
        "你发现一个陌生人翻越围栏进入了变电站高压区，此人穿着工人服但无证件，声称是来检修空调的，距最近带电设备约 3 米。你怎么处置？",
      risk_tags: ["无证人员入侵", "人身安全风险"],
      difficulty: 3,
    },
  ],

  "Photovoltaic_Ops": [
    {
      code: "pv_001",
      title: "组件裂纹·发电量偏低",
      description:
        "你在检查屋顶光伏阵列时，发现有 3 块组件表面有明显裂纹，但逆变器显示该串发电正常，只是略低于其他串。你怎么处理？",
      risk_tags: ["组件隐裂", "热斑风险"],
      difficulty: 1,
    },
    {
      code: "pv_002",
      title: "逆变器离网保护动作·正在下雨",
      description:
        "一台 50kW 组串式逆变器突然离网保护动作，显示「电网电压异常」，但 EMS 后台显示电网电压在正常范围。外面正在下雨，你一个人在场。你的处理步骤？",
      risk_tags: ["逆变器故障诊断", "湿滑环境高处风险"],
      difficulty: 2,
    },
    {
      code: "pv_003",
      title: "直流汇流箱接线端发黑·光伏已发电",
      description:
        "清晨上岗，你在直流汇流箱旁闻到焦糊味，打开箱盖发现一路熔断器接线端发黑，温度明显偏高。光伏板此时已在发电。你怎么操作？",
      risk_tags: ["直流弧光风险", "直流灭弧难度"],
      difficulty: 3,
    },
  ],

  "High_Voltage_Work": [
    {
      code: "hv_001",
      title: "作业前·远处雷声是否开工",
      description:
        "你即将进行 10kV 绝缘手套作业法更换跌落熔断器。到达现场后发现天空有远处雷声，目测雷暴中心约 15 公里外。工期很紧，队长说「没关系，快点干完」。你怎么表态？",
      risk_tags: ["雷电天气违章作业"],
      difficulty: 1,
      reference_rule: "GB 26860-2011 电力安全工作规程",
    },
    {
      code: "hv_002",
      title: "绝缘操作杆有划痕·备用在 30 公里外",
      description:
        "作业前检查时，你发现绝缘操作杆有一条约 2cm 的浅划痕，绝缘电阻测试仪示数 9800MΩ（合格值≥10000MΩ）。备用工器具在 30 公里外的库房，时间紧张。你怎么决定？",
      risk_tags: ["工器具不合格使用", "绝缘击穿风险"],
      difficulty: 2,
    },
    {
      code: "hv_003",
      title: "35kV 作业中配合人员突然中暑",
      description:
        "你在 35kV 带电更换绝缘子作业中，配合人员突然因中暑失去意识，倒在安全距离之外。现场只剩你一人，仍持续保持绝缘遮蔽状态。你如何应对？",
      risk_tags: ["现场急救", "孤立高风险作业"],
      difficulty: 3,
    },
  ],
};

export const DIFFICULTY_LABEL: Record<number, string> = {
  1: "基础",
  2: "进阶",
  3: "高阶",
};

export const DIFFICULTY_COLOR: Record<number, string> = {
  1: "#22c55e",
  2: "#f97316",
  3: "#ef4444",
};

/** 从指定岗位随机取一个情景 */
export function pickScenario(jobType: string): Scenario {
  const list = SCENARIOS[jobType] ?? SCENARIOS["10kV_Distribution_Ops"];
  return list[Math.floor(Math.random() * list.length)];
}

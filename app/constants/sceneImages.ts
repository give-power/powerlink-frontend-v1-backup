// ─── 场景图片数据库 ────────────────────────────────────────────
// 来源：标注后场景图片，用于测评问卷中的场景识别题
// 图片存放路径：/public/images/scenes/

export type SceneCategory =
  | "更换避雷器"
  | "高空作业"
  | "验电挂地线"
  | "拆除接地线"
  | "佩戴绝缘手套"
  | "检查避雷器"
  | "确认工作票并签字"
  | "工作票签字确认"
  | "作业前准备"
  | "检查工器具"
  | "检查场站设备"
  | "现场安全交底"
  | "现场监护作业"
  | "培土加固"
  | "合上低压总开关"
  | "打电话"
  | "违规操作"
  | "正常作业";

export type ViolationType =
  | "未佩戴绝缘手套"
  | "遗留工具未清理"
  | null;

export interface SceneImage {
  /** 文件名（含扩展名） */
  filename: string;
  /** 图片在 public 目录下的 URL 路径 */
  src: string;
  /** 场景标签（中文，用于题目展示） */
  label: string;
  /** 分类 */
  category: SceneCategory;
  /** 是否为违规操作场景 */
  isViolation: boolean;
  /** 违规类型（若有） */
  violationType: ViolationType;
  /** 来自 manifest 的图像描述 */
  description: string;
  /** 作业步骤序号（10kV 更换避雷器流程，null 表示非该流程步骤） */
  workflowStep: number | null;
  /** 适合出题的维度标签（D1-D6 对应高压作业能力评估维度） */
  dimensions: string[];
}

const BASE = "/images/scenes";

export const SCENE_IMAGES: SceneImage[] = [
  {
    filename: "作业前准备_01.jpg",
    src: `${BASE}/作业前准备_01.jpg`,
    label: "作业前准备",
    category: "作业前准备",
    isViolation: false,
    violationType: null,
    description: "工人进入现场前的作业准备工作，包括穿戴安全防护装备、检查工具材料等。",
    workflowStep: 1,
    dimensions: ["D1", "D2"],
  },
  {
    filename: "佩戴绝缘手套_01.jpg",
    src: `${BASE}/佩戴绝缘手套_01.jpg`,
    label: "佩戴绝缘手套",
    category: "佩戴绝缘手套",
    isViolation: false,
    violationType: null,
    description: "工作人员将红色绝缘手套戴在手上，符合电力作业前的标准安全准备步骤。",
    workflowStep: 4,
    dimensions: ["D2", "D3"],
  },
  {
    filename: "合上台变JP柜低压总开关_01.jpg",
    src: `${BASE}/合上台变JP柜低压总开关_01.jpg`,
    label: "合上低压总开关",
    category: "合上低压总开关",
    isViolation: false,
    violationType: null,
    description: "10kV线路计划停电工作中更换避雷器完成后，合上台变JP柜低压总开关以恢复供电。",
    workflowStep: 12,
    dimensions: ["D1", "D4"],
  },
  {
    filename: "培土加固、打好临时拉线或支好架杆_01.jpg",
    src: `${BASE}/培土加固、打好临时拉线或支好架杆_01.jpg`,
    label: "培土加固杆塔",
    category: "培土加固",
    isViolation: false,
    violationType: null,
    description: "杆塔位于沙地存在基础不稳风险，需先培土加固、打好临时拉线，符合《配电安全工作规程》6.2.1(4)规定。",
    workflowStep: 3,
    dimensions: ["D1", "D2"],
  },
  {
    filename: "工作票签字确认_02.jpg",
    src: `${BASE}/工作票签字确认_02.jpg`,
    label: "工作票签字确认",
    category: "工作票签字确认",
    isViolation: false,
    violationType: null,
    description: "作业人员确认工作票内容并签字，符合电力作业前安全规程要求。",
    workflowStep: 2,
    dimensions: ["D5", "D6"],
  },
  {
    filename: "打电话_01.jpg",
    src: `${BASE}/打电话_01.jpg`,
    label: "联系调度/汇报",
    category: "打电话",
    isViolation: false,
    violationType: null,
    description: "工作人员手持电话进行通话，可能为作业前联系调度或汇报工作进度。",
    workflowStep: null,
    dimensions: ["D5"],
  },
  {
    filename: "拆除接地线_01.jpg",
    src: `${BASE}/拆除接地线_01.jpg`,
    label: "拆除接地线",
    category: "拆除接地线",
    isViolation: false,
    violationType: null,
    description: "更换避雷器完成后，按规程拆除接地线，属于10kV线路停电作业收尾安全步骤。",
    workflowStep: 11,
    dimensions: ["D1", "D3"],
  },
  {
    filename: "未戴绝缘手套进行验电操作_01.jpg",
    src: `${BASE}/未戴绝缘手套进行验电操作_01.jpg`,
    label: "未戴绝缘手套验电（违规）",
    category: "违规操作",
    isViolation: true,
    violationType: "未佩戴绝缘手套",
    description: "作业人员在10kV线路验电时未佩戴绝缘手套，违反安全规程，存在触电风险。",
    workflowStep: 5,
    dimensions: ["D2", "D3"],
  },
  {
    filename: "检查场站设备_01.jpg",
    src: `${BASE}/检查场站设备_01.jpg`,
    label: "检查场站设备",
    category: "检查场站设备",
    isViolation: false,
    violationType: null,
    description: "工作人员对场站内设备进行检查，属于作业前设备状态确认流程。",
    workflowStep: null,
    dimensions: ["D1", "D4"],
  },
  {
    filename: "检查工器具_01.jpg",
    src: `${BASE}/检查工器具_01.jpg`,
    label: "检查工器具",
    category: "检查工器具",
    isViolation: false,
    violationType: null,
    description: "作业人员在作业前对所用工器具进行检查和清点，符合安全规程要求。",
    workflowStep: 1,
    dimensions: ["D2", "D4"],
  },
  {
    filename: "检查避雷器_01.jpg",
    src: `${BASE}/检查避雷器_01.jpg`,
    label: "检查待装避雷器",
    category: "检查避雷器",
    isViolation: false,
    violationType: null,
    description: "工作人员戴手套对待装避雷器进行检查，属于10kV线路计划停电工作第七步。",
    workflowStep: 7,
    dimensions: ["D1", "D3"],
  },
  {
    filename: "现场安全交底_01.jpg",
    src: `${BASE}/现场安全交底_01.jpg`,
    label: "现场安全交底",
    category: "现场安全交底",
    isViolation: false,
    violationType: null,
    description: "班组长在作业前向全体作业人员进行安全技术交底，强调作业风险和安全注意事项。",
    workflowStep: 2,
    dimensions: ["D5", "D6"],
  },
  {
    filename: "现场监护作业_01.jpg",
    src: `${BASE}/现场监护作业_01.jpg`,
    label: "现场监护作业",
    category: "现场监护作业",
    isViolation: false,
    violationType: null,
    description: "专人在作业现场进行监护，确保高空作业安全，符合电力作业安全规程要求。",
    workflowStep: null,
    dimensions: ["D5", "D6"],
  },
  {
    filename: "确认工作票并签字_01.jpg",
    src: `${BASE}/确认工作票并签字_01.jpg`,
    label: "确认工作票并签字",
    category: "确认工作票并签字",
    isViolation: false,
    violationType: null,
    description: "三名作业人员确认工作票内容，其中一人手持文件、另两人查看并准备签字，属于停电作业第二步。",
    workflowStep: 2,
    dimensions: ["D5", "D6"],
  },
  {
    filename: "遗留工具未清理_01.jpg",
    src: `${BASE}/遗留工具未清理_01.jpg`,
    label: "遗留工具未清理（违规）",
    category: "违规操作",
    isViolation: true,
    violationType: "遗留工具未清理",
    description: "避雷器上仍夹有工具未取走，违反《配电安全工作规程》3.7.1规定，工作完工后须清扫整理现场。",
    workflowStep: 12,
    dimensions: ["D2", "D3"],
  },
  {
    filename: "验电挂地线_01.jpg",
    src: `${BASE}/验电挂地线_01.jpg`,
    label: "验电挂地线",
    category: "验电挂地线",
    isViolation: false,
    violationType: null,
    description: "工人在10kV线路杆塔上进行验电并挂接地线，属于停电作业第五步安全措施。",
    workflowStep: 5,
    dimensions: ["D1", "D2", "D3"],
  },
  {
    filename: "高空作业_01.png",
    src: `${BASE}/高空作业_01.png`,
    label: "高空电杆作业",
    category: "高空作业",
    isViolation: false,
    violationType: null,
    description: "工人佩戴安全帽和安全带攀爬电线杆进行电力设备操作，地面有工作人员配合，符合高空作业安全协作规范。",
    workflowStep: null,
    dimensions: ["D1", "D2"],
  },
  {
    filename: "高空作业_02.png",
    src: `${BASE}/高空作业_02.png`,
    label: "高空绝缘子作业",
    category: "高空作业",
    isViolation: false,
    violationType: null,
    description: "工人佩戴安全帽、全身式安全带，通过绳索固定在电杆上，正在对高压电线或绝缘子进行操作。",
    workflowStep: null,
    dimensions: ["D1", "D2"],
  },
  {
    filename: "高空作业_03.jpg",
    src: `${BASE}/高空作业_03.jpg`,
    label: "高空金属结构作业",
    category: "高空作业",
    isViolation: false,
    violationType: null,
    description: "工人佩戴安全帽、安全带，身处高处金属结构上，正在操作设备或工具，符合高空作业特征。",
    workflowStep: null,
    dimensions: ["D1", "D2"],
  },
  // 更换避雷器系列（16张）
  ...Array.from({ length: 16 }, (_, i) => ({
    filename: `更换避雷器_${String(i + 1).padStart(2, "0")}.jpg`,
    src: `${BASE}/更换避雷器_${String(i + 1).padStart(2, "0")}.jpg`,
    label: `更换避雷器操作（第${i + 1}帧）`,
    category: "更换避雷器" as SceneCategory,
    isViolation: false,
    violationType: null as ViolationType,
    description: "10kV线路计划停电工作中更换避雷器的标准作业过程。",
    workflowStep: 8,
    dimensions: ["D1", "D3", "D4"],
  })),
];

// ─── 按类别分组 ───────────────────────────────────────────────
export const SCENE_IMAGES_BY_CATEGORY = SCENE_IMAGES.reduce<
  Record<string, SceneImage[]>
>((acc, img) => {
  const key = img.category;
  if (!acc[key]) acc[key] = [];
  acc[key].push(img);
  return acc;
}, {});

// ─── 违规场景（用于判断题/纠错题） ───────────────────────────
export const VIOLATION_SCENES = SCENE_IMAGES.filter(img => img.isViolation);

// ─── 正常作业场景 ─────────────────────────────────────────────
export const NORMAL_SCENES = SCENE_IMAGES.filter(img => !img.isViolation);

// ─── 按维度筛选 ───────────────────────────────────────────────
export function getScenesByDimension(dimension: string): SceneImage[] {
  return SCENE_IMAGES.filter(img => img.dimensions.includes(dimension));
}

// ─── 随机抽题辅助函数 ─────────────────────────────────────────
/** 从场景库随机抽取 n 张，可指定类别或维度 */
export function sampleScenes(
  n: number,
  opts?: { category?: SceneCategory; dimension?: string; includeViolations?: boolean }
): SceneImage[] {
  let pool = SCENE_IMAGES;
  if (opts?.category) pool = pool.filter(img => img.category === opts.category);
  if (opts?.dimension) pool = pool.filter(img => img.dimensions.includes(opts.dimension!));
  if (opts?.includeViolations === false) pool = pool.filter(img => !img.isViolation);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

// ─── 标准问卷题目模板 ─────────────────────────────────────────
export type QuestionType = "identify" | "violation_check" | "sequence" | "multi_choice";

export interface SceneQuestion {
  type: QuestionType;
  /** 题目提示文字 */
  prompt: string;
  /** 场景图片 */
  image: SceneImage;
  /** 选项（用于选择题） */
  options?: string[];
  /** 正确答案 */
  answer: string | string[];
  /** 对应的维度 */
  dimension: string;
  /** 题目分值 */
  score: number;
}

/** 根据场景图片生成标准识别题 */
export function makeIdentifyQuestion(img: SceneImage): SceneQuestion {
  const distractors: string[] = SCENE_IMAGES
    .filter(s => s.filename !== img.filename && s.category !== img.category)
    .slice(0, 3)
    .map(s => s.label);
  const options = [...distractors, img.label].sort(() => Math.random() - 0.5);
  return {
    type: "identify",
    prompt: "请识别图中展示的作业场景，选择最准确的描述：",
    image: img,
    options,
    answer: img.label,
    dimension: img.dimensions[0] ?? "D1",
    score: 5,
  };
}

/** 根据违规场景生成判断题 */
export function makeViolationQuestion(img: SceneImage): SceneQuestion {
  return {
    type: "violation_check",
    prompt: "请观察图中作业行为，判断是否存在安全违规：",
    image: img,
    options: ["符合规范，无违规", "存在安全违规，需立即纠正"],
    answer: img.isViolation ? "存在安全违规，需立即纠正" : "符合规范，无违规",
    dimension: img.dimensions[0] ?? "D2",
    score: 8,
  };
}

/**
 * Insurance Risk Index (IRI) Model
 * 项目保险综合风险评分模型
 *
 * IRI = 0.35×W + 0.20×C + 0.25×P + 0.20×E
 * 范围：0～100，分数越高 = 风险越高
 */

// ─── Enums ────────────────────────────────────────────────────────────────────

export type ConfidenceLevel = "high" | "medium" | "low";
export type RiskLevel = "低风险" | "中风险" | "高风险" | "极高风险";
export type JobType =
  | "带电作业工"
  | "高压电工"
  | "高空线路工"
  | "普通线路架设"
  | "安全员"
  | "辅助工"
  | "土建施工工"
  | "焊接工"
  | "起重工";

export type WorkTicketType = "电气施工作业票" | "土建施工作业票";
export type VoltageLevel = "10kV" | "35kV" | "110kV" | "220kV" | "500kV" | "低压";
export type WorkCondition = "停电作业" | "带电作业" | "临近带电体" | "高空作业" | "受限空间" | "动火作业";

// ─── IRI Output ───────────────────────────────────────────────────────────────

export interface IRIResult {
  iri: number;                        // 0-100 综合风险分
  riskLevel: RiskLevel;
  premiumCoefficient: number;         // 保费系数，如 1.0 / 1.15 / 1.35 / 1.60
  requiresManualReview: boolean;      // 是否建议人工核保
  requiresRetrainingBeforeInsure: boolean; // 是否建议补训后再投保
  breakdown: {
    W: number;  // 工人层风险分
    C: number;  // 班组层风险分
    P: number;  // 项目层风险分
    E: number;  // 企业管理层风险分
  };
}

// ─── IRI Mapping Table ────────────────────────────────────────────────────────

export const IRI_RISK_MAPPING: Array<{
  minIRI: number;
  maxIRI: number;
  riskLevel: RiskLevel;
  premiumCoefficient: number;
  requiresManualReview: boolean;
  requiresRetraining: boolean;
}> = [
  { minIRI: 0,  maxIRI: 39,  riskLevel: "低风险",   premiumCoefficient: 1.00, requiresManualReview: false, requiresRetraining: false },
  { minIRI: 40, maxIRI: 59,  riskLevel: "中风险",   premiumCoefficient: 1.15, requiresManualReview: false, requiresRetraining: false },
  { minIRI: 60, maxIRI: 79,  riskLevel: "高风险",   premiumCoefficient: 1.35, requiresManualReview: true,  requiresRetraining: false },
  { minIRI: 80, maxIRI: 100, riskLevel: "极高风险", premiumCoefficient: 1.60, requiresManualReview: true,  requiresRetraining: true  },
];

// ─── IRI Weights ──────────────────────────────────────────────────────────────

export const IRI_WEIGHTS = {
  W: 0.35,  // 工人层
  C: 0.20,  // 班组层
  P: 0.25,  // 项目层
  E: 0.20,  // 企业管理层
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER 1: Worker Risk 工人层风险
// ═══════════════════════════════════════════════════════════════════════════════

export interface WorkerRiskInput {
  worker_id: string;
  job_type: JobType;
  technical_score: number;        // 0-100 技术能力（高分=好）
  safety_score: number;           // 0-100 安全意识（高分=好）
  compliance_score: number;       // 0-100 规范执行度（高分=好）
  management_score: number;       // 0-100 管理配合度（高分=好）
  risk_tags_count: number;        // 风险标签数量
  high_risk_tag: boolean;         // 是否存在高风险标签
  high_risk_tag_count?: number;   // 高风险标签数量（>1时触发上限修正）
  review_required: boolean;       // 是否建议人工复核
  feedback_negative_count: number; // 历史负反馈次数
  training_completed: boolean;    // 是否完成补训
  confidence_level: ConfidenceLevel;
  post_match_score: number;       // 0-100 岗位匹配度
}

/** 岗位风险权重 */
export const JOB_TYPE_WEIGHTS: Record<JobType, number> = {
  "带电作业工":   1.3,
  "高压电工":     1.2,
  "高空线路工":   1.2,
  "普通线路架设": 1.0,
  "焊接工":       1.1,
  "起重工":       1.1,
  "安全员":       0.9,
  "土建施工工":   0.9,
  "辅助工":       0.8,
};

/** 历史负反馈修正值 */
export const NEGATIVE_FEEDBACK_CORRECTION: Record<string, number> = {
  "0": 0,
  "1": 10,
  "2": 20,
  "3+": 30,
};

/** 计算单个工人风险分 W_single (0-100) */
export function calcWorkerSingleRisk(w: WorkerRiskInput): number {
  // 1. 基础风险转换（高分=好 → 高分=风险高）
  const techRisk       = 100 - w.technical_score;
  const safetyRisk     = 100 - w.safety_score;
  const complianceRisk = 100 - w.compliance_score;
  const mgmtRisk       = 100 - w.management_score;

  // 2. 历史负反馈修正
  const fbKey = w.feedback_negative_count >= 3 ? "3+" : String(w.feedback_negative_count);
  const feedbackCorrection = NEGATIVE_FEEDBACK_CORRECTION[fbKey] ?? 0;

  // 3. W_single 基础分
  let score =
    0.30 * safetyRisk +
    0.30 * complianceRisk +
    0.20 * techRisk +
    0.10 * mgmtRisk +
    0.10 * feedbackCorrection;

  // 4. 特殊加权规则
  // 规则A：高风险标签修正
  if (w.high_risk_tag) {
    const count = w.high_risk_tag_count ?? 1;
    score += count > 1 ? 15 : 10;
  }
  // 规则B：待复核修正
  if (w.review_required) score += 8;
  // 规则C：低置信度修正
  if (w.confidence_level === "low") score += 5;
  // 规则D：岗位不匹配修正
  if (w.post_match_score < 60) score += 10;
  else if (w.post_match_score < 75) score += 5;

  return Math.min(100, Math.max(0, score));
}

/** 计算工人层汇总分 W（岗位加权平均）*/
export function calcWorkerLayerRisk(workers: WorkerRiskInput[]): number {
  if (workers.length === 0) return 0;
  let weightedSum = 0;
  let totalWeight = 0;
  for (const w of workers) {
    const weight = JOB_TYPE_WEIGHTS[w.job_type] ?? 1.0;
    weightedSum += calcWorkerSingleRisk(w) * weight;
    totalWeight += weight;
  }
  return Math.min(100, weightedSum / totalWeight);
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER 2: Crew Risk 班组层风险
// ═══════════════════════════════════════════════════════════════════════════════

export interface CrewRiskInput {
  crew_id: string;
  crew_size: number;                  // 班组人数
  high_risk_worker_ratio: number;     // 0-1 高风险工人占比
  supervisor_qualified: boolean;      // 班组长资质是否合格
  supervisor_experience_years: number; // 班组长从业年限
  safety_officer_present: boolean;    // 是否配备安全员
  new_worker_ratio: number;           // 0-1 新进人员占比（<1年）
  avg_worker_risk_score: number;      // 0-100 班组平均工人风险分（= W）
  past_incident_count: number;        // 近1年事故/险情次数
  training_pass_rate: number;         // 0-100 培训通过率
}

/** 计算班组层风险分 C (0-100) */
export function calcCrewLayerRisk(c: CrewRiskInput): number {
  let score = 0;

  // 班组平均风险（承接W层）
  score += 0.30 * c.avg_worker_risk_score;

  // 高风险工人占比
  score += 0.20 * (c.high_risk_worker_ratio * 100);

  // 新进人员占比（经验不足风险）
  score += 0.15 * (c.new_worker_ratio * 100);

  // 培训通过率风险转换
  score += 0.15 * (100 - c.training_pass_rate);

  // 历史事故修正
  const incidentBonus = Math.min(30, c.past_incident_count * 10);
  score += 0.10 * incidentBonus;

  // 班组长资质修正
  if (!c.supervisor_qualified) score += 10;
  else if (c.supervisor_experience_years < 3) score += 5;

  // 无安全员修正
  if (!c.safety_officer_present) score += 8;

  return Math.min(100, Math.max(0, score));
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER 3: Project Risk 项目层风险
// 来源：施工作业票（电气施工作业票 / 土建施工作业票）
// ═══════════════════════════════════════════════════════════════════════════════

export interface ProjectRiskInput {
  project_id: string;
  ticket_type: WorkTicketType;        // 作业票类型

  // ── 来自施工作业票核心字段 ──────────────────────────
  work_conditions: WorkCondition[];   // 作业条件（可多选）
  voltage_level?: VoltageLevel;       // 电压等级（电气票）
  work_height_meters?: number;        // 作业高度（米）
  worker_count: number;               // 本次作业人数
  duration_days: number;              // 施工周期（天）
  has_special_operations: boolean;    // 是否含特种作业
  cross_voltage_work: boolean;        // 是否跨电压等级作业
  night_work: boolean;                // 是否含夜间作业
  weather_risk: boolean;              // 作业期间是否有恶劣天气预警

  // ── 项目管理字段 ────────────────────────────────────
  site_inspection_passed: boolean;    // 现场勘察是否通过
  emergency_plan_ready: boolean;      // 应急预案是否就绪
  equipment_inspection_passed: boolean; // 设备/工器具检验是否通过
  subcontractor_involved: boolean;    // 是否涉及二包单位
  historical_accident_site: boolean;  // 是否为历史事故地点
}

/** 作业条件风险权重 */
export const WORK_CONDITION_RISK: Record<WorkCondition, number> = {
  "停电作业":    10,
  "带电作业":    35,
  "临近带电体":  25,
  "高空作业":    20,
  "受限空间":    20,
  "动火作业":    15,
};

/** 电压等级风险附加分 */
export const VOLTAGE_RISK_BONUS: Record<VoltageLevel, number> = {
  "低压":   0,
  "10kV":   5,
  "35kV":   10,
  "110kV":  18,
  "220kV":  25,
  "500kV":  35,
};

/** 计算项目层风险分 P (0-100) */
export function calcProjectLayerRisk(p: ProjectRiskInput): number {
  let score = 0;

  // 1. 作业条件风险（取最高的两项求均值，避免单项叠加过高）
  const conditionScores = p.work_conditions.map((c) => WORK_CONDITION_RISK[c]).sort((a, b) => b - a);
  const topTwoAvg = conditionScores.length > 0
    ? (conditionScores[0] + (conditionScores[1] ?? 0)) / 2
    : 0;
  score += topTwoAvg;

  // 2. 电压等级附加分（电气票）
  if (p.voltage_level) {
    score += VOLTAGE_RISK_BONUS[p.voltage_level];
  }

  // 3. 高空作业高度修正
  if (p.work_height_meters) {
    if (p.work_height_meters >= 30) score += 15;
    else if (p.work_height_meters >= 10) score += 8;
    else if (p.work_height_meters >= 2) score += 3;
  }

  // 4. 特种作业
  if (p.has_special_operations) score += 10;

  // 5. 跨电压等级
  if (p.cross_voltage_work) score += 8;

  // 6. 夜间作业
  if (p.night_work) score += 6;

  // 7. 恶劣天气预警
  if (p.weather_risk) score += 10;

  // 8. 二包单位涉及
  if (p.subcontractor_involved) score += 8;

  // 9. 历史事故地点
  if (p.historical_accident_site) score += 12;

  // 10. 管理缺失扣分（反向）
  if (!p.site_inspection_passed) score += 10;
  if (!p.emergency_plan_ready) score += 8;
  if (!p.equipment_inspection_passed) score += 12;

  // 11. 施工周期风险（长工期累积风险）
  if (p.duration_days > 30) score += 5;
  else if (p.duration_days > 7) score += 2;

  return Math.min(100, Math.max(0, score));
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAYER 4: Enterprise Management Risk 企业管理层风险
// ═══════════════════════════════════════════════════════════════════════════════

export interface EnterpriseRiskInput {
  enterprise_id: string;
  qualification_level: "特级" | "一级" | "二级" | "三级" | "无资质";
  safety_license_valid: boolean;        // 安全生产许可证是否有效
  annual_accident_count: number;        // 近一年事故次数
  annual_near_miss_count: number;       // 近一年险情次数
  training_system_established: boolean; // 培训体系是否健全
  worker_file_completeness: number;     // 0-100 工人档案完整度
  compliance_audit_score: number;       // 0-100 合规审核得分（高分=好）
  subcontract_management_score: number; // 0-100 二包管理得分（高分=好）
  blacklist_flag: boolean;              // 是否在行业黑名单
}

/** 资质等级风险基础分 */
export const QUALIFICATION_RISK: Record<EnterpriseRiskInput["qualification_level"], number> = {
  "特级": 0,
  "一级": 5,
  "二级": 15,
  "三级": 25,
  "无资质": 50,
};

/** 计算企业管理层风险分 E (0-100) */
export function calcEnterpriseLayerRisk(e: EnterpriseRiskInput): number {
  let score = 0;

  // 资质基础分
  score += QUALIFICATION_RISK[e.qualification_level];

  // 安全生产许可证失效
  if (!e.safety_license_valid) score += 20;

  // 黑名单标记（直接高分）
  if (e.blacklist_flag) score += 40;

  // 事故历史
  score += Math.min(20, e.annual_accident_count * 8);
  score += Math.min(10, e.annual_near_miss_count * 2);

  // 管理能力（高分=好 → 风险转换）
  score += 0.15 * (100 - e.compliance_audit_score);
  score += 0.10 * (100 - e.subcontract_management_score);
  score += 0.05 * (100 - e.worker_file_completeness);

  // 培训体系缺失
  if (!e.training_system_established) score += 8;

  return Math.min(100, Math.max(0, score));
}

// ═══════════════════════════════════════════════════════════════════════════════
// IRI 综合计算
// ═══════════════════════════════════════════════════════════════════════════════

export interface IRIInput {
  workers: WorkerRiskInput[];
  crew: CrewRiskInput;
  project: ProjectRiskInput;
  enterprise: EnterpriseRiskInput;
}

export function calcIRI(input: IRIInput): IRIResult {
  const W = calcWorkerLayerRisk(input.workers);

  // 班组层的平均工人风险分承接自W
  const crewInput: CrewRiskInput = {
    ...input.crew,
    avg_worker_risk_score: W,
  };
  const C = calcCrewLayerRisk(crewInput);
  const P = calcProjectLayerRisk(input.project);
  const E = calcEnterpriseLayerRisk(input.enterprise);

  const iri = Math.round(
    IRI_WEIGHTS.W * W +
    IRI_WEIGHTS.C * C +
    IRI_WEIGHTS.P * P +
    IRI_WEIGHTS.E * E
  );

  const mapping = IRI_RISK_MAPPING.find((m) => iri >= m.minIRI && iri <= m.maxIRI)!;

  return {
    iri,
    riskLevel: mapping.riskLevel,
    premiumCoefficient: mapping.premiumCoefficient,
    requiresManualReview: mapping.requiresManualReview,
    requiresRetrainingBeforeInsure: mapping.requiresRetraining,
    breakdown: { W, C, P, E },
  };
}

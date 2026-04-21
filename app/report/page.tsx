"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

// ─── 设计 Token ────────────────────────────────────────────────
const C = {
  bg:        "#080f1e",
  surface:   "#0d1628",
  surfaceHi: "#111d35",
  border:    "rgba(255,255,255,0.07)",
  borderHi:  "rgba(255,255,255,0.14)",
  yellow:    "#f59e0b",
  cyan:      "#22d3ee",
  green:     "#4ade80",
  red:       "#f87171",
  orange:    "#fb923c",
  text:      "#e2e8f0",
  muted:     "rgba(148,163,184,0.65)",
  accent:    "#3b82f6",
};

// ─── 左侧导航项 ────────────────────────────────────────────────
const NAV_ITEMS = [
  { key: "overview",   icon: "总", label: "首页总览" },
  { key: "projects",   icon: "项", label: "项目需求创建" },
  { key: "teams",      icon: "组", label: "班组 & 风险画像" },
  { key: "workers",    icon: "工", label: "自有工人库" },
  { key: "coverage",   icon: "析", label: "项目覆盖分析" },
  { key: "collab",     icon: "协", label: "缺口协作推荐" },
  { key: "risk",       icon: "警", label: "风险预警 & 通知" },
  { key: "onboarding", icon: "邀", label: "测评邀约管理" },
  { key: "billing",    icon: "订", label: "订阅与账单" },
  { key: "insurance",  icon: "险", label: "保险报价" },
];

// ─── Mock 数据 ─────────────────────────────────────────────────
const PROJECTS = [
  { id: 1, name: "厦门220kV翔安变扩建工程", location: "福建厦门", status: "进行中", jobs: ["高压带电作业员", "变电站值班员"], needed: 12, matched: 8, voltage: "220kV", urgency: "高", urgent: true },
  { id: 2, name: "漳州光伏储能EPC项目", location: "福建漳州", status: "招募中", jobs: ["光伏运维技师"], needed: 6, matched: 2, voltage: "35kV", urgency: "中", urgent: false },
  { id: 3, name: "福州110kV配网改造", location: "福建福州", status: "进行中", jobs: ["10kV配电运维", "电缆敷设工"], needed: 18, matched: 15, voltage: "110kV", urgency: "低", urgent: false },
  { id: 4, name: "泉州工业园供电增容", location: "福建泉州", status: "待启动", jobs: ["变压器检修工"], needed: 4, matched: 0, voltage: "10kV", urgency: "高", urgent: true },
];

const TEAMS = [
  { id: 1, captain: "陈志远", team: "志远电力班组", size: 15, certCoverage: 92, skillCoverage: 88, voltageExp: "220kV", mgmtScore: 91, matchScore: 94, risk: null },
  { id: 2, captain: "王大力", team: "大力施工队", size: 8, certCoverage: 78, skillCoverage: 75, voltageExp: "110kV", mgmtScore: 82, matchScore: 81, risk: "2人证书即将到期" },
  { id: 3, captain: "林建明", team: "建明光伏维护队", size: 6, certCoverage: 95, skillCoverage: 90, voltageExp: "35kV", mgmtScore: 88, matchScore: 87, risk: null },
  { id: 4, captain: "张振华", team: "振华电缆班", size: 10, certCoverage: 65, skillCoverage: 70, voltageExp: "10kV", mgmtScore: 68, matchScore: 62, risk: "胜任力偏低，配合度不稳" },
];

const WORKERS = [
  { id: 1, name: "张建国", captain: "陈志远", job: "10kV配电运维", voltage: "10kV", compScore: 78, mgmtScore: 85, status: "可用", alert: false },
  { id: 2, name: "刘海山", captain: "陈志远", job: "高压带电作业员", voltage: "220kV", compScore: 88, mgmtScore: 92, status: "进场中", alert: false },
  { id: 3, name: "赵磊",   captain: "王大力", job: "变电站值班员", voltage: "110kV", compScore: 71, mgmtScore: 77, status: "可用", alert: false },
  { id: 4, name: "李小龙", captain: "张振华", job: "光伏运维技师", voltage: "35kV", compScore: 42, mgmtScore: 60, status: "测评未完成", alert: true },
  { id: 5, name: "周晓峰", captain: "张振华", job: "变电站值班员", voltage: "110kV", compScore: 38, mgmtScore: 55, status: "证书到期", alert: true },
  { id: 6, name: "陈浩",   captain: "林建明", job: "光伏运维技师", voltage: "35kV", compScore: 85, mgmtScore: 90, status: "可用", alert: false },
];

const RISKS = [
  { level: "高", label: "证书到期未更新", detail: "周晓峰 — 高压作业证 3月31日到期", person: "周晓峰" },
  { level: "高", label: "测评未完成，高风险岗位上岗", detail: "李小龙 — 光伏运维岗，置信度 42%", person: "李小龙" },
  { level: "中", label: "班组证书覆盖率偏低", detail: "振华电缆班 — 证书覆盖率仅 65%，低于70%警戒线", person: "张振华班" },
  { level: "中", label: "管理配合度偏低预警", detail: "张振华班 — 历史3次延误，配合度评分 68", person: "张振华班" },
  { level: "低", label: "项目人员缺口待补", detail: "漳州光伏项目 — 还缺4人，距开工15天", person: "项目2" },
];

const TODOS = [
  { type: "urgent", text: "确认陈志远班组进场时间 — 翔安220kV项目" },
  { type: "urgent", text: "周晓峰证书到期提醒，需本人3天内处理" },
  { type: "normal", text: "李小龙测评报告待复核" },
  { type: "normal", text: "漳州项目缺口4人 — 查看协作推荐" },
  { type: "info",   text: "林建明班组画像已生成，可导出" },
];

const INVITES = [
  { id: 1, worker: "李小龙", job: "光伏运维技师",  captain: "张振华", sent: "2026-03-26", status: "待完成" },
  { id: 2, worker: "周晓峰", job: "变电站值班员",  captain: "张振华", sent: "2026-03-25", status: "已过期" },
  { id: 3, worker: "赵磊",   job: "变电站值班员",  captain: "王大力", sent: "2026-03-24", status: "已完成" },
  { id: 4, worker: "张建国", job: "10kV配电运维", captain: "陈志远", sent: "2026-03-20", status: "已完成" },
];

const MESSAGES = [
  { id: 1, type: "risk",   title: "周晓峰证书即将到期",       body: "高压作业证将于 3月31日 到期，请督促本人尽快续证。",             time: "今天 09:12", read: false },
  { id: 2, type: "collab", title: "协作申请已被确认",           body: "闽南电力工程有限公司已确认 C-001 资源授权，联系方式已解锁。",   time: "今天 08:45", read: false },
  { id: 3, type: "system", title: "林建明班组画像生成完成",     body: '建明光伏维护队能力画像已更新，可前往"能力风险画像"查看。',     time: "昨天 16:30", read: false },
  { id: 4, type: "risk",   title: "李小龙测评超时提醒",         body: "测评邀约已发出 5 天，仍未完成。建议联系班组长张振华跟进。",     time: "昨天 10:00", read: true  },
  { id: 5, type: "system", title: "系统更新：协作推荐算法优化", body: "岗位匹配算法已更新，推荐准确率提升约 12%。",                   time: "3天前",      read: true  },
];

// ─── 缺口协作资源（匿名化）─────────────────────────────────────
type CollabStatus = "可协作" | "归属方待确认" | "暂不可协作";
interface CollabResource {
  id: string; job: string; matchPct: number; safetyLv: string;
  cert: string; voltageExp: string; exp: string; orgType: string;
  superior: { type: string; org: string; contact: string };
  forProject: string; forJob: string;
  status: CollabStatus;
}

const COLLAB_RESOURCES: CollabResource[] = [
  {
    id: "C-001", job: "光伏运维技师", matchPct: 91, safetyLv: "A级",
    cert: "电工证·逆变器维护", voltageExp: "35kV", exp: "相似项目3个", orgType: "分包商班组",
    superior: { type: "分包商", org: "闽南电力工程有限公司", contact: "项目经理·张总" },
    forProject: "漳州光伏储能EPC项目", forJob: "光伏运维技师", status: "可协作",
  },
  {
    id: "C-002", job: "光伏运维技师", matchPct: 84, safetyLv: "B级",
    cert: "电工证·电气安规", voltageExp: "35kV", exp: "相似项目2个", orgType: "独立队长",
    superior: { type: "队长", org: "郑队承包班组", contact: "直接联系郑队" },
    forProject: "漳州光伏储能EPC项目", forJob: "光伏运维技师", status: "可协作",
  },
  {
    id: "C-003", job: "光伏运维技师", matchPct: 79, safetyLv: "B级",
    cert: "电工证", voltageExp: "10kV", exp: "相似项目1个", orgType: "分包商班组",
    superior: { type: "分包商", org: "泉海建设劳务有限公司", contact: "劳务负责人·林经理" },
    forProject: "漳州光伏储能EPC项目", forJob: "光伏运维技师", status: "归属方待确认",
  },
  {
    id: "C-004", job: "高压带电作业员", matchPct: 88, safetyLv: "A级",
    cert: "高压作业证·带电操作", voltageExp: "220kV", exp: "相似项目4个", orgType: "分包商班组",
    superior: { type: "分包商", org: "闽电建设工程有限公司", contact: "项目总监·陈总" },
    forProject: "厦门220kV翔安变扩建工程", forJob: "高压带电作业员", status: "可协作",
  },
  {
    id: "C-005", job: "变压器检修工", matchPct: 82, safetyLv: "B级",
    cert: "电工证·变压器检修", voltageExp: "10kV", exp: "相似项目2个", orgType: "独立队长",
    superior: { type: "队长", org: "吴队承包班组", contact: "直接联系吴队" },
    forProject: "泉州工业园供电增容", forJob: "变压器检修工", status: "可协作",
  },
  {
    id: "C-006", job: "变压器检修工", matchPct: 72, safetyLv: "C级",
    cert: "电工证", voltageExp: "10kV", exp: "相似项目1个", orgType: "分包商班组",
    superior: { type: "分包商", org: "华兴电力劳务队", contact: "班组负责人·郭师傅" },
    forProject: "泉州工业园供电增容", forJob: "变压器检修工", status: "暂不可协作",
  },
];

// ─── 子组件 ────────────────────────────────────────────────────
function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 3, height: 16, background: C.cyan, borderRadius: 2 }} />
        <span style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{title}</span>
      </div>
      {action && <span style={{ fontSize: 12, color: C.muted, cursor: "pointer" }}>{action}</span>}
    </div>
  );
}

function StatCard({ label, value, unit, color, sub }: { label: string; value: string | number; unit?: string; color: string; sub?: string }) {
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", gap: 14, alignItems: "stretch" }}>
      <div style={{ width: 3, borderRadius: 99, background: color, opacity: 0.75, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 11, color: C.muted, letterSpacing: "0.06em", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
          <span style={{ fontSize: 30, fontWeight: 900, color, fontFamily: "monospace", lineHeight: 1 }}>{value}</span>
          {unit && <span style={{ fontSize: 13, color: C.muted }}>{unit}</span>}
        </div>
        {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 5 }}>{sub}</div>}
      </div>
    </div>
  );
}

function ProjectCard({ p }: { p: typeof PROJECTS[0] }) {
  const matchPct = Math.round((p.matched / p.needed) * 100);
  return (
    <div style={{ background: C.surface, border: `1px solid ${p.urgent ? "rgba(248,113,113,0.25)" : C.border}`, borderRadius: 12, padding: "16px", position: "relative" }}>
      {p.urgent && (
        <div style={{ position: "absolute", top: 10, right: 10, fontSize: 11, padding: "3px 8px", background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 999, color: C.red, fontWeight: 800 }}>紧急</div>
      )}
      <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 5, paddingRight: 52 }}>{p.name}</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>{p.location} · {p.voltage}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 14 }}>
        {p.jobs.map(j => (
          <span key={j} style={{ fontSize: 11, padding: "3px 9px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 999, color: C.accent, fontWeight: 700 }}>{j}</span>
        ))}
      </div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: C.muted }}>班组匹配</span>
          <span style={{ fontSize: 12, fontFamily: "monospace", color: matchPct >= 80 ? C.green : C.orange }}>{p.matched}/{p.needed} 人</span>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.06)" }}>
          <div style={{ width: `${matchPct}%`, height: "100%", borderRadius: 99, background: matchPct >= 80 ? C.green : C.orange }} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {["查看详情", "覆盖分析", "协作申请"].map(btn => (
          <button key={btn} style={{ flex: 1, padding: "9px 0", background: btn === "覆盖分析" ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${btn === "覆盖分析" ? "rgba(245,158,11,0.3)" : C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: btn === "覆盖分析" ? C.yellow : C.muted, fontFamily: "inherit" }}>{btn}</button>
        ))}
      </div>
    </div>
  );
}

function TeamCard({ t }: { t: typeof TEAMS[0] }) {
  const matchColor = t.matchScore >= 85 ? C.green : t.matchScore >= 70 ? C.yellow : C.red;
  return (
    <div style={{ background: C.surface, border: `1px solid ${t.risk ? "rgba(251,146,60,0.2)" : C.border}`, borderRadius: 12, padding: "16px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{t.captain} 队长</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{t.team} · {t.size}人</div>
        </div>
        <div style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${matchColor}40`, background: `${matchColor}10`, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
          <span style={{ fontSize: 20, fontWeight: 900, color: matchColor, fontFamily: "monospace", lineHeight: 1 }}>{t.matchScore}</span>
          <span style={{ fontSize: 10, color: C.muted, letterSpacing: "0.06em", marginTop: 2 }}>匹配</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px", marginBottom: 12 }}>
        {[["证书覆盖", `${t.certCoverage}%`], ["技能覆盖", `${t.skillCoverage}%`], ["电压经验", t.voltageExp], ["管理配合", `${t.mgmtScore}分`]].map(([k, v]) => (
          <div key={k}><span style={{ fontSize: 11, color: C.muted }}>{k}：</span><span style={{ fontSize: 13, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>{v}</span></div>
        ))}
      </div>
      {t.risk && <div style={{ fontSize: 12, padding: "6px 10px", background: "rgba(251,146,60,0.08)", border: "1px solid rgba(251,146,60,0.2)", borderRadius: 6, color: C.orange, marginBottom: 12 }}>⚠ {t.risk}</div>}
      <div style={{ display: "flex", gap: 6 }}>
        {["班组详情", "能力画像", "发起协作申请"].map(btn => (
          <button key={btn} style={{ flex: 1, padding: "9px 0", background: btn === "发起协作申请" ? "rgba(34,211,238,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${btn === "发起协作申请" ? "rgba(34,211,238,0.25)" : C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: btn === "发起协作申请" ? C.cyan : C.muted, fontFamily: "inherit" }}>{btn}</button>
        ))}
      </div>
    </div>
  );
}

function WorkerTable({ workers }: { workers: typeof WORKERS }) {
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {["姓名", "所属队长/班组", "工种", "电压经验", "胜任力", "管理配合", "状态", "操作"].map(h => (
              <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: "0.04em" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {workers.map((w, i) => (
            <tr key={w.id} style={{ borderBottom: i < workers.length - 1 ? `1px solid ${C.border}` : "none", background: w.alert ? "rgba(248,113,113,0.03)" : "transparent" }}>
              <td style={{ padding: "12px 14px", fontSize: 14, fontWeight: 700, color: C.text }}>{w.alert && <span style={{ color: C.red, marginRight: 4, fontSize: 11 }}>●</span>}{w.name}</td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>{w.captain}</td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: C.text }}>{w.job}</td>
              <td style={{ padding: "12px 14px", fontSize: 13, fontFamily: "monospace", color: C.cyan }}>{w.voltage}</td>
              <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 13, fontFamily: "monospace", fontWeight: 700, color: w.compScore >= 75 ? C.green : w.compScore >= 60 ? C.yellow : C.red }}>{w.compScore}</span></td>
              <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 13, fontFamily: "monospace", color: w.mgmtScore >= 80 ? C.green : w.mgmtScore >= 65 ? C.yellow : C.red }}>{w.mgmtScore}</span></td>
              <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 999, fontWeight: 700, background: w.alert ? "rgba(248,113,113,0.12)" : "rgba(74,222,128,0.1)", border: `1px solid ${w.alert ? "rgba(248,113,113,0.25)" : "rgba(74,222,128,0.2)"}`, color: w.alert ? C.red : C.green }}>{w.status}</span></td>
              <td style={{ padding: "12px 14px" }}><button style={{ fontSize: 12, padding: "5px 12px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)", borderRadius: 6, cursor: "pointer", color: C.accent, fontWeight: 700, fontFamily: "inherit" }}>查看报告</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── 协作申请弹窗 ──────────────────────────────────────────────
function CollabApplyModal({
  resource, onClose, onConfirm,
}: {
  resource: CollabResource;
  onClose: () => void;
  onConfirm: (id: string, msg: string) => void;
}) {
  const [msg, setMsg] = useState("");
  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(8,15,30,0.88)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 20px" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 520, background: C.surface, border: `1px solid ${C.borderHi}`, borderRadius: 20, padding: "28px 28px 24px", boxShadow: "0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)" }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>发起协作申请</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>资源编号 {resource.id} · {resource.job}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, fontSize: 22, lineHeight: 1, padding: "4px 8px", margin: "-4px -8px" }}>×</button>
        </div>

        {/* 归属方信息 — 核心说明 */}
        <div style={{ padding: "14px 16px", marginBottom: 18, background: "rgba(34,211,238,0.05)", border: "1px solid rgba(34,211,238,0.2)", borderRadius: 12 }}>
          <div style={{ fontSize: 11, color: C.cyan, fontWeight: 700, letterSpacing: "0.08em", marginBottom: 10 }}>申请通知对象（归属方）</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, color: C.cyan, flexShrink: 0 }}>
              {resource.superior.type === "分包商" ? "包" : "队"}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{resource.superior.org}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{resource.superior.contact}</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: "rgba(148,163,184,0.5)", lineHeight: 1.65, borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>
            申请发出后由归属方决定是否授权。授权后平台将向你提供工人联系方式。<span style={{ color: "rgba(248,113,113,0.6)" }}>平台不绕过归属方直接对接工人。</span>
          </div>
        </div>

        {/* 需求概要 */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          {([["需求项目", resource.forProject], ["缺口岗位", resource.forJob], ["资源匹配度", `${resource.matchPct}%`], ["安全等级", resource.safetyLv]] as [string,string][]).map(([k, v]) => (
            <div key={k} style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{v}</div>
            </div>
          ))}
        </div>

        {/* 留言 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>向归属方留言（可选）</div>
          <textarea
            value={msg}
            onChange={e => setMsg(e.target.value)}
            placeholder="如：我司项目预计4月开工，需2名师傅，工期约3个月..."
            style={{ width: "100%", borderRadius: 10, padding: "10px 14px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, color: C.text, fontSize: 13, lineHeight: 1.6, resize: "none", height: 72, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
          />
        </div>

        {/* 按钮 */}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>取消</button>
          <button onClick={() => onConfirm(resource.id, msg)} style={{ flex: 2, padding: "12px", background: "rgba(34,211,238,0.15)", border: "1px solid rgba(34,211,238,0.35)", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, color: C.cyan, fontFamily: "inherit" }}>
            确认，通知归属方
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── 缺口协作推荐视图 ──────────────────────────────────────────
function CollabView({ onApply, appliedIds }: { onApply: (r: CollabResource) => void; appliedIds: Set<string> }) {
  const gapProjects = [...new Set(COLLAB_RESOURCES.map(r => r.forProject))];
  const [activeProject, setActiveProject] = useState(gapProjects[0]);
  const filtered = COLLAB_RESOURCES.filter(r => r.forProject === activeProject);

  const safetyColor = (lv: string) => lv === "A级" ? C.green : lv === "B级" ? C.yellow : C.orange;

  return (
    <div>
      <SectionHeader title="缺口岗位协作推荐" />

      {/* 说明横幅 */}
      <div style={{ marginBottom: 18, padding: "12px 16px", background: "rgba(248,113,113,0.04)", border: "1px solid rgba(248,113,113,0.15)", borderRadius: 10, fontSize: 13, color: C.muted, lineHeight: 1.65 }}>
        以下协作资源仅在自有人员存在缺口时展示，工人信息已匿名化。联系信息走归属方通道，平台不直接对接工人。
      </div>

      {/* 项目 Tab */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
        {gapProjects.map(proj => (
          <button key={proj} onClick={() => setActiveProject(proj)} style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${activeProject === proj ? "rgba(248,113,113,0.4)" : C.border}`, background: activeProject === proj ? "rgba(248,113,113,0.1)" : "rgba(255,255,255,0.03)", cursor: "pointer", fontSize: 12, fontWeight: 700, color: activeProject === proj ? C.red : C.muted, fontFamily: "inherit", transition: "all 0.15s" }}>
            {proj}
          </button>
        ))}
      </div>

      {/* 资源列表 */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map(r => {
          const isApplied = appliedIds.has(r.id);
          const disabled = r.status === "暂不可协作";
          return (
            <div key={r.id} style={{ background: C.surface, border: `1px solid ${isApplied ? "rgba(34,211,238,0.25)" : C.border}`, borderRadius: 14, padding: "18px 20px", opacity: disabled ? 0.6 : 1, transition: "border-color 0.2s" }}>
              {/* 顶部：ID + 状态 */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: C.accent, fontFamily: "monospace", flexShrink: 0 }}>{r.id}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: C.text, letterSpacing: "-0.01em" }}>{r.job} · 匿名资源</div>
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{r.orgType}</div>
                  </div>
                </div>
                <span style={{ fontSize: 11, padding: "4px 10px", borderRadius: 999, fontWeight: 700, flexShrink: 0,
                  background: isApplied ? "rgba(34,211,238,0.1)" : r.status === "可协作" ? "rgba(74,222,128,0.1)" : r.status === "归属方待确认" ? "rgba(245,158,11,0.1)" : "rgba(148,163,184,0.08)",
                  border: `1px solid ${isApplied ? "rgba(34,211,238,0.3)" : r.status === "可协作" ? "rgba(74,222,128,0.25)" : r.status === "归属方待确认" ? "rgba(245,158,11,0.25)" : C.border}`,
                  color: isApplied ? C.cyan : r.status === "可协作" ? C.green : r.status === "归属方待确认" ? C.yellow : C.muted,
                }}>
                  {isApplied ? "申请已发送" : r.status}
                </span>
              </div>

              {/* 能力数据 */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "8px 16px", marginBottom: 14 }}>
                {([["岗位匹配", `${r.matchPct}%`], ["安全等级", r.safetyLv], ["电压经验", r.voltageExp], ["项目经验", r.exp]] as [string,string][]).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 10, color: C.muted, marginBottom: 3 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: k === "安全等级" ? safetyColor(v) : C.text }}>{v}</div>
                  </div>
                ))}
              </div>

              {/* 证书 */}
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 11, padding: "3px 9px", background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)", borderRadius: 999, color: C.accent, fontWeight: 700 }}>{r.cert}</span>
              </div>

              {/* 归属方 — 核心区块 */}
              <div style={{ padding: "12px 14px", background: "rgba(34,211,238,0.04)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 10, marginBottom: 14, display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: C.cyan, flexShrink: 0 }}>
                  {r.superior.type === "分包商" ? "包" : "队"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: C.cyan, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 3 }}>归属方（联系通道）</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{r.superior.org}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{r.superior.contact}</div>
                </div>
                <div style={{ fontSize: 11, color: "rgba(148,163,184,0.4)", textAlign: "right", flexShrink: 0 }}>
                  联系方式<br />经授权后可见
                </div>
              </div>

              {/* 操作按钮 */}
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ padding: "9px 16px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>查看协作摘要</button>
                {!disabled && !isApplied && (
                  <button onClick={() => onApply(r)} style={{ padding: "9px 18px", background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.25)", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.cyan, fontFamily: "inherit" }}>发起协作申请</button>
                )}
                {isApplied && (
                  <div style={{ padding: "9px 14px", fontSize: 12, color: C.cyan, display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.cyan, display: "inline-block" }} />
                    等待归属方回应
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(255,255,255,0.02)", border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 12, color: C.muted, lineHeight: 1.7 }}>
        说明：工人真实姓名、手机号等信息不在此页展示。发起申请后，系统通知归属方（分包商或队长），由归属方确认并提供授权联系方式。
      </div>
    </div>
  );
}

// ─── 能力风险画像视图 ──────────────────────────────────────────
function ReportsView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader title="能力风险画像" action="导出报告" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <StatCard label="已生成画像" value={4} unit="支班组" color={C.cyan} sub="覆盖全部自有班组" />
        <StatCard label="高风险人员" value={2} color={C.red} sub="需立即复核" />
        <StatCard label="平均胜任力" value={68} unit="分" color={C.yellow} sub="较上月 +3 分" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {TEAMS.map(t => {
          const riskWorkers = WORKERS.filter(w => w.captain === t.captain && w.alert);
          const avgComp = Math.round(WORKERS.filter(w => w.captain === t.captain).reduce((s, w) => s + w.compScore, 0) / Math.max(1, WORKERS.filter(w => w.captain === t.captain).length));
          return (
            <div key={t.id} style={{ background: C.surface, border: `1px solid ${riskWorkers.length > 0 ? "rgba(248,113,113,0.2)" : C.border}`, borderRadius: 14, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{t.team}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>队长：{t.captain} · {t.size}人</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ padding: "8px 14px", borderRadius: 8, background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)", textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 900, color: C.accent, fontFamily: "monospace" }}>{t.certCoverage}%</div>
                    <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>证书覆盖</div>
                  </div>
                  <div style={{ padding: "8px 14px", borderRadius: 8, background: avgComp >= 75 ? "rgba(74,222,128,0.08)" : avgComp >= 60 ? "rgba(245,158,11,0.08)" : "rgba(248,113,113,0.08)", border: `1px solid ${avgComp >= 75 ? "rgba(74,222,128,0.2)" : avgComp >= 60 ? "rgba(245,158,11,0.2)" : "rgba(248,113,113,0.2)"}`, textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 900, color: avgComp >= 75 ? C.green : avgComp >= 60 ? C.yellow : C.red, fontFamily: "monospace" }}>{avgComp}</div>
                    <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>均胜任力</div>
                  </div>
                </div>
              </div>
              {riskWorkers.length > 0 && (
                <div style={{ padding: "8px 12px", background: "rgba(248,113,113,0.06)", border: "1px solid rgba(248,113,113,0.18)", borderRadius: 8, marginBottom: 12, fontSize: 12, color: C.red }}>
                  风险人员：{riskWorkers.map(w => `${w.name}（${w.status}）`).join("、")}
                </div>
              )}
              <div style={{ display: "flex", gap: 6 }}>
                {["查看完整画像", "下载PDF报告"].map(btn => (
                  <button key={btn} style={{ padding: "8px 14px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>{btn}</button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── 测评邀约管理视图 ──────────────────────────────────────────
function OnboardingView() {
  const statusColor = (s: string) => s === "待完成" ? C.yellow : s === "已过期" ? C.red : C.green;
  const statusBg   = (s: string) => s === "待完成" ? "rgba(245,158,11,0.1)" : s === "已过期" ? "rgba(248,113,113,0.1)" : "rgba(74,222,128,0.1)";
  const statusBd   = (s: string) => s === "待完成" ? "rgba(245,158,11,0.25)" : s === "已过期" ? "rgba(248,113,113,0.25)" : "rgba(74,222,128,0.2)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <SectionHeader title="测评邀约管理" />
        <button style={{ padding: "8px 16px", background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.25)", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.cyan, fontFamily: "inherit" }}>发起新邀约</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        <StatCard label="待完成" value={INVITES.filter(i => i.status === "待完成").length} color={C.yellow} sub="等待工人完成测评" />
        <StatCard label="已完成" value={INVITES.filter(i => i.status === "已完成").length} color={C.green} sub="本月累计" />
        <StatCard label="已过期" value={INVITES.filter(i => i.status === "已过期").length} color={C.red} sub="需重新发起" />
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["工人姓名", "所属队长", "邀约岗位", "发送时间", "状态", "操作"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: C.muted }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INVITES.map((inv, i) => (
              <tr key={inv.id} style={{ borderBottom: i < INVITES.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <td style={{ padding: "13px 16px", fontSize: 14, fontWeight: 700, color: C.text }}>{inv.worker}</td>
                <td style={{ padding: "13px 16px", fontSize: 13, color: C.muted }}>{inv.captain}</td>
                <td style={{ padding: "13px 16px", fontSize: 13, color: C.text }}>{inv.job}</td>
                <td style={{ padding: "13px 16px", fontSize: 13, fontFamily: "monospace", color: C.muted }}>{inv.sent}</td>
                <td style={{ padding: "13px 16px" }}>
                  <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 999, fontWeight: 700, background: statusBg(inv.status), border: `1px solid ${statusBd(inv.status)}`, color: statusColor(inv.status) }}>{inv.status}</span>
                </td>
                <td style={{ padding: "13px 16px" }}>
                  {inv.status === "已过期" && <button style={{ fontSize: 12, padding: "5px 12px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 6, cursor: "pointer", color: C.red, fontWeight: 700, fontFamily: "inherit" }}>重新发送</button>}
                  {inv.status === "待完成" && <button style={{ fontSize: 12, padding: "5px 12px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 6, cursor: "pointer", color: C.yellow, fontWeight: 700, fontFamily: "inherit" }}>催促提醒</button>}
                  {inv.status === "已完成" && <button style={{ fontSize: 12, padding: "5px 12px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.25)", borderRadius: 6, cursor: "pointer", color: C.accent, fontWeight: 700, fontFamily: "inherit" }}>查看报告</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── 消息通知视图 ──────────────────────────────────────────────
type MsgItem = typeof MESSAGES[0];
function MessagesView({ msgs, onMarkRead, onMarkAllRead }: { msgs: MsgItem[]; onMarkRead: (id: number) => void; onMarkAllRead: () => void }) {
  const typeColor = (t: string) => t === "risk" ? C.red : t === "collab" ? C.cyan : C.muted;
  const typeBg    = (t: string) => t === "risk" ? "rgba(248,113,113,0.1)" : t === "collab" ? "rgba(34,211,238,0.1)" : "rgba(148,163,184,0.08)";
  const typeLabel = (t: string) => t === "risk" ? "风险" : t === "collab" ? "协作" : "系统";
  const markRead = onMarkRead;
  const unread = msgs.filter(m => !m.read).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 3, height: 16, background: C.cyan, borderRadius: 2 }} />
          <span style={{ fontSize: 15, fontWeight: 800, color: C.text }}>消息通知</span>
          {unread > 0 && <span style={{ fontSize: 11, padding: "2px 8px", background: "rgba(248,113,113,0.15)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 999, color: C.red, fontWeight: 700 }}>{unread} 条未读</span>}
        </div>
        <button onClick={onMarkAllRead} style={{ padding: "6px 14px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>全部标为已读</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {msgs.map(m => (
          <div key={m.id} style={{ background: m.read ? C.surface : C.surfaceHi, border: `1px solid ${m.read ? C.border : C.borderHi}`, borderRadius: 12, padding: "16px 18px", display: "flex", alignItems: "flex-start", gap: 12, transition: "all 0.15s" }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: typeBg(m.type), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: typeColor(m.type), flexShrink: 0 }}>{typeLabel(m.type)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: m.read ? 600 : 800, color: C.text }}>{m.title}</span>
                {!m.read && <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.red, flexShrink: 0, display: "inline-block" }} />}
              </div>
              <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.55, marginBottom: 6 }}>{m.body}</div>
              <div style={{ fontSize: 11, color: "rgba(148,163,184,0.45)" }}>{m.time}</div>
            </div>
            {!m.read && (
              <button onClick={() => markRead(m.id)} style={{ padding: "5px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.muted, fontFamily: "inherit", flexShrink: 0 }}>标记已读</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 各视图 ────────────────────────────────────────────────────
function OverviewView({ onNav }: { onNav: (key: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* 顶部数据卡片 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        <StatCard label="进行中项目" value={4} color={C.cyan} sub="2个存在用工缺口" />
        <StatCard label="当前缺口岗位" value={13} unit="人" color={C.yellow} sub="距最近开工 15 天" />
        <StatCard label="已测评工人" value={39} unit="人" color={C.green} sub="自有资源覆盖率 67%" />
        <StatCard label="高风险待复核" value={2} color={C.red} sub="需立即处理" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
        {/* 左：项目 + 班组 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <SectionHeader title="项目用工需求" action="全部项目 →" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {PROJECTS.slice(0, 3).map(p => <ProjectCard key={p.id} p={p} />)}
            </div>
          </div>
          <div>
            <SectionHeader title="自有班组概览" action="班组库 →" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {TEAMS.slice(0, 2).map(t => <TeamCard key={t.id} t={t} />)}
            </div>
          </div>
        </div>

        {/* 右：风险 + 待办 + 快捷操作 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <SectionHeader title="风险预警" action="查看全部" />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {RISKS.slice(0, 3).map((r, i) => (
                <div key={i} style={{ padding: "10px 12px", background: C.surface, border: `1px solid ${r.level === "高" ? "rgba(248,113,113,0.2)" : r.level === "中" ? "rgba(251,146,60,0.15)" : C.border}`, borderRadius: 10, display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <span style={{ fontSize: 10, color: r.level === "高" ? C.red : r.level === "中" ? C.orange : C.muted, flexShrink: 0, marginTop: 1, fontWeight: 900 }}>{r.level === "高" ? "!" : r.level === "中" ? "~" : "·"}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 3 }}>{r.label}</div>
                    <div style={{ fontSize: 12, color: C.muted }}>{r.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader title="待办事项" />
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {TODOS.map((t, i) => (
                <div key={i} style={{ padding: "9px 12px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, display: "flex", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", flexShrink: 0, marginTop: 3, background: t.type === "urgent" ? C.red : t.type === "normal" ? C.yellow : C.muted }} />
                  <span style={{ fontSize: 13, color: t.type === "urgent" ? C.text : C.muted, lineHeight: 1.4 }}>{t.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader title="快捷操作" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {[
                { label: "创建项目需求", color: C.yellow, nav: "projects" },
                { label: "邀约工人测评", color: C.cyan,   nav: "onboarding" },
                { label: "查看缺口岗位", color: C.red,    nav: "collab" },
                { label: "查看风险画像", color: C.muted,  nav: "teams" },
              ].map(({ label, color, nav }) => (
                <button key={label} onClick={() => onNav(nav)} style={{ padding: "11px", background: "rgba(255,255,255,0.03)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 700, color, fontFamily: "inherit" }}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 自有工人快览 */}
      <div>
        <SectionHeader title="自有工人快览" action="工人库 →" />
        <WorkerTable workers={WORKERS} />
      </div>
    </div>
  );
}

// ─── 订阅与账单视图 ────────────────────────────────────────────
function BillingView() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");
  const [upgradeModal, setUpgradeModal] = useState<string | null>(null);

  const PLANS = [
    {
      key: "basic", name: "基础版", monthlyPrice: 299, yearlyPrice: 249,
      limit: "50人/月", features: ["AI 测评", "基础能力画像", "风险预警", "邀约管理"],
      color: C.muted, current: false,
    },
    {
      key: "pro", name: "专业版", monthlyPrice: 899, yearlyPrice: 749,
      limit: "200人/月", features: ["AI 测评", "完整能力画像", "班组覆盖分析", "协作推荐", "数据导出"],
      color: C.cyan, current: true,
    },
    {
      key: "enterprise", name: "企业版", monthlyPrice: 2999, yearlyPrice: 2499,
      limit: "无限人数", features: ["专业版全部功能", "专家人工复核", "PDF 合规报告", "保险协同接口", "专属客服"],
      color: C.yellow, current: false,
    },
  ];

  const ADDONS = [
    { name: "专家人工复核", desc: "由持证安全专家对 AI 评估结果进行二次审核，出具签字报告", price: "¥180/次", tag: "合规必备" },
    { name: "PDF 合规报告", desc: "生成带企业抬头的正式能力合规报告，可用于项目投标", price: "¥60/份", tag: "投标材料" },
    { name: "保险协同接口", desc: "与工程险保险公司对接，工人画像数据用于核保定价", price: "¥500/月", tag: "风险转移" },
  ];

  const INVOICES = [
    { date: "2026-03-01", desc: "专业版 · 年付", amount: "¥8,988", status: "已付款" },
    { date: "2026-02-01", desc: "PDF 合规报告 × 3", amount: "¥180", status: "已付款" },
    { date: "2026-01-15", desc: "专家人工复核 × 2", amount: "¥360", status: "已付款" },
    { date: "2025-12-01", desc: "专业版 · 年付", amount: "¥8,988", status: "已付款" },
  ];

  const curPlan = PLANS.find(p => p.current)!;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <SectionHeader title="订阅与账单" />

      {/* 当前套餐状态卡 */}
      <div style={{ background: `linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(245,158,11,0.06) 100%)`, border: `1px solid rgba(34,211,238,0.2)`, borderRadius: 16, padding: "24px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 11, padding: "3px 10px", background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.25)", borderRadius: 999, color: C.cyan, fontWeight: 800, letterSpacing: "0.06em" }}>当前套餐</span>
            <span style={{ fontSize: 22, fontWeight: 900, color: C.text, letterSpacing: "-0.02em" }}>{curPlan.name}</span>
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>到期时间</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>2027-03-01</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>本月已用</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.cyan, fontFamily: "monospace" }}>39 / 200 人</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>结算周期</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>年付</div>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ padding: "10px 20px", background: `linear-gradient(135deg, ${C.yellow}, #fde68a)`, border: "none", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 800, color: "#1a0f00", fontFamily: "inherit" }}>升级企业版</button>
          <button style={{ padding: "10px 16px", background: "rgba(255,255,255,0.05)", border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>管理订阅</button>
        </div>
      </div>

      {/* 用量仪表 */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 }}>本月用量</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          {[
            { label: "测评人次", used: 39, total: 200, color: C.cyan },
            { label: "活跃班组", used: 4, total: 20, color: C.yellow },
            { label: "协作申请", used: 2, total: 10, color: C.green },
          ].map(({ label, used, total, color }) => {
            const pct = Math.round((used / total) * 100);
            return (
              <div key={label} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: C.muted, fontWeight: 700 }}>{label}</span>
                  <span style={{ fontSize: 12, fontFamily: "monospace", color }}>{used}/{total}</span>
                </div>
                <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.06)", marginBottom: 6 }}>
                  <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: color, opacity: 0.85 }} />
                </div>
                <div style={{ fontSize: 11, color: C.muted }}>{pct}% 已用</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 套餐对比 */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>套餐对比</div>
          <div style={{ display: "flex", background: C.surfaceHi, border: `1px solid ${C.border}`, borderRadius: 8, padding: 3, gap: 2 }}>
            {(["monthly", "yearly"] as const).map(cycle => (
              <button key={cycle} onClick={() => setBillingCycle(cycle)} style={{ padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "inherit", background: billingCycle === cycle ? C.surface : "transparent", color: billingCycle === cycle ? C.text : C.muted, transition: "all 0.15s" }}>
                {cycle === "monthly" ? "月付" : "年付"}{cycle === "yearly" && <span style={{ marginLeft: 4, color: C.green, fontSize: 10 }}>省17%</span>}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          {PLANS.map(plan => (
            <div key={plan.key} style={{ background: plan.current ? `linear-gradient(160deg, rgba(34,211,238,0.06) 0%, rgba(34,211,238,0.02) 100%)` : C.surface, border: `1px solid ${plan.current ? "rgba(34,211,238,0.3)" : C.border}`, borderRadius: 14, padding: "20px", position: "relative" }}>
              {plan.current && (
                <div style={{ position: "absolute", top: -1, left: "50%", transform: "translateX(-50%)", fontSize: 10, padding: "3px 12px", background: C.cyan, color: "#040e16", fontWeight: 900, borderRadius: "0 0 8px 8px", letterSpacing: "0.06em" }}>当前套餐</div>
              )}
              <div style={{ marginTop: plan.current ? 10 : 0 }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: plan.color, marginBottom: 4 }}>{plan.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 3, marginBottom: 4 }}>
                  <span style={{ fontSize: 28, fontWeight: 900, color: C.text, fontFamily: "monospace", lineHeight: 1 }}>¥{billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>/月</span>
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginBottom: 14 }}>{plan.limit}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 16 }}>
                  {plan.features.map(f => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}>
                      <div style={{ width: 4, height: 4, borderRadius: "50%", background: plan.color, flexShrink: 0 }} />
                      {f}
                    </div>
                  ))}
                </div>
                <button onClick={() => !plan.current && setUpgradeModal(plan.name)} style={{ width: "100%", padding: "9px", borderRadius: 8, border: plan.current ? `1px solid ${C.border}` : "none", cursor: plan.current ? "default" : "pointer", fontSize: 12, fontWeight: 800, fontFamily: "inherit", background: plan.current ? "transparent" : `linear-gradient(135deg, ${plan.color}22, ${plan.color}11)`, color: plan.current ? C.muted : plan.color }}>
                  {plan.current ? "当前套餐" : plan.key === "enterprise" ? "联系销售" : "切换套餐"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 增值服务 */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 }}>增值服务</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {ADDONS.map(a => (
            <div key={a.name} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{a.name}</span>
                  <span style={{ fontSize: 9, padding: "2px 8px", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 999, color: C.yellow, fontWeight: 800 }}>{a.tag}</span>
                </div>
                <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{a.desc}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: C.yellow, fontFamily: "monospace" }}>{a.price}</div>
                <button style={{ marginTop: 8, padding: "7px 16px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.yellow, fontFamily: "inherit" }}>立即购买</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 账单记录 */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 }}>账单记录</div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {["日期", "描述", "金额", "状态", ""].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 800, color: C.muted, letterSpacing: "0.06em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv, i) => (
                <tr key={i} style={{ borderBottom: i < INVOICES.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.muted, fontFamily: "monospace" }}>{inv.date}</td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: C.text, fontWeight: 600 }}>{inv.desc}</td>
                  <td style={{ padding: "13px 16px", fontSize: 14, color: C.text, fontFamily: "monospace", fontWeight: 700 }}>{inv.amount}</td>
                  <td style={{ padding: "13px 16px" }}><span style={{ fontSize: 11, padding: "3px 8px", background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 999, color: C.green, fontWeight: 700 }}>{inv.status}</span></td>
                  <td style={{ padding: "13px 16px" }}><button style={{ fontSize: 11, padding: "4px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", color: C.muted, fontFamily: "inherit" }}>下载发票</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 升级确认弹窗 */}
      <AnimatePresence>
        {upgradeModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setUpgradeModal(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={e => e.stopPropagation()} style={{ background: C.surfaceHi, border: `1px solid ${C.borderHi}`, borderRadius: 16, padding: "28px 32px", width: 400, maxWidth: "90vw" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: C.text, marginBottom: 8 }}>切换至{upgradeModal}</div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 24, lineHeight: 1.6 }}>
                切换后立即生效，差价按剩余天数折算退还至账户余额。
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setUpgradeModal(null)} style={{ flex: 1, padding: "11px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>取消</button>
                <button onClick={() => setUpgradeModal(null)} style={{ flex: 1, padding: "11px", background: `linear-gradient(135deg, ${C.yellow}, #fde68a)`, border: "none", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 800, color: "#1a0f00", fontFamily: "inherit" }}>确认切换</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── 保险报价视图 ──────────────────────────────────────────────
function InsuranceView() {
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const ticketUploaded = uploadedFiles.length > 0;
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<null | { iri: number; risk: string; premium: number; layers: { label: string; weight: number; score: number; color: string }[] }>(null);

  const selectedTeamData = TEAMS.find(t => t.id === selectedTeam) ?? null;
  const teamWorkers = selectedTeamData ? WORKERS.filter(w => w.captain === selectedTeamData.captain) : [];

  const scoreColor = (s: number) => {
    if (s < 40) return C.green;
    if (s < 60) return C.yellow;
    if (s < 75) return C.orange;
    return C.red;
  };

  // W 层：从工人数据计算
  const calcW = () => {
    if (teamWorkers.length === 0) return 0;
    const singles = teamWorkers.map(w => {
      let s = 0.5 * (100 - w.compScore) + 0.3 * (100 - w.mgmtScore);
      if (w.alert) s += 15;
      return Math.min(100, s);
    });
    return Math.round(singles.reduce((a, b) => a + b, 0) / singles.length);
  };

  // C 层：从班组数据 + W层计算
  const calcCrewScore = (W: number) => {
    if (!selectedTeamData) return 0;
    let s = 0.30 * W;
    const alertRatio = teamWorkers.filter(w => w.alert).length / Math.max(1, teamWorkers.length);
    s += 0.20 * (alertRatio * 100);
    s += 0.15 * (100 - selectedTeamData.certCoverage);
    if (selectedTeamData.mgmtScore < 75) s += 8;
    if (selectedTeamData.risk) s += 6;
    return Math.round(Math.min(100, s));
  };

  // P 层：从项目电压等级估算
  const calcP = () => {
    const proj = PROJECTS.find(p => p.id === selectedProject);
    if (!proj) return 0;
    const voltageMap: Record<string, number> = { "10kV": 28, "35kV": 40, "110kV": 55, "220kV": 66, "500kV": 80 };
    let s = voltageMap[proj.voltage] ?? 35;
    if (proj.urgent) s += 8;
    return Math.min(100, s);
  };

  const E_SCORE = 38; // 企业维度固定中等（实际应来自企业档案）

  const handleCalculate = () => {
    if (!selectedProject || !selectedTeam || !ticketUploaded) return;
    setCalculating(true);
    setResult(null);
    setTimeout(() => {
      const W = calcW();
      const crewScore = calcCrewScore(W);
      const P = calcP();
      const iri = Math.round(0.35 * W + 0.20 * crewScore + 0.25 * P + 0.20 * E_SCORE);
      let risk = "低风险", premium = 1.00;
      if (iri >= 80) { risk = "极高风险"; premium = 1.60; }
      else if (iri >= 60) { risk = "高风险"; premium = 1.35; }
      else if (iri >= 40) { risk = "中风险"; premium = 1.15; }
      setCalculating(false);
      setResult({ iri, risk, premium, layers: [
        { label: "工人 W", weight: 35, score: W, color: scoreColor(W) },
        { label: "班组 C", weight: 20, score: crewScore, color: scoreColor(crewScore) },
        { label: "项目 P", weight: 25, score: P, color: scoreColor(P) },
        { label: "企业 E", weight: 20, score: E_SCORE, color: scoreColor(E_SCORE) },
      ]});
    }, 1400);
  };

  const canCalculate = !!selectedProject && !!selectedTeam && ticketUploaded;

  const riskColor = (risk: string) => {
    if (risk === "低风险") return C.green;
    if (risk === "中风险") return C.yellow;
    if (risk === "高风险") return C.orange;
    return C.red;
  };

  const stepDot = (n: number, done: boolean) => (
    <div style={{ width: 20, height: 20, borderRadius: "50%", background: done ? C.cyan : "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: done ? "#080f1e" : C.muted, flexShrink: 0 }}>{n}</div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionHeader title="保险报价" />
      <div style={{ fontSize: 13, color: C.muted, padding: "12px 16px", background: "rgba(34,211,238,0.05)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 10 }}>
        基于 IRI 四层风险模型自动测算施工险保费系数，供承保方核价参考。<strong style={{ color: C.cyan }}>IRI = 0.35W + 0.20C + 0.25P + 0.20E</strong>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 20 }}>
        {/* 左：输入区 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Step 1: 选项目 */}
          <div style={{ background: C.surface, border: `1px solid ${selectedProject ? "rgba(34,211,238,0.3)" : C.border}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              {stepDot(1, !!selectedProject)}
              <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>选择施工项目</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {PROJECTS.map(p => (
                <button key={p.id} onClick={() => { setSelectedProject(p.id); setSelectedTeam(null); setResult(null); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: selectedProject === p.id ? "rgba(34,211,238,0.08)" : "rgba(255,255,255,0.02)", border: `1px solid ${selectedProject === p.id ? "rgba(34,211,238,0.3)" : C.border}`, borderRadius: 10, cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: selectedProject === p.id ? "rgba(34,211,238,0.12)" : "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: selectedProject === p.id ? C.cyan : C.muted, flexShrink: 0 }}>{p.voltage}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: selectedProject === p.id ? C.text : C.muted }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{p.location} · {p.status}</div>
                  </div>
                  {p.urgent && <span style={{ fontSize: 9, padding: "2px 7px", background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 999, color: C.red, fontWeight: 800 }}>紧急</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: 选班组（项目选定后出现） */}
          {selectedProject && (
            <div style={{ background: C.surface, border: `1px solid ${selectedTeam ? "rgba(34,211,238,0.3)" : C.border}`, borderRadius: 12, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                {stepDot(2, !!selectedTeam)}
                <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>选择作业班组</div>
                <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>W · C 维度数据来源</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {TEAMS.map(t => {
                  const workers = WORKERS.filter(w => w.captain === t.captain);
                  const alertCount = workers.filter(w => w.alert).length;
                  return (
                    <button key={t.id} onClick={() => { setSelectedTeam(t.id); setResult(null); }} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: selectedTeam === t.id ? "rgba(34,211,238,0.08)" : "rgba(255,255,255,0.02)", border: `1px solid ${selectedTeam === t.id ? "rgba(34,211,238,0.3)" : C.border}`, borderRadius: 10, cursor: "pointer", textAlign: "left" }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: selectedTeam === t.id ? "rgba(34,211,238,0.12)" : "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, color: selectedTeam === t.id ? C.cyan : C.muted, flexShrink: 0 }}>{t.size}人</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: selectedTeam === t.id ? C.text : C.muted }}>{t.team}</div>
                        <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                          证书 {t.certCoverage}% · 管理分 {t.mgmtScore}
                          {alertCount > 0 && <span style={{ color: C.red, marginLeft: 6 }}>· {alertCount}人预警</span>}
                        </div>
                      </div>
                      {t.risk && <span style={{ fontSize: 9, padding: "2px 7px", background: "rgba(251,146,60,0.12)", border: "1px solid rgba(251,146,60,0.25)", borderRadius: 999, color: C.orange, fontWeight: 800 }}>风险</span>}
                    </button>
                  );
                })}
              </div>

              {/* 工人 W 层预览 */}
              {selectedTeamData && teamWorkers.length > 0 && (
                <div style={{ marginTop: 12, padding: "12px 14px", background: "rgba(255,255,255,0.02)", border: `1px solid ${C.border}`, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 8, letterSpacing: "0.08em" }}>工人 W 层数据</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {teamWorkers.map(w => (
                      <div key={w.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12, color: w.alert ? C.red : C.text, fontWeight: w.alert ? 700 : 400, flex: 1 }}>{w.name}</span>
                        <span style={{ fontSize: 11, color: C.muted }}>{w.job}</span>
                        <span style={{ fontSize: 12, fontFamily: "monospace", color: scoreColor(100 - w.compScore), minWidth: 24, textAlign: "right" }}>{w.compScore}</span>
                        {w.alert && <span style={{ fontSize: 9, padding: "1px 5px", background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 999, color: C.red, fontWeight: 800 }}>⚠</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: 上传作业票（班组选定后出现） */}
          {selectedTeam && (
            <div style={{ background: C.surface, border: `1px solid ${ticketUploaded ? "rgba(74,222,128,0.25)" : C.border}`, borderRadius: 12, padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                {stepDot(3, ticketUploaded)}
                <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>上传施工作业票</div>
                <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>P · E 维度数据来源</span>
              </div>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 14, paddingLeft: 28 }}>上传电气施工作业票或土建施工作业票，系统自动解析项目风险项</div>
              {ticketUploaded ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {uploadedFiles.map((file, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 8 }}>
                      <span style={{ fontSize: 12, color: C.green, fontWeight: 700, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>✓ {file.name}</span>
                      {idx === 0 && (
                        <button onClick={() => { setUploadedFiles([]); setResult(null); }} style={{ flexShrink: 0, fontSize: 11, padding: "3px 10px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", color: C.muted, fontFamily: "inherit" }}>清除</button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <label style={{ width: "100%", padding: "20px", background: "rgba(255,255,255,0.02)", border: `2px dashed ${C.border}`, borderRadius: 10, cursor: "pointer", fontSize: 13, color: C.muted, fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <input type="file" accept=".pdf,.PDF" multiple style={{ display: "none" }} onChange={e => { const files = Array.from(e.target.files ?? []); if (files.length > 0) { setUploadedFiles(files); setResult(null); } }} />
                  <span style={{ fontSize: 22 }}>📄</span>
                  <span>点击上传作业票 PDF</span>
                  <span style={{ fontSize: 11 }}>支持电气施工作业票 · 土建施工作业票，可多选</span>
                </label>
              )}
            </div>
          )}

          {/* IRI 公式说明 */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12 }}>IRI 四层风险模型</div>
            {[
              { key: "W", label: "工人维度", weight: "35%", desc: "胜任力评分、证书有效性、历史预警", color: C.red },
              { key: "C", label: "班组维度", weight: "20%", desc: "班组管理分、证书覆盖率、规模稳定性", color: C.orange },
              { key: "P", label: "项目维度", weight: "25%", desc: "电压等级、作业类型、施工复杂度", color: C.yellow },
              { key: "E", label: "企业维度", weight: "20%", desc: "资质等级、安全记录、合规履约率", color: C.cyan },
            ].map(layer => (
              <div key={layer.key} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: `${layer.color}20`, border: `1px solid ${layer.color}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: layer.color, flexShrink: 0 }}>{layer.key}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{layer.label}</span>
                    <span style={{ fontSize: 11, padding: "1px 7px", background: `${layer.color}15`, border: `1px solid ${layer.color}30`, borderRadius: 999, color: layer.color, fontWeight: 700 }}>{layer.weight}</span>
                  </div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{layer.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* 计算按钮 */}
          <button
            onClick={handleCalculate}
            disabled={!canCalculate || calculating}
            style={{ padding: "14px", background: canCalculate ? `linear-gradient(135deg, rgba(34,211,238,0.9), rgba(59,130,246,0.9))` : "rgba(255,255,255,0.04)", border: `1px solid ${canCalculate ? "rgba(34,211,238,0.4)" : C.border}`, borderRadius: 12, cursor: canCalculate ? "pointer" : "not-allowed", fontSize: 15, fontWeight: 800, color: canCalculate ? "#080f1e" : C.muted, fontFamily: "inherit" }}
          >
            {calculating ? "IRI 计算中..." : !selectedProject ? "请先选择施工项目" : !selectedTeam ? "请选择作业班组" : !ticketUploaded ? "请上传施工作业票" : "生成保险报价"}
          </button>
        </div>

        {/* 右：结果区 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {!result && !calculating && (
            <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "60px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{ fontSize: 40 }}>🛡️</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.muted }}>{!selectedProject ? "第一步：选择施工项目" : !selectedTeam ? "第二步：选择作业班组" : "第三步：上传施工作业票"}</div>
              <div style={{ fontSize: 13, color: C.muted, opacity: 0.7 }}>三步完成后系统自动计算 IRI 风险指数</div>
            </div>
          )}

          {calculating && (
            <div style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "60px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div style={{ fontSize: 13, color: C.cyan, fontWeight: 700 }}>正在分析风险数据...</div>
              <div style={{ width: "60%", height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 99, overflow: "hidden" }}>
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.1, ease: "easeInOut" }}
                  style={{ height: "100%", background: `linear-gradient(90deg, ${C.cyan}, ${C.accent})`, borderRadius: 99 }}
                />
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>工人画像 · 班组评分 · 项目参数 · 企业资质</div>
            </div>
          )}

          {result && !calculating && (
            <>
              {/* IRI 评分卡 */}
              <div style={{ background: `linear-gradient(135deg, rgba(248,113,113,0.06) 0%, rgba(251,146,60,0.05) 100%)`, border: `1px solid ${riskColor(result.risk)}40`, borderRadius: 16, padding: "24px 28px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: C.muted, marginBottom: 6, letterSpacing: "0.08em", fontWeight: 700 }}>保险风险指数 IRI</div>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span style={{ fontSize: 56, fontWeight: 900, fontFamily: "monospace", color: riskColor(result.risk), lineHeight: 1 }}>{result.iri}</span>
                      <span style={{ fontSize: 16, color: C.muted }}>/100</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>风险等级</div>
                    <div style={{ padding: "8px 18px", background: `${riskColor(result.risk)}18`, border: `1px solid ${riskColor(result.risk)}40`, borderRadius: 10, fontSize: 15, fontWeight: 900, color: riskColor(result.risk) }}>{result.risk}</div>
                  </div>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: "rgba(255,255,255,0.06)", marginBottom: 8 }}>
                  <div style={{ width: `${result.iri}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${C.green} 0%, ${C.yellow} 40%, ${C.red} 80%)` }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: C.muted }}>
                  <span>0 低风险</span><span>40</span><span>60</span><span>80</span><span>100 极高</span>
                </div>
              </div>

              {/* 保费系数 */}
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>建议保费系数</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ fontSize: 36, fontWeight: 900, fontFamily: "monospace", color: C.yellow }}>{result.premium.toFixed(2)}</span>
                    <span style={{ fontSize: 14, color: C.muted }}>× 基准保费</span>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>参考保费区间</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: "monospace" }}>
                    ¥{Math.round(result.premium * 80000).toLocaleString()} – {Math.round(result.premium * 120000).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: C.muted }}>基于项目规模估算</div>
                </div>
              </div>

              {/* 四层分解 */}
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 14 }}>风险维度分解</div>
                {result.layers.map(layer => (
                  <div key={layer.label} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{layer.label}</span>
                        <span style={{ fontSize: 11, color: C.muted }}>权重 {layer.weight}%</span>
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 900, fontFamily: "monospace", color: layer.color }}>{layer.score}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ width: `${layer.score}%`, height: "100%", borderRadius: 99, background: layer.color, opacity: 0.8 }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* 红线检测 */}
              {result.iri >= 60 && (
                <div style={{ background: "rgba(248,113,113,0.06)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 12, padding: "16px 20px" }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.red, marginBottom: 8 }}>⚠ 红线信号检测</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {result.iri >= 80 && <div style={{ fontSize: 12, color: C.muted }}>• 工人胜任力置信度低于安全阈值，建议拒保或要求整改</div>}
                    <div style={{ fontSize: 12, color: C.muted }}>• 存在证书到期未更新人员，影响承保资格</div>
                    {result.iri >= 70 && <div style={{ fontSize: 12, color: C.muted }}>• 项目电压等级超过 110kV，需专项审核</div>}
                  </div>
                </div>
              )}

              {/* 操作按钮 */}
              <div style={{ display: "flex", gap: 10 }}>
                <button style={{ flex: 1, padding: "12px", background: `linear-gradient(135deg, ${C.yellow}, #fde68a)`, border: "none", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 800, color: "#1a0f00", fontFamily: "inherit" }}>导出报价单 PDF</button>
                <button style={{ flex: 1, padding: "12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>提交承保方</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 主页面 ────────────────────────────────────────────────────
export default function ReportPage() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [collabModal, setCollabModal] = useState<CollabResource | null>(null);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [msgs, setMsgs] = useState(MESSAGES);
  const unreadCount = msgs.filter(m => !m.read).length;
  const handleMarkRead = (id: number) => setMsgs(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  const handleMarkAllRead = () => setMsgs(prev => prev.map(m => ({ ...m, read: true })));

  const handleCollabConfirm = (id: string) => {
    setAppliedIds(prev => new Set([...prev, id]));
    setCollabModal(null);
  };

  return (
    <div style={{ minHeight: "100dvh", background: C.bg, fontFamily: "'Space Grotesk', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>

      {/* 顶部导航栏 */}
      <header style={{ height: 56, background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", padding: "0 20px", position: "sticky", top: 0, zIndex: 100, gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${C.yellow} 0%, ${C.cyan} 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 900, color: "#080f1e", letterSpacing: "-0.02em" }}>PL</div>
          <span style={{ fontSize: 15, fontWeight: 900, color: C.text, letterSpacing: "-0.02em" }}>POWER<span style={{ color: C.yellow }}>LINK</span></span>
          <span style={{ fontSize: 11, padding: "2px 7px", background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)", borderRadius: 4, color: C.cyan, fontWeight: 700 }}>企业版</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 13, color: C.muted }}>用工风险驾驶舱</span>
          <span style={{ fontSize: 12, color: C.muted }}>›</span>
          <span style={{ fontSize: 13, color: C.text, fontWeight: 700 }}>{NAV_ITEMS.find(n => n.key === activeNav)?.label}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => router.push("/login")} style={{ padding: "6px 14px", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.yellow, fontFamily: "inherit" }}>工人端</button>
          <button onClick={() => router.push("/")} style={{ padding: "6px 12px", background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", fontSize: 11, fontWeight: 700, color: C.muted, fontFamily: "inherit" }}>退出</button>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(34,211,238,0.15)", border: "1px solid rgba(34,211,238,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: C.cyan, fontWeight: 900 }}>企</div>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* 左侧导航 */}
        <aside style={{ width: sidebarCollapsed ? 52 : 220, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", transition: "width 0.25s ease", flexShrink: 0, overflow: "hidden" }}>
          <div style={{ padding: "8px", flex: 1 }}>
            {NAV_ITEMS.map(item => (
              <button key={item.key} onClick={() => setActiveNav(item.key)} title={item.label} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: sidebarCollapsed ? "10px 0" : "10px 10px", justifyContent: sidebarCollapsed ? "center" : "flex-start", background: activeNav === item.key ? "rgba(34,211,238,0.08)" : "transparent", border: activeNav === item.key ? "1px solid rgba(34,211,238,0.15)" : "1px solid transparent", borderRadius: 8, cursor: "pointer", marginBottom: 2, transition: "all 0.15s", position: "relative" }}>
                <span style={{ fontSize: 11, fontWeight: 900, flexShrink: 0, width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, background: activeNav === item.key ? "rgba(34,211,238,0.12)" : "rgba(255,255,255,0.04)", color: activeNav === item.key ? C.cyan : C.muted, letterSpacing: 0 }}>{item.icon}</span>
                {!sidebarCollapsed && <span style={{ fontSize: 13, fontWeight: activeNav === item.key ? 700 : 500, color: activeNav === item.key ? C.text : C.muted, whiteSpace: "nowrap" }}>{item.label}</span>}
                {item.key === "risk" && unreadCount > 0 && !sidebarCollapsed && <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, padding: "2px 7px", background: "rgba(248,113,113,0.2)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 999, color: C.red }}>{unreadCount}</span>}
              </button>
            ))}
          </div>
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} style={{ padding: "12px", background: "none", border: "none", borderTop: `1px solid ${C.border}`, cursor: "pointer", color: C.muted, fontSize: 12, display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-end", paddingRight: sidebarCollapsed ? 0 : 12 }}>
            {sidebarCollapsed ? "›" : "‹ 收起"}
          </button>
        </aside>

        {/* 主内容区 */}
        <main style={{ flex: 1, overflow: "auto", padding: "20px 24px" }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeNav} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {activeNav === "overview" && <OverviewView onNav={setActiveNav} />}
              {activeNav === "projects" && (
                <div>
                  <SectionHeader title="项目需求创建" />
                  <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(34,211,238,0.05)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 10, fontSize: 13, color: C.muted }}>
                    创建项目后，系统将根据项目岗位需求评估自有班组覆盖度与风险水平。
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {PROJECTS.map(p => <ProjectCard key={p.id} p={p} />)}
                  </div>
                </div>
              )}
              {activeNav === "teams" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  <div>
                    <SectionHeader title="自有班组概览" />
                    <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(34,211,238,0.05)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 10, fontSize: 13, color: C.muted }}>
                      平台优先帮助你管理自己人，班组数据归属本企业，不对外公开展示。
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                      {TEAMS.map(t => <TeamCard key={t.id} t={t} />)}
                    </div>
                  </div>
                  <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 24 }}>
                    <ReportsView />
                  </div>
                </div>
              )}
              {activeNav === "workers" && (
                <div>
                  <SectionHeader title="自有工人库" />
                  <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(34,211,238,0.05)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 10, fontSize: 13, color: C.muted }}>
                    以下工人信息归属本企业，外部协作方不可直接访问。
                  </div>
                  <WorkerTable workers={WORKERS} />
                </div>
              )}
              {activeNav === "coverage" && (
                <div>
                  <SectionHeader title="项目用工覆盖分析" />
                  <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.18)", borderRadius: 10, fontSize: 13, color: C.muted }}>
                    系统根据项目岗位需求与自有工人画像自动匹配。覆盖率不足的岗位才建议进入"缺口协作推荐"。
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {PROJECTS.map(p => {
                      const pct = Math.round((p.matched / p.needed) * 100);
                      const gap = p.needed - p.matched;
                      return (
                        <div key={p.id} style={{ background: C.surface, border: `1px solid ${pct < 70 ? "rgba(248,113,113,0.25)" : C.border}`, borderRadius: 12, padding: "18px 20px" }}>
                          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                            <div>
                              <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 4 }}>{p.name}</div>
                              <div style={{ fontSize: 13, color: C.muted }}>{p.location} · {p.voltage}</div>
                            </div>
                            <div style={{ padding: "8px 14px", borderRadius: 8, background: pct >= 80 ? "rgba(74,222,128,0.1)" : pct >= 60 ? "rgba(245,158,11,0.1)" : "rgba(248,113,113,0.1)", border: `1px solid ${pct >= 80 ? "rgba(74,222,128,0.25)" : pct >= 60 ? "rgba(245,158,11,0.25)" : "rgba(248,113,113,0.25)"}`, textAlign: "center" }}>
                              <div style={{ fontSize: 22, fontWeight: 900, fontFamily: "monospace", color: pct >= 80 ? C.green : pct >= 60 ? C.yellow : C.red }}>{pct}%</div>
                              <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>自有覆盖率</div>
                            </div>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                            {p.jobs.map(j => <span key={j} style={{ fontSize: 11, padding: "3px 9px", background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.18)", borderRadius: 999, color: C.accent, fontWeight: 700 }}>{j}</span>)}
                          </div>
                          <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.06)", marginBottom: 10 }}>
                            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: pct >= 80 ? C.green : pct >= 60 ? C.yellow : C.red }} />
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: 13, color: C.muted }}>{p.matched}/{p.needed} 人已覆盖{gap > 0 && <span style={{ color: C.red, marginLeft: 8 }}>缺口 {gap} 人</span>}</span>
                            {gap > 0 ? (
                              <button style={{ padding: "8px 16px", background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.28)", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, color: C.red, fontFamily: "inherit" }}>进入协作推荐 →</button>
                            ) : (
                              <span style={{ fontSize: 12, color: C.green, fontWeight: 700 }}>自有资源充足</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {activeNav === "collab" && (
                <CollabView onApply={setCollabModal} appliedIds={appliedIds} />
              )}
              {activeNav === "risk" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                  <div>
                    <SectionHeader title="风险预警" />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {RISKS.map((r, i) => (
                        <div key={i} style={{ padding: "14px 16px", background: C.surface, border: `1px solid ${r.level === "高" ? "rgba(248,113,113,0.25)" : r.level === "中" ? "rgba(251,146,60,0.2)" : C.border}`, borderRadius: 12, display: "flex", alignItems: "flex-start", gap: 12 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, background: r.level === "高" ? "rgba(248,113,113,0.12)" : r.level === "中" ? "rgba(251,146,60,0.1)" : "rgba(148,163,184,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: r.level === "高" ? C.red : r.level === "中" ? C.orange : C.muted }}>{r.level === "高" ? "!" : r.level === "中" ? "~" : "·"}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                              <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{r.label}</span>
                              <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 999, fontWeight: 800, background: r.level === "高" ? "rgba(248,113,113,0.12)" : "rgba(251,146,60,0.1)", color: r.level === "高" ? C.red : C.orange }}>{r.level}风险</span>
                            </div>
                            <div style={{ fontSize: 12, color: C.muted }}>{r.detail}</div>
                          </div>
                          <button style={{ padding: "7px 14px", fontSize: 11, fontWeight: 700, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, cursor: "pointer", color: C.text, fontFamily: "inherit" }}>立即处理</button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 24 }}>
                    <MessagesView msgs={msgs} onMarkRead={handleMarkRead} onMarkAllRead={handleMarkAllRead} />
                  </div>
                </div>
              )}
              {activeNav === "onboarding" && <OnboardingView />}
              {activeNav === "billing" && <BillingView />}
              {activeNav === "insurance" && <InsuranceView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* 协作申请弹窗 */}
      <AnimatePresence>
        {collabModal && (
          <CollabApplyModal
            resource={collabModal}
            onClose={() => setCollabModal(null)}
            onConfirm={handleCollabConfirm}
          />
        )}
      </AnimatePresence>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700;800;900&display=swap');
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        * { box-sizing: border-box; }
        tbody tr:hover { background: rgba(255,255,255,0.03) !important; }
        button:hover { opacity: 0.85; }
      `}</style>
    </div>
  );
}

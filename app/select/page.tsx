"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

// ─── SVG 图标 ──────────────────────────────────────────────
function PowerGridIcon({ active, color }: { active: boolean; color: string }) {
  const c = active ? color : "#3d5068";
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 2v4M11 16v4M2 11h4M16 11h4" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="11" cy="11" r="3" fill={active ? color : "#1e2d42"} stroke={c} strokeWidth="1.5" />
      <path
        d="M5.5 5.5l2 2M14.5 14.5l2 2M16.5 5.5l-2 2M7.5 14.5l-2 2"
        stroke={c} strokeWidth="1.1" strokeLinecap="round" opacity={active ? 0.55 : 0.25}
      />
    </svg>
  );
}

function SubstationIcon({ active, color }: { active: boolean; color: string }) {
  const c = active ? color : "#3d5068";
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="2" y="10" width="18" height="10" rx="1.5"
        stroke={c} strokeWidth="1.5"
        fill={active ? color : "none"} fillOpacity="0.1" />
      <path d="M7 10V8a4 4 0 018 0v2" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12.5 14l-3 4.5h6l-3-4.5z" fill={c} opacity={active ? 0.9 : 0.6} />
    </svg>
  );
}

function SolarIcon({ active, color }: { active: boolean; color: string }) {
  const c = active ? color : "#3d5068";
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <rect x="1" y="5.5" width="20" height="12" rx="1.5"
        stroke={c} strokeWidth="1.5"
        fill={active ? color : "none"} fillOpacity="0.07" />
      <line x1="7.5" y1="5.5" x2="7.5" y2="17.5" stroke={c} strokeWidth="1" opacity="0.45" />
      <line x1="14.5" y1="5.5" x2="14.5" y2="17.5" stroke={c} strokeWidth="1" opacity="0.45" />
      <line x1="1" y1="11.5" x2="21" y2="11.5" stroke={c} strokeWidth="1" opacity="0.45" />
      <path d="M19 2l.8-1.5M20.5 3.5L22 3M19.5 4l1.5.7"
        stroke={c} strokeWidth="1.2" strokeLinecap="round" opacity={active ? 0.75 : 0.3} />
    </svg>
  );
}

function HighVoltageIcon({ active, color }: { active: boolean; color: string }) {
  const c = active ? color : "#3d5068";
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 2L2.5 19h17L11 2z"
        stroke={c} strokeWidth="1.5"
        fill={active ? color : "none"} fillOpacity="0.08"
        strokeLinejoin="round" />
      <path d="M12.5 9l-3 5h3l-3 5"
        stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── 岗位数据 ──────────────────────────────────────────────
const JOBS = [
  {
    id: "10kV_Distribution_Ops",
    label: "10kV 配电运维",
    desc: "配电箱巡检 · 停送电操作 · 故障处理",
    color: "#3b82f6",
    Icon: PowerGridIcon,
  },
  {
    id: "Substation_Inspection",
    label: "变电站巡检",
    desc: "主变巡视 · 保护装置检查 · 倒闸操作",
    color: "#a78bfa",
    Icon: SubstationIcon,
  },
  {
    id: "Photovoltaic_Ops",
    label: "光伏电站运维",
    desc: "组件巡检 · 逆变器维护 · 并网监控",
    color: "#fb923c",
    Icon: SolarIcon,
  },
  {
    id: "High_Voltage_Work",
    label: "高压带电作业",
    desc: "带电检修 · 绝缘防护 · 安全距离管控",
    color: "#f87171",
    Icon: HighVoltageIcon,
  },
];

export default function SelectPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const selectedJob = JOBS.find((j) => j.id === selected);

  return (
    <div
      className="grid-bg min-h-[100dvh] flex flex-col"
      style={{ maxWidth: 500, margin: "0 auto" }}
    >
      {/* ── Header ─────────────────────────────────────── */}
      <header className="flex items-center justify-between px-5 pt-9 pb-5">
        <div className="flex items-center gap-2.5" onClick={() => router.push("/")} style={{ cursor: "pointer" }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: 9,
              background: "rgba(59,130,246,0.14)",
              border: "1px solid rgba(59,130,246,0.32)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.09)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M8 1L3 8h5l-2 5 8-9H8V1z" fill="#3b82f6" />
            </svg>
          </div>
          <span style={{
            fontSize: 15, fontWeight: 700,
            color: "#e2e8f0", letterSpacing: "-0.025em",
          }}>
            PowerLink
          </span>
        </div>
        <button
          onClick={() => router.push("/report")}
          style={{
            fontSize: 11, fontWeight: 500,
            color: "#475569",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 8, padding: "5px 12px",
            cursor: "pointer",
          }}
        >
          企业管理端
        </button>
      </header>

      {/* ── Hero ────────────────────────────────────────── */}
      <div className="px-5 mb-7">
        <p style={{
          fontSize: 10, fontWeight: 700,
          color: "#3b82f6",
          letterSpacing: "0.12em", textTransform: "uppercase",
          marginBottom: 10, opacity: 0.9,
        }}>
          AI Invited Assessment
        </p>
        <h1 style={{
          fontSize: 33, fontWeight: 800, lineHeight: 1.05,
          letterSpacing: "-0.035em", color: "#f1f5f9", marginBottom: 10,
        }}>
          受邀工人<br />能力测评
        </h1>
        <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.75 }}>
          企业 / 分包商邀请您参与本次测评<br />
          覆盖 4 大岗位 · 12 个实战安全场景
        </p>

        {/* 装饰线 */}
        <div style={{
          marginTop: 16,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <div style={{ width: 24, height: 1, background: "rgba(59,130,246,0.35)" }} />
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "rgba(59,130,246,0.4)" }} />
          <div style={{ width: 12, height: 1, background: "rgba(59,130,246,0.18)" }} />
        </div>
      </div>

      {/* ── 岗位卡片 ─────────────────────────────────────── */}
      <div className="px-5 flex-1">
        <p style={{
          fontSize: 10, fontWeight: 600,
          color: "#334155", letterSpacing: "0.08em", textTransform: "uppercase",
          marginBottom: 12,
        }}>
          选择您的作业岗位
        </p>
        <div className="grid grid-cols-2 gap-3">
          {JOBS.map((job) => {
            const on = selected === job.id;
            return (
              <button
                key={job.id}
                onClick={() => setSelected(on ? null : job.id)}
                style={{
                  textAlign: "left",
                  borderRadius: 16,
                  padding: "15px",
                  background: on ? `${job.color}12` : "rgba(13,24,41,0.75)",
                  border: `1px solid ${on ? job.color + "50" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: on
                    ? `0 0 30px ${job.color}16, inset 0 1px 0 rgba(255,255,255,0.08)`
                    : "inset 0 1px 0 rgba(255,255,255,0.04)",
                  transform: on ? "scale(1.03)" : "scale(1)",
                  transition: "all 0.17s ease",
                  cursor: "pointer",
                }}
              >
                {/* 图标框 */}
                <div style={{
                  width: 40, height: 40, borderRadius: 11,
                  background: on ? `${job.color}15` : "rgba(255,255,255,0.035)",
                  border: `1px solid ${on ? job.color + "35" : "rgba(255,255,255,0.06)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 11,
                }}>
                  <job.Icon active={on} color={job.color} />
                </div>

                {/* 标题 */}
                <div style={{
                  fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em",
                  color: on ? "#f1f5f9" : "#94a3b8",
                  marginBottom: 4,
                }}>
                  {job.label}
                </div>

                {/* 描述 */}
                <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.55 }}>
                  {job.desc}
                </div>

                {/* 已选指示 */}
                {on && (
                  <div style={{
                    display: "flex", alignItems: "center", gap: 5,
                    marginTop: 10,
                  }}>
                    <div style={{
                      width: 5, height: 5, borderRadius: "50%",
                      background: job.color,
                      boxShadow: `0 0 6px ${job.color}`,
                    }} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: job.color }}>已选择</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── CTA ─────────────────────────────────────────── */}
      <div className="px-5 pt-6 pb-10">
        <button
          onClick={() =>
            selected &&
            router.push(`/profile?job=${encodeURIComponent(selected)}&talent_id=1`)
          }
          disabled={!selected}
          style={{
            width: "100%", borderRadius: 14, padding: "15px",
            fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em",
            background: selected ? "#3b82f6" : "rgba(59,130,246,0.07)",
            color: selected ? "white" : "#2d3f58",
            border: selected ? "none" : "1px solid rgba(59,130,246,0.1)",
            boxShadow: selected
              ? "0 0 36px rgba(59,130,246,0.28), 0 4px 18px rgba(0,0,0,0.25)"
              : "none",
            cursor: selected ? "pointer" : "not-allowed",
            transition: "all 0.2s ease",
          }}
        >
          {selected
            ? `开始「${selectedJob?.label}」受邀测评 →`
            : "请先选择作业岗位"}
        </button>
      </div>
    </div>
  );
}

"use client";
import { useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

// ─── 配色 ──────────────────────────────────────────────────
const C = {
  bg: "#060c18",
  surface: "#0a1628",
  surface2: "#0e1e38",
  border: "rgba(59,130,246,0.12)",
  borderHover: "rgba(232,184,75,0.35)",
  blue: "#3b82f6",
  blueGlow: "rgba(59,130,246,0.25)",
  yellow: "#e8b84b",
  yellowDim: "rgba(232,184,75,0.12)",
  text: "#e2e8f0",
  muted: "#64748b",
  muted2: "#94a3b8",
};

// ─── Hero 右侧真实图片 ───────────────────────────────────────
function HeroImage() {
  return (
    <div style={{ position: "relative", width: 500, height: 370, flexShrink: 0 }}>
      {/* 外层渐变边框 */}
      <div style={{
        position: "absolute", inset: 0, borderRadius: 22,
        padding: 1.5,
        background: `linear-gradient(135deg, rgba(59,130,246,0.5) 0%, rgba(232,184,75,0.3) 60%, rgba(59,130,246,0.1) 100%)`,
      }}>
        <div style={{ borderRadius: 21, overflow: "hidden", height: "100%", position: "relative" }}>
          {/* 主图 */}
          <img
            src="/images/hero-bg.jpg"
            alt="电力变电站"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          {/* 底部渐变遮罩 */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(6,12,24,0.1) 40%, rgba(6,12,24,0.75) 100%)",
          }} />
          {/* 底部标签栏 */}
          <div style={{
            position: "absolute", bottom: 14, left: 14, right: 14,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "rgba(6,12,24,0.72)",
            backdropFilter: "blur(12px)",
            borderRadius: 12, padding: "9px 14px",
            border: "1px solid rgba(59,130,246,0.2)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#e8b84b", boxShadow: "0 0 6px #e8b84b" }} />
              <span style={{ fontSize: 12, color: "#e2e8f0", fontWeight: 600 }}>10kV 配电站 · 真实场景题库</span>
            </div>
            <span style={{ fontFamily: "monospace", fontSize: 11, color: "#64748b" }}>12,324 题</span>
          </div>
          {/* 左上角小角标 */}
          <div style={{
            position: "absolute", top: 14, left: 14,
            background: "rgba(232,184,75,0.15)",
            border: "1px solid rgba(232,184,75,0.3)",
            borderRadius: 6, padding: "3px 9px",
          }}>
            <span style={{ fontSize: 10, color: "#e8b84b", fontWeight: 700, letterSpacing: "0.06em" }}>LIVE FIELD</span>
          </div>
        </div>
      </div>
      {/* 外部蓝色光晕 */}
      <div style={{
        position: "absolute", top: -30, right: -30, width: 180, height: 180,
        background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: -20, left: -20, width: 140, height: 140,
        background: "radial-gradient(circle, rgba(232,184,75,0.07) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
    </div>
  );
}

// ─── 导航栏 ─────────────────────────────────────────────────
function Navbar({ onEnter }: { onEnter: () => void }) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
      borderBottom: `1px solid ${C.border}`,
      background: "rgba(6,12,24,0.85)",
      backdropFilter: "blur(16px)",
    }}>
      <div className="nav-inner" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: `linear-gradient(135deg, ${C.surface2}, rgba(59,130,246,0.2))`,
            border: `1px solid rgba(59,130,246,0.3)`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M9 1L3 9h5l-3 6 9-8H9l1-6z" fill={C.yellow} />
            </svg>
          </div>
          <span style={{ color: C.text, fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>PowerLink</span>
          <span style={{ color: C.muted, fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", marginLeft: 2 }}>用工评估与风险管理系统</span>
        </div>

        {/* 右侧按钮 */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={onEnter} style={{
            background: "none", border: `1px solid ${C.border}`, color: C.muted2,
            borderRadius: 8, padding: "6px 16px", fontSize: 13, cursor: "pointer",
            transition: "all 0.15s",
          }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = "rgba(59,130,246,0.3)"; (e.target as HTMLElement).style.color = C.text; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = C.border; (e.target as HTMLElement).style.color = C.muted2; }}
          >
            工人受邀测评
          </button>
          <button onClick={onEnter} style={{
            background: C.yellow, color: C.bg, border: "none",
            borderRadius: 8, padding: "7px 18px", fontSize: 13, fontWeight: 700,
            cursor: "pointer", transition: "all 0.15s",
            boxShadow: `0 0 20px rgba(232,184,75,0.25)`,
          }}
            onMouseEnter={e => { (e.target as HTMLElement).style.opacity = "0.9"; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.opacity = "1"; }}
          >
            企业管理端
          </button>
        </div>
      </div>
    </nav>
  );
}

// ─── Hero ────────────────────────────────────────────────────
function Hero({ onEnter }: { onEnter: () => void }) {
  return (
    <section style={{
      minHeight: "100dvh", display: "flex", alignItems: "center",
      paddingTop: 60, position: "relative", overflow: "hidden",
    }}>
      {/* 背景网格 */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        backgroundImage: `linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
      }} />
      {/* 背景渐变光 */}
      <div style={{
        position: "absolute", top: "20%", left: "5%", width: 600, height: 600,
        background: "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 65%)",
        pointerEvents: "none", zIndex: 0,
      }} />
      <div style={{
        position: "absolute", top: "30%", right: "10%", width: 400, height: 400,
        background: "radial-gradient(circle, rgba(232,184,75,0.05) 0%, transparent 65%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      <div className="hero-inner" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", display: "flex", alignItems: "center", gap: 60, position: "relative", zIndex: 1, width: "100%" }}>
        {/* 左侧文字 */}
        <motion.div
          className="hero-left"
          style={{ flex: "0 0 520px" }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 标签 */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 28,
            background: C.yellowDim, border: `1px solid rgba(232,184,75,0.25)`,
            borderRadius: 20, padding: "5px 14px",
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.yellow }} />
            <span style={{ color: C.yellow, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em" }}>
              AI 驱动 · 电力行业专属
            </span>
          </div>

          {/* 大标题 */}
          <h1 style={{
            fontSize: 58, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05,
            color: C.text, marginBottom: 20,
          }}>
            看清自有
            <br />
            <span style={{ color: C.yellow }}>班组能力</span>
            <br />
            管控用工风险
          </h1>

          {/* 副标题 */}
          <p style={{
            fontSize: 17, color: C.muted2, lineHeight: 1.7, marginBottom: 36,
            maxWidth: 420,
          }}>
            优先帮助企业和分包商透明化自有班组资源，只在项目出现缺口时，提供匿名化、受控的协作推荐。
          </p>

          {/* CTA 按钮组 */}
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 48 }}>
            <button onClick={onEnter} style={{
              background: C.yellow, color: C.bg, border: "none",
              borderRadius: 10, padding: "13px 28px", fontSize: 15, fontWeight: 700,
              cursor: "pointer", transition: "all 0.2s",
              boxShadow: `0 4px 24px rgba(232,184,75,0.3)`,
            }}>
              进入用工驾驶舱
            </button>
            <button onClick={onEnter} style={{
              background: "rgba(59,130,246,0.08)", color: C.muted2,
              border: `1px solid rgba(59,130,246,0.2)`, borderRadius: 10,
              padding: "13px 24px", fontSize: 15, fontWeight: 500, cursor: "pointer",
              transition: "all 0.2s",
            }}>
              工人受邀测评 →
            </button>
          </div>

          {/* 统计数字 */}
          <div style={{ display: "flex", gap: 32, paddingTop: 28, borderTop: `1px solid ${C.border}` }}>
          {[
              { num: "12,324", label: "道安规题库" },
              { num: "4", label: "高危岗位方向" },
              { num: "AI+专家", label: "双重评估" },
            ].map(({ num, label }) => (
              <div key={label}>
                <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 700, color: C.text, letterSpacing: "-0.03em" }}>{num}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 右侧图片 */}
        <motion.div
          className="hero-img-wrap"
          style={{ flex: 1, display: "flex", justifyContent: "center" }}
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroImage />
        </motion.div>
      </div>

      {/* 底部渐隐 */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 120,
        background: `linear-gradient(transparent, ${C.bg})`,
        pointerEvents: "none", zIndex: 2,
      }} />
    </section>
  );
}

// ─── 痛点 ─────────────────────────────────────────────────────
function WhySection() {
  const problems = [
    {
      icon: "📋",
      label: "证书不等于能力",
      desc: "持证上岗只是入门门槛，面对真实的高压设备故障，经验和判断力才是关键。上岗前不评估，出事后才发现。",
    },
    {
      icon: "⏱",
      label: "班组底数不透明",
      desc: "不清楚自有班组里谁真的能扛高风险岗位，项目开工前还在靠经验判断，用工决策全靠感觉。",
    },
    {
      icon: "⚡",
      label: "协作暴露核心资源",
      desc: "一旦把自己的班组放到公开平台推荐，就面临「被挖人」风险。分包商和队长不愿意上传数据，平台价值归零。",
    },
  ];

  return (
    <section style={{ padding: "100px 32px", position: "relative" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* 标题 */}
        <div style={{ marginBottom: 60 }}>
          <div style={{ fontSize: 12, color: C.yellow, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 12 }}>
            PROBLEM
          </div>
          <h2 style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em", color: C.text, lineHeight: 1.15 }}>
            电力企业用工<br />
            <span style={{ color: C.muted2 }}>三个核心痛点</span>
          </h2>
        </div>

        {/* 不对称布局：1大+2小 */}
        <div className="why-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {problems.map((p, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              style={{
                background: i === 0 ? C.surface2 : C.surface,
                border: `1px solid ${i === 0 ? "rgba(232,184,75,0.2)" : C.border}`,
                borderRadius: 16, padding: i === 0 ? "36px 32px" : "28px 24px",
                boxShadow: i === 0 ? `0 0 40px rgba(232,184,75,0.05), inset 0 1px 0 rgba(255,255,255,0.04)` : "inset 0 1px 0 rgba(255,255,255,0.03)",
                gridRow: i === 0 ? "span 1" : "span 1",
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10, marginBottom: 20,
                background: i === 0 ? C.yellowDim : "rgba(59,130,246,0.08)",
                border: `1px solid ${i === 0 ? "rgba(232,184,75,0.25)" : "rgba(59,130,246,0.15)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  {i === 0 && <path d="M9 2l2.5 5 5.5 0.8-4 3.9 0.95 5.5L9 14.5 4.05 17.2 5 11.7 1 7.8l5.5-0.8z" fill={C.yellow} fillOpacity="0.8" />}
                  {i === 1 && <><circle cx="9" cy="9" r="7" stroke={C.blue} strokeWidth="1.5" /><path d="M9 5v5l3 2" stroke={C.blue} strokeWidth="1.5" strokeLinecap="round" /></>}
                  {i === 2 && <path d="M10 2L4 10h5l-3 6 9-8h-5l1-6z" fill={C.yellow} fillOpacity="0.8" />}
                </svg>
              </div>
              <div style={{ fontSize: i===0?18:16, fontWeight: 700, color: C.text, marginBottom: 10, letterSpacing: "-0.02em" }}>
                {p.label}
              </div>
              <p style={{ fontSize: 14, color: C.muted2, lineHeight: 1.65 }}>{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 流程 ─────────────────────────────────────────────────────
function HowSection() {
  const steps = [
    { num: "01", title: "工人受邀参与测评", desc: "企业或分包商发出邀请，工人凭邀请码进入场景测评。不是公开找工作，是内部胜任力核验。" },
    { num: "02", title: "AI 生成能力与风险画像", desc: "老师傅出题，AI 分析处置思路，生成包含技术能力、安全意识、风险标签的可解释画像。" },
    { num: "03", title: "企业看清自有资源，缺口才协作", desc: "在用工风险驾驶舱中查看自有班组覆盖率，只有在项目出现缺口时，才触发匿名化、受控的协作推荐。" },
  ];

  return (
    <section style={{ padding: "100px 32px", background: `linear-gradient(180deg, transparent 0%, rgba(10,22,40,0.5) 50%, transparent 100%)` }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div className="how-inner" style={{ display: "flex", alignItems: "flex-start", gap: 80 }}>
          {/* 左侧标题 */}
          <div className="how-left" style={{ flex: "0 0 320px" }}>
            <div style={{ fontSize: 12, color: C.blue, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 12 }}>HOW IT WORKS</div>
            <h2 style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em", color: C.text, lineHeight: 1.15, marginBottom: 24 }}>
              三步实现<br />用工风险闭环管控
            </h2>
            <p style={{ fontSize: 15, color: C.muted2, lineHeight: 1.7 }}>
              从测评到画像全程自动化，最快 10 分钟生成一份可信的电工能力档案，帮助企业先看清自己人。
            </p>
          </div>

          {/* 右侧步骤 */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 0 }}>
            {steps.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                style={{ display: "flex", gap: 24, paddingBottom: i < steps.length-1 ? 32 : 0, position: "relative" }}
              >
                {/* 竖线连接 */}
                {i < steps.length-1 && (
                  <div style={{
                    position: "absolute", left: 19, top: 48, bottom: 0, width: 1,
                    background: `linear-gradient(${C.border}, transparent)`,
                  }} />
                )}
                {/* 数字圆 */}
                <div style={{
                  width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                  background: i === 1 ? C.yellowDim : C.surface2,
                  border: `1px solid ${i === 1 ? "rgba(232,184,75,0.3)" : C.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: i === 1 ? `0 0 20px rgba(232,184,75,0.1)` : "none",
                }}>
                  <span style={{
                    fontFamily: "monospace", fontSize: 12, fontWeight: 700,
                    color: i === 1 ? C.yellow : C.muted2,
                  }}>{s.num}</span>
                </div>
                {/* 内容 */}
                <div style={{ paddingTop: 8 }}>
                  <div style={{ fontSize: 17, fontWeight: 700, color: C.text, marginBottom: 8, letterSpacing: "-0.02em" }}>{s.title}</div>
                  <p style={{ fontSize: 14, color: C.muted2, lineHeight: 1.65 }}>{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── AI 能力可视化横幅 ─────────────────────────────────────
function ShowcaseSection() {
  return (
    <section style={{ padding: "0 32px 100px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ borderRadius: 24, overflow: "hidden", position: "relative", height: 380 }}>
          {/* 背景图 */}
          <img
            src="/images/assessment-visual.jpg"
            alt="AI 能力分析可视化"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
          {/* 深色遮罩，左侧更深 */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(105deg, rgba(6,12,24,0.88) 0%, rgba(6,12,24,0.55) 45%, rgba(6,12,24,0.2) 100%)",
          }} />
          {/* 文字内容 */}
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 60px" }}>
            <div>
              <div style={{ fontSize: 11, color: C.yellow, fontWeight: 700, letterSpacing: "0.12em", marginBottom: 14 }}>
                POWERED BY AI
              </div>
              <h3 style={{
                fontSize: 36, fontWeight: 800, color: C.text,
                letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: 16,
              }}>
                每一道场景题背后<br />
                <span style={{ color: C.yellow }}>都是真实的安全边界</span>
              </h3>
              <p style={{ fontSize: 15, color: C.muted2, maxWidth: 340, lineHeight: 1.65 }}>
                AI 实时分析处置逻辑，生成可解释的能力与风险画像。数据归属企业，不对外公开暴露。
              </p>
            </div>
          </div>
          {/* 右侧小数据标签 */}
          <div style={{ position: "absolute", right: 40, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { label: "高压作业规范", val: "92%" },
              { label: "安全防护意识", val: "88%" },
              { label: "应急处置能力", val: "76%" },
            ].map(({ label, val }) => (
              <div key={label} style={{
                background: "rgba(6,12,24,0.75)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(59,130,246,0.2)",
                borderRadius: 10, padding: "10px 16px",
                display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
              }}>
                <span style={{ fontSize: 12, color: C.muted2 }}>{label}</span>
                <span style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 700, color: C.yellow }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 三类入口 ──────────────────────────────────────────────────
function PortalSection({ onWorker, onEnterprise }: { onWorker: () => void; onEnterprise: () => void }) {
  const portals = [
    {
      role: "工人端",
      tag: "WORKER",
      title: "受邀完成测评",
      desc: "收到企业或队长邀请后进入测评，完成场景题，生成个人能力与风险画像。测评不是找工作，是为了让你的真实能力有据可查。",
      cta: "进入受邀测评",
      color: C.blue,
      colorDim: "rgba(59,130,246,0.1)",
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M11 2v4M11 16v4M2 11h4M16 11h4" stroke={C.blue} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="11" cy="11" r="3" fill="rgba(59,130,246,0.3)" stroke={C.blue} strokeWidth="1.5" />
        </svg>
      ),
    },
    {
      role: "企业端",
      tag: "ENTERPRISE",
      title: "看清自有班组，管控用工风险",
      desc: "邀请自有工人完成测评，在用工风险驾驶舱中查看班组能力覆盖率。缺口场景下，系统提供匿名化、经归属方确认的协作推荐。",
      cta: "进入用工驾驶舱",
      color: C.yellow,
      colorDim: C.yellowDim,
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <rect x="3" y="8" width="16" height="11" rx="2" stroke={C.yellow} strokeWidth="1.5" />
          <path d="M7 8V6a4 4 0 018 0v2" stroke={C.yellow} strokeWidth="1.5" />
          <circle cx="11" cy="13" r="2" fill={C.yellow} fillOpacity="0.8" />
        </svg>
      ),
    },
    {
      role: "专家端",
      tag: "EXPERT",
      title: "为行业标准背书",
      desc: "参与高风险场景的二次审核，你的专业判断成为平台可信度的基础，同时获取专家认证。",
      cta: "申请专家入驻",
      color: C.muted2,
      colorDim: "rgba(148,163,184,0.08)",
      icon: (
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <circle cx="11" cy="8" r="4" stroke={C.muted2} strokeWidth="1.5" />
          <path d="M3 19c0-4 3.6-7 8-7s8 3 8 7" stroke={C.muted2} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M15 6l1.5 1.5L19 5" stroke={C.yellow} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  return (
    <section style={{ padding: "100px 32px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ fontSize: 12, color: C.yellow, fontWeight: 600, letterSpacing: "0.1em", marginBottom: 12 }}>PORTALS</div>
          <h2 style={{ fontSize: 38, fontWeight: 800, letterSpacing: "-0.03em", color: C.text }}>三类使用入口</h2>
        </div>

        <div className="portal-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {portals.map((p, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6, borderColor: p.color + "55" }}
              transition={{ duration: 0.2 }}
              style={{
                background: i === 1 ? C.surface2 : C.surface,
                border: `1px solid ${i === 1 ? "rgba(232,184,75,0.2)" : C.border}`,
                borderRadius: 20, padding: "36px 32px",
                cursor: "pointer",
                boxShadow: i === 1 ? `0 8px 40px rgba(232,184,75,0.06), inset 0 1px 0 rgba(255,255,255,0.05)` : "inset 0 1px 0 rgba(255,255,255,0.03)",
                position: "relative", overflow: "hidden",
                transition: "all 0.25s",
              }}
              onClick={i === 0 ? onWorker : i === 1 ? onEnterprise : onWorker}
            >
              {/* 角落光效 */}
              {i === 1 && (
                <div style={{
                  position: "absolute", top: 0, right: 0, width: 120, height: 120,
                  background: "radial-gradient(circle at 100% 0%, rgba(232,184,75,0.08) 0%, transparent 60%)",
                  pointerEvents: "none",
                }} />
              )}

              {/* 企业卡片图片 */}
              {i === 1 && (
                <div style={{
                  marginBottom: 20, borderRadius: 12, overflow: "hidden",
                  height: 120, position: "relative",
                }}>
                  <img
                    src="/images/enterprise-portal.jpg"
                    alt="企业能力评估"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <div style={{
                    position: "absolute", inset: 0,
                    background: "linear-gradient(to bottom, transparent 40%, rgba(14,30,56,0.85) 100%)",
                  }} />
                </div>
              )}

              {/* 图标 */}
              <div style={{
                width: 48, height: 48, borderRadius: 12, marginBottom: 24,
                background: p.colorDim,
                border: `1px solid ${p.color}22`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {p.icon}
              </div>

              {/* 标签 */}
              <div style={{ fontSize: 10, color: p.color, fontWeight: 700, letterSpacing: "0.1em", marginBottom: 10 }}>{p.tag}</div>

              {/* 标题 */}
              <div style={{ fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 12, letterSpacing: "-0.02em" }}>{p.title}</div>

              {/* 描述 */}
              <p style={{ fontSize: 14, color: C.muted2, lineHeight: 1.65, marginBottom: 28 }}>{p.desc}</p>

              {/* CTA */}
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: p.color, fontSize: 14, fontWeight: 600 }}>
                {p.cta}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7h8M8 4l3 3-3 3" stroke={p.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 底部 ─────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      borderTop: `1px solid ${C.border}`,
      padding: "32px 32px",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M9 1L3 9h5l-3 6 9-8H9l1-6z" fill={C.yellow} fillOpacity="0.7" />
          </svg>
          <span style={{ color: C.muted, fontSize: 13 }}>PowerLink · 电力用工评估与风险管理系统</span>
        </div>
        <span style={{ color: C.muted, fontSize: 12 }}>优先管理自己人，缺口场景再受控协作</span>
      </div>
    </footer>
  );
}

// ─── 主页面 ───────────────────────────────────────────────────
export default function LandingPage() {
  const router = useRouter();
  const handleEnter = () => router.push("/login");
  const handleWorker = () => router.push("/login");
  const handleEnterprise = () => router.push("/report");

  return (
    <div style={{ background: C.bg, minHeight: "100dvh" }}>
      <style>{`
        @keyframes pulse-orbit {
          0%, 100% { transform: scale(1); opacity: 0.06; }
          50% { transform: scale(1.04); opacity: 0.12; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .nav-inner { padding: 0 16px !important; }
          .nav-inner span[style] { display: none !important; }
          .hero-inner { flex-direction: column !important; padding: 24px 20px !important; gap: 32px !important; align-items: flex-start !important; }
          .hero-left { flex: unset !important; width: 100% !important; }
          .hero-left h1 { font-size: 38px !important; }
          .hero-left p { font-size: 15px !important; }
          .hero-img-wrap { display: none !important; }
          .why-grid { grid-template-columns: 1fr !important; }
          .how-inner { flex-direction: column !important; gap: 40px !important; }
          .how-left { flex: unset !important; width: 100% !important; }
          .portal-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <Navbar onEnter={handleEnter} />
      <Hero onEnter={handleEnter} />
      <WhySection />
      <HowSection />
      <ShowcaseSection />
      <PortalSection onWorker={handleWorker} onEnterprise={handleEnterprise} />
      <Footer />
    </div>
  );
}

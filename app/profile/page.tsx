"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── 设计系统（移动端教育App风格：深底+彩色卡片+扁平游戏化） ─────
const C = {
  bg:      "#0a0f1e",
  surface: "#111827",
  card1:   "rgba(245,158,11,0.12)",
  card2:   "rgba(34,211,238,0.10)",
  card3:   "rgba(74,222,128,0.10)",
  yellow:  "#f59e0b",
  cyan:    "#22d3ee",
  green:   "#4ade80",
  red:     "#f87171",
  purple:  "#a78bfa",
  text:    "#f1f5f9",
  muted:   "rgba(148,163,184,0.7)",
  border:  "rgba(255,255,255,0.08)",
};

// ─── 等级系统 ────────────────────────────────────────────────
const LEVELS = [
  { lv: 1, title: "安全新手",  min: 0,    max: 100,  color: "#94a3b8", emoji: "🔩" },
  { lv: 2, title: "岗位见习",  min: 100,  max: 300,  color: "#60a5fa", emoji: "🔧" },
  { lv: 3, title: "熟练工",    min: 300,  max: 600,  color: C.green,   emoji: "⚡" },
  { lv: 4, title: "技术骨干",  min: 600,  max: 1000, color: C.yellow,  emoji: "🏆" },
  { lv: 5, title: "安全标兵",  min: 1000, max: 1500, color: "#f97316", emoji: "🥇" },
];
function getLevelInfo(xp: number) {
  for (const l of LEVELS) {
    if (xp < l.max) return { ...l, pct: ((xp - l.min) / (l.max - l.min)) * 100 };
  }
  return { ...LEVELS[4], pct: 100 };
}

// ─── Mock ────────────────────────────────────────────────────
const XP = 420;
const ASSESSMENTS = [
  { id: 4, date: "03-26", score: 78, xp: 120, tags: ["高压作业规范", "配网操作"], comment: "倒闸操作顺序答得不错，但安全距离的边界——0.7米和1.5米——你说混了，这个要记牢。" },
  { id: 3, date: "03-19", score: 65, xp: 80,  tags: ["安全规程", "接地装置"],    comment: "接地线挂设顺序答反了，这是大忌。先挂接地端、再挂导线端。回去把《电安规》第14条重读三遍。" },
  { id: 2, date: "03-10", score: 72, xp: 100, tags: ["设备巡视", "异常处理"],    comment: "变压器油位异常处理答得不错，但油温超标判断标准记成90度了，实际是85度。细节决定安全。" },
  { id: 1, date: "02-28", score: 51, xp: 60,  tags: ["基础知识"],               comment: "第一次见面，基础不扎实，但态度认真。安全规程薄弱，继续学。" },
];

const SKILLS = [
  { name: "安全距离",   score: 45, color: C.red,    abbr: "安" },
  { name: "接地操作",   score: 52, color: "#fb923c", abbr: "地" },
  { name: "继电保护",   score: 58, color: C.yellow,  abbr: "继" },
  { name: "设备温度",   score: 63, color: C.yellow,  abbr: "温" },
  { name: "倒闸操作",   score: 78, color: C.cyan,    abbr: "闸" },
  { name: "安全规程",   score: 74, color: C.cyan,    abbr: "规" },
];

const COURSES = [
  { id: 1, title: "10kV 倒闸操作全解", cat: "实景案例", lv: 2, dur: "25分钟", img: "https://images.pexels.com/photos/1124461/pexels-photo-1124461.jpeg?auto=compress&cs=tinysrgb&w=600", hot: true, color: C.red },
  { id: 2, title: "安全距离速记口诀",  cat: "理论教学", lv: 1, dur: "12分钟", img: "https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?auto=compress&cs=tinysrgb&w=600",  hot: false, color: C.yellow },
  { id: 3, title: "接地装置标准作业",  cat: "实景案例", lv: 2, dur: "18分钟", img: "https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg?auto=compress&cs=tinysrgb&w=600",   hot: true, color: "#fb923c" },
  { id: 4, title: "变压器运行监测",    cat: "理论教学", lv: 3, dur: "32分钟", img: "https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=600", hot: false, color: C.cyan },
];

type Tab = "home" | "history" | "courses";

// ─── 组件：顶部 Hero 卡 ──────────────────────────────────────
function HeroCard({ xp }: { xp: number }) {
  const lv = getLevelInfo(xp);
  const next = LEVELS.find(l => l.lv === lv.lv + 1);
  return (
    <div style={{
      margin: "0 16px 0",
      borderRadius: 20,
      overflow: "hidden",
      position: "relative",
      background: `linear-gradient(135deg, #1a2340 0%, #0f1a2e 100%)`,
      border: `1px solid rgba(255,255,255,0.1)`,
      padding: "20px 20px 16px",
    }}>
      {/* 背景装饰 */}
      <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: `radial-gradient(circle, ${lv.color}25 0%, transparent 70%)`, pointerEvents: "none" }} />

      {/* 顶部行：头像+名字+徽章 */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: `linear-gradient(135deg, ${lv.color}30 0%, ${lv.color}10 100%)`,
          border: `2px solid ${lv.color}50`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 26, flexShrink: 0,
        }}>
          {lv.emoji}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 900, color: C.text, letterSpacing: "-0.02em" }}>张建国</div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 1 }}>10kV 配电运维</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 3 }}>当前等级</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", background: `${lv.color}18`, border: `1px solid ${lv.color}40`, borderRadius: 999 }}>
            <span style={{ fontSize: 13, fontWeight: 900, color: lv.color }}>Lv{lv.lv}</span>
            <span style={{ fontSize: 12, color: lv.color, fontWeight: 700 }}>{lv.title}</span>
          </div>
        </div>
      </div>

      {/* XP 进度 */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 700 }}>经验值</span>
          <span style={{ fontSize: 12, fontFamily: "monospace", color: lv.color, fontWeight: 700 }}>{xp} / {next?.max ?? lv.max} XP</span>
        </div>
        <div style={{ height: 8, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden", position: "relative" }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${lv.pct}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            style={{ height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${lv.color}, ${lv.color}bb)` }}
          />
          {/* 进度点 */}
          <motion.div
            initial={{ left: 0 }}
            animate={{ left: `${lv.pct}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            style={{ position: "absolute", top: "50%", transform: "translate(-50%, -50%)", width: 10, height: 10, borderRadius: "50%", background: lv.color, border: "2px solid #1a2340" }}
          />
        </div>
        {next && <div style={{ fontSize: 11, color: C.muted, marginTop: 5 }}>再获 {next.min - xp} XP 升至 Lv{next.lv} {next.title}</div>}
      </div>

      {/* 3项数据 */}
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {[["4次", "评测"], ["76%", "平均分"], ["3天", "连续"]].map(([val, label]) => (
          <div key={label} style={{ flex: 1, textAlign: "center", padding: "8px 0", background: "rgba(255,255,255,0.04)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: C.text, fontFamily: "monospace" }}>{val}</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 1, letterSpacing: "0.04em" }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 组件：老李寄语 ──────────────────────────────────────────
function LaoliBanner() {
  return (
    <div style={{ margin: "12px 16px 0", padding: "14px 14px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.18)", borderRadius: 16, display: "flex", gap: 10 }}>
      <div style={{ width: 36, height: 36, borderRadius: 12, overflow: "hidden", border: "2px solid rgba(245,158,11,0.35)", flexShrink: 0 }}>
        <img src="/laoli.jpg" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: C.yellow, fontWeight: 800, marginBottom: 4 }}>老李说</div>
        <div style={{ fontSize: 14, color: "rgba(241,245,249,0.8)", lineHeight: 1.6 }}>
          安全距离和接地操作这两块还差火候，先把对应课程啃了再说其他的。安全这事，没有捷径。
        </div>
      </div>
    </div>
  );
}

// ─── 组件：技能雷达（横向条形图） ────────────────────────────
function SkillsPanel() {
  return (
    <div style={{ margin: "16px 16px 0" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <span>能力图谱</span>
        <span style={{ fontSize: 11, padding: "2px 7px", background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.2)", borderRadius: 999, color: C.red, fontWeight: 700 }}>2项待提升</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {SKILLS.map(s => (
          <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 9, fontWeight: 900, width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 5, background: `${s.color}18`, color: s.color, flexShrink: 0 }}>{s.abbr}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.muted, width: 64, flexShrink: 0 }}>{s.name}</span>
            <div style={{ flex: 1, height: 8, borderRadius: 99, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${s.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ height: "100%", borderRadius: 99, background: s.color, opacity: s.score < 60 ? 1 : 0.8 }}
              />
            </div>
            <span style={{ fontSize: 12, fontFamily: "monospace", fontWeight: 700, color: s.color, width: 28, textAlign: "right", flexShrink: 0 }}>{s.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 组件：今日任务 ───────────────────────────────────────────
function TodayTasks() {
  const tasks = [
    { done: false, text: "学习《安全距离速记口诀》(12分钟)", xp: 20 },
    { done: false, text: "完成接地操作练习题10道", xp: 15 },
    { done: true,  text: "观看变压器运行监测视频", xp: 25 },
  ];
  return (
    <div style={{ margin: "16px 16px 0" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>今日任务</span>
        <span style={{ fontSize: 12, color: C.muted }}>1/3 完成</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {tasks.map((t, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: C.surface, border: `1px solid ${t.done ? "rgba(74,222,128,0.2)" : C.border}`, borderRadius: 12 }}>
            <div style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${t.done ? C.green : "rgba(255,255,255,0.2)"}`, background: t.done ? C.green : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10 }}>
              {t.done ? "✓" : ""}
            </div>
            <span style={{ flex: 1, fontSize: 13, color: t.done ? C.muted : C.text, textDecoration: t.done ? "line-through" : "none", lineHeight: 1.4 }}>{t.text}</span>
            <span style={{ fontSize: 11, padding: "2px 7px", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 999, color: C.yellow, fontWeight: 700, flexShrink: 0 }}>+{t.xp} XP</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 组件：评价历史 ────────────────────────────────────────────
function HistoryPanel() {
  const [openId, setOpenId] = useState<number | null>(null);
  return (
    <div style={{ margin: "4px 16px 0" }}>
      {ASSESSMENTS.map(a => {
        const isOpen = openId === a.id;
        const scoreColor = a.score >= 75 ? C.green : a.score >= 60 ? C.yellow : C.red;
        return (
          <div key={a.id} style={{ marginBottom: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden" }}>
            <div onClick={() => setOpenId(isOpen ? null : a.id)} style={{ padding: "14px 14px 12px", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: `${scoreColor}15`, border: `1px solid ${scoreColor}30`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontSize: 13, fontWeight: 900, color: scoreColor, fontFamily: "monospace", lineHeight: 1 }}>{a.score}</span>
                  <span style={{ fontSize: 7, color: scoreColor, letterSpacing: "0.04em" }}>分</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                    <span style={{ fontSize: 12, color: C.muted, fontFamily: "monospace" }}>{a.date}</span>
                    <span style={{ fontSize: 11, padding: "1px 6px", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 999, color: C.yellow, fontWeight: 700 }}>+{a.xp} XP</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                    {a.tags.map(t => (
                      <span key={t} style={{ fontSize: 11, padding: "1px 6px", background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.15)", borderRadius: 999, color: C.cyan, fontWeight: 700 }}>{t}</span>
                    ))}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: C.muted, transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
              </div>
            </div>
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ overflow: "hidden" }}
                >
                  <div style={{ margin: "0 14px 14px", padding: "12px", background: "rgba(245,158,11,0.05)", borderRadius: 10, borderLeft: "3px solid rgba(245,158,11,0.5)" }}>
                    <div style={{ fontSize: 11, color: C.yellow, fontWeight: 800, marginBottom: 6, letterSpacing: "0.08em" }}>老李点评</div>
                    <div style={{ fontSize: 13, color: "rgba(241,245,249,0.85)", lineHeight: 1.7 }}>{a.comment}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─── 组件：课程卡 ─────────────────────────────────────────────
function CoursesPanel() {
  return (
    <div style={{ margin: "4px 16px 0" }}>
      <div style={{ marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, color: C.muted }}>根据薄弱点推荐</span>
        <span style={{ fontSize: 12, color: C.cyan, cursor: "pointer" }}>全部课程</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {COURSES.map(c => (
          <div key={c.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden" }}>
            {/* 封面图 */}
            <div style={{ position: "relative", height: 150 }}>
              <img src={c.img} alt={c.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(17,24,39,0.95) 0%, rgba(17,24,39,0.2) 60%, transparent 100%)" }} />
              {/* 顶部左角标签 */}
              <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 5 }}>
                <span style={{ fontSize: 11, padding: "3px 8px", background: c.cat === "实景案例" ? "rgba(74,222,128,0.25)" : "rgba(34,211,238,0.2)", border: `1px solid ${c.cat === "实景案例" ? "rgba(74,222,128,0.4)" : "rgba(34,211,238,0.3)"}`, borderRadius: 999, color: c.cat === "实景案例" ? C.green : C.cyan, fontWeight: 800 }}>{c.cat}</span>
                {c.hot && <span style={{ fontSize: 11, padding: "3px 8px", background: "rgba(248,113,113,0.2)", border: "1px solid rgba(248,113,113,0.35)", borderRadius: 999, color: C.red, fontWeight: 800 }}>薄弱点推荐</span>}
              </div>
              {/* 底部时长 */}
              <div style={{ position: "absolute", bottom: 8, right: 10, fontSize: 11, color: "rgba(255,255,255,0.5)", fontFamily: "monospace" }}>{c.dur}</div>
              {/* 底部标题 */}
              <div style={{ position: "absolute", bottom: 8, left: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{c.title}</div>
              </div>
            </div>
            {/* 内容区 */}
            <div style={{ padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11, padding: "2px 8px", background: `${c.color}15`, border: `1px solid ${c.color}30`, borderRadius: 999, color: c.color, fontWeight: 700 }}>Lv {c.lv}+</span>
                <button style={{ padding: "8px 20px", background: `linear-gradient(135deg, ${c.color}20 0%, ${c.color}10 100%)`, border: `1px solid ${c.color}30`, borderRadius: 10, cursor: "pointer", fontSize: 12, fontWeight: 800, color: c.color, fontFamily: "inherit" }}>开始学习 →</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 主页面 ──────────────────────────────────────────────────
function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobType = searchParams.get("job") || "10kV_Distribution_Ops";
  const talentId = searchParams.get("talent_id") || "1";
  const [tab, setTab] = useState<Tab>("home");

  const TABS: { key: Tab; label: string; abbr: string }[] = [
    { key: "home",    label: "成长",   abbr: "长" },
    { key: "history", label: "评价",   abbr: "评" },
    { key: "courses", label: "课程",   abbr: "课" },
  ];

  return (
    <div style={{ minHeight: "100dvh", background: C.bg, fontFamily: "'Space Grotesk', system-ui, sans-serif", display: "flex", flexDirection: "column", maxWidth: 480, margin: "0 auto" }}>

      {/* ── 顶部导航 ───────────────────── */}
      <div style={{ display: "flex", alignItems: "center", padding: "14px 16px 10px", background: C.bg, position: "sticky", top: 0, zIndex: 50 }}>
        <button onClick={() => router.push("/")} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted, padding: 0, fontSize: 20, lineHeight: 1, marginRight: 8 }}>←</button>
        <span style={{ flex: 1, fontSize: 15, fontWeight: 800, color: C.text }}>我的成长档案</span>
        <button
          onClick={() => router.push("/select")}
          style={{ fontSize: 11, fontWeight: 600, color: "#475569", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "5px 10px", cursor: "pointer", marginRight: 8 }}
        >
          换岗位
        </button>
        <div style={{ width: 32, height: 32, borderRadius: 10, overflow: "hidden", border: "1.5px solid rgba(245,158,11,0.3)" }}>
          <img src="/laoli.jpg" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
        </div>
      </div>

      {/* ── 滚动内容 ───────────────────── */}
      <div style={{ flex: 1, overflowY: "auto", paddingBottom: 100 }}>

        {/* 英雄卡 */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <HeroCard xp={XP} />
        </motion.div>

        {/* 老李寄语 */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }}>
          <LaoliBanner />
        </motion.div>

        {/* Tab 切换 */}
        <div style={{ display: "flex", gap: 6, margin: "16px 16px 0", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 4 }}>
          {TABS.map(({ key, label, abbr }) => (
            <button key={key} onClick={() => setTab(key)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "10px 0", background: tab === key ? "rgba(245,158,11,0.14)" : "transparent", border: tab === key ? "1px solid rgba(245,158,11,0.28)" : "1px solid transparent", borderRadius: 10, cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit" }}>
              <span style={{ fontSize: 11, fontWeight: 900, width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, background: tab === key ? "rgba(245,158,11,0.2)" : "rgba(255,255,255,0.06)", color: tab === key ? C.yellow : C.muted }}>{abbr}</span>
              <span style={{ fontSize: 12, fontWeight: tab === key ? 800 : 500, color: tab === key ? C.yellow : C.muted }}>{label}</span>
            </button>
          ))}
        </div>

        {/* Tab 内容 */}
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
            {tab === "home" && (
              <>
                <SkillsPanel />
                <TodayTasks />
                {/* 置信度趋势迷你图 */}
                <div style={{ margin: "16px 16px 0", padding: "16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: C.text, marginBottom: 12 }}>评测置信度趋势</div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 56 }}>
                    {ASSESSMENTS.slice().reverse().map((a, i) => {
                      const color = a.score >= 75 ? C.green : a.score >= 60 ? C.yellow : C.red;
                      return (
                        <div key={a.id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <span style={{ fontSize: 9, color, fontFamily: "monospace", fontWeight: 700 }}>{a.score}</span>
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${a.score * 0.44}px` }}
                            transition={{ duration: 0.6, delay: i * 0.1 }}
                            style={{ width: "100%", background: color, borderRadius: "4px 4px 0 0", opacity: 0.85 }}
                          />
                          <span style={{ fontSize: 8, color: C.muted }}>{a.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
            {tab === "history" && <HistoryPanel />}
            {tab === "courses" && <CoursesPanel />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── 底部固定按钮 ───────────────── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, padding: "12px 16px 20px", background: `linear-gradient(to top, ${C.bg} 60%, transparent 100%)` }}>
        <button
          onClick={() => router.push(`/worker?job=${encodeURIComponent(jobType)}&talent_id=${talentId}`)}
          style={{ width: "100%", padding: "16px", background: `linear-gradient(135deg, ${C.yellow} 0%, #fbbf24 50%, ${C.cyan} 100%)`, border: "none", borderRadius: 16, color: "#0a0f1e", fontSize: 14, fontWeight: 900, letterSpacing: "0.08em", cursor: "pointer", fontFamily: "inherit" }}
        >
          开始老李评测 ⚡
        </button>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700;800;900&display=swap');
        ::-webkit-scrollbar { width: 0; }
      `}</style>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100dvh", background: "#0a0f1e" }} />}>
      <ProfileContent />
    </Suspense>
  );
}

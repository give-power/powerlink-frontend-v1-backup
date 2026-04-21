"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// ─── 内联 SVG 图标 ──────────────────────────────────────
const PhoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M3 3.5A1.5 1.5 0 014.5 2h2a1 1 0 011 .883l.5 3a1 1 0 01-.528 1.02L6.5 7.5s.9 2.5 2.5 4.1 4.1 2.5 4.1 2.5l1.597-.972a1 1 0 011.02-.028l3 .5A1 1 0 0119.5 14.5v2a1.5 1.5 0 01-1.5 1.5C7 18 2 13 2 5a2 2 0 011-1.5z"
      stroke="#b4c3dc" strokeWidth="1.4" fill="none" strokeLinejoin="round" />
  </svg>
);

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="4" y="9" width="12" height="9" rx="2" stroke="#b4c3dc" strokeWidth="1.4" />
    <path d="M7 9V7a3 3 0 016 0v2" stroke="#b4c3dc" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="10" cy="13.5" r="1.2" fill="#b4c3dc" />
  </svg>
);

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    {open ? (
      <>
        <path d="M1 9C3 5 6 3 9 3s6 2 8 6c-2 4-5 6-8 6s-6-2-8-6z"
          stroke="#b4c3dc" strokeWidth="1.3" />
        <circle cx="9" cy="9" r="2.2" stroke="#b4c3dc" strokeWidth="1.3" />
      </>
    ) : (
      <>
        <path d="M1 9C3 5 6 3 9 3s6 2 8 6c-2 4-5 6-8 6s-6-2-8-6z"
          stroke="rgba(173,198,255,0.35)" strokeWidth="1.3" />
        <line x1="3" y1="3" x2="15" y2="15" stroke="rgba(173,198,255,0.35)"
          strokeWidth="1.3" strokeLinecap="round" />
      </>
    )}
  </svg>
);

// ─── 电网铁塔 SVG ─────────────────────────────────────
const TowerSVG = ({ style }: { style?: React.CSSProperties }) => (
  <svg viewBox="0 0 120 220" fill="none" style={style}>
    {/* 主塔身 */}
    <line x1="60" y1="10" x2="60" y2="200" stroke="currentColor" strokeWidth="1.5" />
    {/* 横臂 - 顶 */}
    <line x1="20" y1="40" x2="100" y2="40" stroke="currentColor" strokeWidth="1.5" />
    {/* 横臂 - 中上 */}
    <line x1="25" y1="80" x2="95" y2="80" stroke="currentColor" strokeWidth="1.5" />
    {/* 横臂 - 中下 */}
    <line x1="30" y1="120" x2="90" y2="120" stroke="currentColor" strokeWidth="1.5" />
    {/* 斜撑 - 顶 */}
    <line x1="20" y1="40" x2="60" y2="10" stroke="currentColor" strokeWidth="1" />
    <line x1="100" y1="40" x2="60" y2="10" stroke="currentColor" strokeWidth="1" />
    {/* 斜撑 - 中 */}
    <line x1="25" y1="80" x2="60" y2="40" stroke="currentColor" strokeWidth="1" />
    <line x1="95" y1="80" x2="60" y2="40" stroke="currentColor" strokeWidth="1" />
    {/* 斜撑 - 下 */}
    <line x1="30" y1="120" x2="60" y2="80" stroke="currentColor" strokeWidth="1" />
    <line x1="90" y1="120" x2="60" y2="80" stroke="currentColor" strokeWidth="1" />
    {/* 塔腿 */}
    <line x1="60" y1="200" x2="15" y2="220" stroke="currentColor" strokeWidth="2" />
    <line x1="60" y1="200" x2="105" y2="220" stroke="currentColor" strokeWidth="2" />
    <line x1="60" y1="160" x2="15" y2="220" stroke="currentColor" strokeWidth="1" />
    <line x1="60" y1="160" x2="105" y2="220" stroke="currentColor" strokeWidth="1" />
    {/* 导线绝缘子 */}
    <circle cx="20" cy="40" r="3" fill="currentColor" opacity="0.6" />
    <circle cx="100" cy="40" r="3" fill="currentColor" opacity="0.6" />
    <circle cx="25" cy="80" r="3" fill="currentColor" opacity="0.6" />
    <circle cx="95" cy="80" r="3" fill="currentColor" opacity="0.6" />
    {/* 顶部避雷针 */}
    <line x1="60" y1="10" x2="60" y2="0" stroke="currentColor" strokeWidth="1.5" />
    <polygon points="60,0 57,8 63,8" fill="currentColor" opacity="0.8" />
  </svg>
);

// ─── 颜色常量 ──────────────────────────────────────────
const C = {
  bg: "#060d1a",
  heroBg: "#040810",
  panelBg: "rgba(6,12,24,0.97)",
  inputBg: "#050a16",
  yellow: "#d6c953",
  blue: "#94a3b8",
  textMain: "#dde1fb",
  textMuted: "rgba(194,198,214,0.45)",
  border: "rgba(66,71,84,0.5)",
};

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"worker" | "enterprise">("worker");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password !== "8888888") {
      setError("密码错误，请重试");
      return;
    }
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push(tab === "worker" ? "/select" : "/report");
    }, 800);
  }

  return (
    <div style={{
      minHeight: "100dvh",
      background: C.bg,
      fontFamily: "'Space Grotesk', system-ui, sans-serif",
      display: "flex",
      flexDirection: "column",
    }}>

      {/* ══ HERO 区 ═══════════════════════════════════════ */}
      <section style={{
        position: "relative",
        minHeight: 340,
        width: "100%",
        background: C.heroBg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}>

        {/* 网格背景 */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: `
            linear-gradient(rgba(173,198,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(173,198,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }} />

        {/* 主辐射光晕 */}
        <div style={{
          position: "absolute",
          top: "50%", left: "50%",
          transform: "translate(-50%, -55%)",
          width: 500, height: 300,
          background: "radial-gradient(ellipse, rgba(214,201,83,0.12) 0%, rgba(59,100,180,0.08) 40%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* 左铁塔 */}
        <div className="tower-fade" style={{
          position: "absolute", bottom: 0, left: "8%",
          width: 100, height: 180,
          color: "rgba(173,198,255,0.18)",
          filter: "drop-shadow(0 0 8px rgba(173,198,255,0.1))",
        }}>
          <TowerSVG style={{ width: "100%", height: "100%" }} />
        </div>

        {/* 右铁塔（镜像） */}
        <div className="tower-fade" style={{
          position: "absolute", bottom: 0, right: "8%",
          width: 100, height: 180,
          color: "rgba(173,198,255,0.18)",
          filter: "drop-shadow(0 0 8px rgba(173,198,255,0.1))",
          transform: "scaleX(-1)",
        }}>
          <TowerSVG style={{ width: "100%", height: "100%" }} />
        </div>

        {/* 导线（连接两塔） */}
        <svg style={{
          position: "absolute", bottom: "20%", left: 0, right: 0,
          width: "100%", height: 60, pointerEvents: "none",
        }} preserveAspectRatio="none" viewBox="0 0 400 60">
          {/* 上导线 */}
          <path
            className="wire-glow"
            d="M 40,5 Q 200,35 360,5"
            stroke="rgba(173,198,255,0.25)" strokeWidth="1" fill="none"
          />
          {/* 中导线 */}
          <path
            className="wire-glow"
            d="M 42,16 Q 200,46 358,16"
            stroke="rgba(173,198,255,0.2)" strokeWidth="1" fill="none"
          />
          {/* 下导线 */}
          <path
            className="wire-glow"
            d="M 44,28 Q 200,58 356,28"
            stroke="rgba(214,201,83,0.15)" strokeWidth="1" fill="none"
          />
        </svg>

        {/* 左上耳 */}
        <div className="electric-arc" style={{
          position: "absolute", top: "10%", left: "22%",
          width: 2, height: 110,
          background: `linear-gradient(to bottom, ${C.yellow}, transparent)`,
          transform: "rotate(-22deg)",
          transformOrigin: "top center",
        }} />
        {/* 右上耳 */}
        <div className="electric-arc" style={{
          position: "absolute", top: "10%", right: "22%",
          width: 2, height: 110,
          background: `linear-gradient(to bottom, ${C.yellow}, transparent)`,
          transform: "rotate(22deg)",
          transformOrigin: "top center",
        }} />

        {/* 右侧闪电弧 */}
        <div style={{
          position: "absolute", bottom: "22%", right: "6%",
          width: 160, height: 160, opacity: 0.5,
        }}>
          <svg width="160" height="160" viewBox="0 0 200 200" fill="none">
            <path
              className="flicker-arc"
              d="M40,160 L100,100 L80,100 L140,40"
              stroke={C.blue}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 底部渐变遮罩 */}
        <div style={{
          position: "absolute", inset: 0,
          background: `linear-gradient(to top, ${C.heroBg} 0%, ${C.heroBg}80 15%, transparent 50%)`,
          pointerEvents: "none",
        }} />

        {/* Hero 文字 */}
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "0 24px" }}>
          {/* 副标签 */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "5px 14px",
            background: "rgba(173,198,255,0.07)",
            border: "1px solid rgba(173,198,255,0.15)",
            borderRadius: 999,
            marginBottom: 18,
          }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", boxShadow: "0 0 8px #4ade80" }} />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(173,198,255,0.6)" }}>
              AI · 电力安全评估系统
            </span>
          </div>

          <h1 style={{
            fontSize: 64, fontWeight: 900,
            letterSpacing: "-0.05em", lineHeight: 1,
            color: C.textMain,
            marginBottom: 0,
            textShadow: `0 0 60px rgba(214,201,83,0.25), 0 0 120px rgba(173,198,255,0.1)`,
          }}>
            POWER
            <span style={{ color: C.yellow }}>LINK</span>
          </h1>

          {/* 社会价值数字 */}
          <p style={{
            fontSize: 13, fontWeight: 700,
            letterSpacing: "0.04em",
            color: "rgba(248,113,113,0.85)",
            marginTop: 12, marginBottom: 4,
          }}>
            中国每年 <span style={{ fontSize: 18, fontWeight: 900 }}>300+</span> 电力工人在工作中死亡
          </p>
          <p style={{
            fontSize: 10, fontWeight: 700,
            letterSpacing: "0.3em", textTransform: "uppercase",
            color: C.blue, marginBottom: 36, opacity: 0.7,
          }}>
            电力宝可梦 · 用工评估与风险管理系统
          </p>

          {/* 数据 — 编辑风格横排，非3个相同pill */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0 }}>
            {[
              { num: "400万", label: "电力工人" },
              { num: "12,324", label: "真实情景" },
              { num: "老李", label: "AI 师傅" },
            ].map(({ num, label }, i) => (
              <div key={num} style={{ display: "flex", alignItems: "center" }}>
                {i > 0 && <span style={{ width: 1, height: 24, background: "rgba(255,255,255,0.1)", margin: "0 20px" }} />}
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: C.textMain, letterSpacing: "-0.02em" }}>{num}</div>
                  <div style={{ fontSize: 9, color: C.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 1 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 登录面板 ══════════════════════════════════════ */}
      <section style={{ position: "relative" }}>
        <div style={{
          background: "rgba(6,10,22,0.98)",
          borderRadius: "32px 32px 0 0",
          borderTop: `1px solid rgba(255,255,255,0.06)`,
          boxShadow: "0 -24px 60px rgba(4,8,26,0.8)",
          padding: "36px 36px 44px",
          display: "flex",
          flexDirection: "column",
          maxWidth: 500,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
        }}>

          {/* Tab 切换 */}
          <div style={{ display: "flex", gap: 32, marginBottom: 36 }}>
            {([["worker", "工人受邀测评"], ["enterprise", "企业管理端"]] as const).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  position: "relative",
                  background: "none", border: "none",
                  padding: "0 0 10px",
                  cursor: "pointer",
                  fontSize: 18, fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: t === tab ? C.yellow : "rgba(194,198,214,0.28)",
                  transition: "color 0.2s",
                }}
              >
                {label}
                {t === tab && (
                  <div style={{
                    position: "absolute", bottom: 0, left: 0, right: 0,
                    height: 2, background: C.yellow,
                    boxShadow: `0 0 12px ${C.yellow}`,
                    borderRadius: 1,
                  }} />
                )}
              </button>
            ))}
          </div>

          {/* 登录表单 */}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
            {/* 手机号 */}
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)" }}>
                <PhoneIcon />
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="手机号"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: C.inputBg,
                  border: "1px solid rgba(66,71,84,0.35)", borderRadius: 14,
                  padding: "18px 18px 18px 52px",
                  color: C.textMain, fontSize: 16, fontWeight: 500,
                  outline: "none",
                  fontFamily: "inherit",
                  transition: "border-color 0.2s",
                }}
              />
            </div>

            {/* 密码 */}
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)" }}>
                <LockIcon />
              </span>
              <input
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: C.inputBg,
                  border: "1px solid rgba(66,71,84,0.35)", borderRadius: 14,
                  padding: "18px 52px 18px 52px",
                  color: C.textMain, fontSize: 16, fontWeight: 500,
                  outline: "none",
                  fontFamily: "inherit",
                  transition: "border-color 0.2s",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                style={{
                  position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer",
                  display: "flex", padding: 0,
                }}
              >
                <EyeIcon open={showPwd} />
              </button>
            </div>

            {/* 错误提示 */}
            {error && (
              <div style={{
                padding: "10px 16px",
                background: "rgba(248,113,113,0.1)",
                border: "1px solid rgba(248,113,113,0.3)",
                borderRadius: 10,
                color: "#f87171",
                fontSize: 13,
                fontWeight: 600,
              }}>
                {error}
              </div>
            )}

            {/* POWER ON 按钮 */}
            <button
              type="submit"
              disabled={loading}
              style={{
                position: "relative",
                width: "100%", height: 60,
                border: "none", borderRadius: 14,
                marginTop: 4,
                background: loading
                  ? "rgba(214,201,83,0.25)"
                  : `linear-gradient(135deg, ${C.yellow} 0%, #e8d855 40%, ${C.blue} 100%)`,
                color: loading ? "rgba(54,49,0,0.35)" : "#1a1600",
                fontSize: 15, fontWeight: 900,
                letterSpacing: "0.18em", textTransform: "uppercase",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : `0 0 28px rgba(214,201,83,0.4), 0 0 56px rgba(214,201,83,0.18), 0 4px 16px rgba(0,0,0,0.4)`,
                transition: "all 0.2s",
                fontFamily: "inherit",
              }}
            >
              {loading ? "连接中..." : "POWER  ON"}
            </button>
          </form>

          {/* 底部链接 */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginTop: 28,
            fontSize: 11, fontWeight: 700,
            letterSpacing: "0.12em", textTransform: "uppercase",
            color: "rgba(66,71,84,0.7)",
          }}>
            <button onClick={() => {}} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", letterSpacing: "inherit", textTransform: "uppercase" }}>
              忘记密码
            </button>
            <div style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(66,71,84,0.5)" }} />
            <button onClick={() => {}} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", letterSpacing: "inherit", textTransform: "uppercase" }}>
              联系企业获取邀请
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&display=swap');
        input::placeholder { color: rgba(66,71,84,0.5); }
        input:focus { border-color: rgba(173,198,255,0.35) !important; box-shadow: 0 0 0 1px rgba(173,198,255,0.15) !important; }
        .electric-arc {
          filter: drop-shadow(0 0 14px rgba(214,201,83,0.7)) drop-shadow(0 0 40px rgba(173,198,255,0.3));
        }
        .flicker-arc {
          filter: drop-shadow(0 0 8px rgba(173,198,255,0.8));
          animation: flicker 3.5s infinite alternate;
        }
        .wire-glow {
          filter: drop-shadow(0 0 3px rgba(173,198,255,0.4));
        }
        .tower-fade {
          animation: towerAppear 1.5s ease-out forwards;
          opacity: 0;
        }
        @keyframes towerAppear {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes flicker {
          0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; }
          20%, 22%, 24%, 55% { opacity: 0.55; }
        }
      `}</style>
    </div>
  );
}

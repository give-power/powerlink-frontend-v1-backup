"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type Scenario } from "../constants/scenarios";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002";

const JOB_LABELS: Record<string, string> = {
  "10kV_Distribution_Ops": "10kV 配电运维",
  "Substation_Inspection": "变电站巡检",
  "Photovoltaic_Ops": "光伏电站运维",
  "High_Voltage_Work": "高压带电作业",
};

const SILENCE_THRESHOLD = 0.01;
const SILENCE_DURATION_MS = 4000;
const MAX_SCENARIO_ROUNDS = 3;

const BASE_QUESTIONS = [
  "小伙子，你在电力这行干多久了？",
  "主要干哪方面的活？配电、变电，还是线路、光伏这些？",
  "最近一次现场作业，碰到过啥让你印象深的事没？",
];

type ListenState = "idle" | "listening" | "processing";
type Phase = "basics" | "scenario" | "submitting" | "done";

interface Message { role: "assistant" | "user"; content: string; }
interface AssessmentResult {
  assessment_log_id: number;
  ai_risk_tags: string[];
  initial_assessment: string;
  confidence: number;
  requires_expert_review: boolean;
}

// ─── WAV 工具 ────────────────────────────────────────────────
function encodeWAV(pcm: Float32Array, sr: number): Blob {
  const buf = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(buf);
  const ws = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true);
  ws(8, "WAVE"); ws(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ws(36, "data"); v.setUint32(40, pcm.length * 2, true);
  let offset = 44;
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]));
    v.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true); offset += 2;
  }
  return new Blob([buf], { type: "audio/wav" });
}

function resample(input: Float32Array, from: number, to: number): Float32Array {
  if (from === to) return input;
  const ratio = from / to;
  const out = new Float32Array(Math.round(input.length / ratio));
  for (let i = 0; i < out.length; i++) out[i] = input[Math.min(Math.round(i * ratio), input.length - 1)];
  return out;
}

// ─── 场景图片映射（按题目类别匹配真实现场图，使用 Pexels CDN 免版权图片）────
const SCENE_IMG_MAP: Record<string, string> = {
  // 高压作业 / 带电作业 / 倒闸操作
  "高压": "https://images.pexels.com/photos/1124461/pexels-photo-1124461.jpeg?auto=compress&cs=tinysrgb&w=800",
  "带电": "https://images.pexels.com/photos/1108101/pexels-photo-1108101.jpeg?auto=compress&cs=tinysrgb&w=800",
  "倒闸": "https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?auto=compress&cs=tinysrgb&w=800",
  "变电站": "https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 光伏 / 储能
  "光伏": "https://images.pexels.com/photos/9875425/pexels-photo-9875425.jpeg?auto=compress&cs=tinysrgb&w=800",
  "储能": "https://images.pexels.com/photos/9875421/pexels-photo-9875421.jpeg?auto=compress&cs=tinysrgb&w=800",
  "太阳能": "https://images.pexels.com/photos/9875422/pexels-photo-9875422.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 配电 / 配网
  "配电": "https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=800",
  "配网": "https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 接地 / 安全
  "接地": "https://images.pexels.com/photos/2760243/pexels-photo-2760243.jpeg?auto=compress&cs=tinysrgb&w=800",
  "安全": "https://images.pexels.com/photos/2760243/pexels-photo-2760243.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 线路 / 架线 / 电缆
  "线路": "https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg?auto=compress&cs=tinysrgb&w=800",
  "电缆": "https://images.pexels.com/photos/1166643/pexels-photo-1166643.jpeg?auto=compress&cs=tinysrgb&w=800",
  "架线": "https://images.pexels.com/photos/1124461/pexels-photo-1124461.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 变压器
  "变压器": "https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?auto=compress&cs=tinysrgb&w=800",
  // 巡检
  "巡检": "https://images.pexels.com/photos/1108101/pexels-photo-1108101.jpeg?auto=compress&cs=tinysrgb&w=800",
};

// 按岗位类型的兜底图
const JOB_IMG_MAP: Record<string, string> = {
  "Photovoltaic_Ops":    "https://images.pexels.com/photos/9875425/pexels-photo-9875425.jpeg?auto=compress&cs=tinysrgb&w=800",
  "High_Voltage_Work":   "https://images.pexels.com/photos/1124461/pexels-photo-1124461.jpeg?auto=compress&cs=tinysrgb&w=800",
  "Substation_Inspection": "https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?auto=compress&cs=tinysrgb&w=800",
  "10kV_Distribution_Ops": "https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=800",
};

function getSceneImage(category1?: string, jobType?: string): string {
  if (category1) {
    for (const [keyword, url] of Object.entries(SCENE_IMG_MAP)) {
      if (category1.includes(keyword)) return url;
    }
  }
  if (jobType && JOB_IMG_MAP[jobType]) return JOB_IMG_MAP[jobType];
  return "https://images.pexels.com/photos/356036/pexels-photo-356036.jpeg?auto=compress&cs=tinysrgb&w=800";
}

// ─── 视频通话面板（老李）──────────────────────────────────────
function LaolíVideoTile({
  aiSpeaking, listenState,
}: {
  aiSpeaking: boolean;
  listenState: ListenState;
}) {
  const isActive = aiSpeaking || listenState === "listening";
  const borderColor = aiSpeaking
    ? "rgba(59,130,246,0.85)"
    : listenState === "listening"
    ? "rgba(34,197,94,0.85)"
    : "rgba(59,130,246,0.2)";
  const glowColor = aiSpeaking
    ? "rgba(59,130,246,0.35)"
    : listenState === "listening"
    ? "rgba(34,197,94,0.3)"
    : "transparent";

  return (
    <div style={{
      position: "relative",
      width: "100%", height: 340,
      overflow: "hidden",
      background: "#030810",
      borderBottom: `2px solid ${borderColor}`,
      boxShadow: `0 0 40px ${glowColor}, 0 8px 32px rgba(0,0,0,0.5)`,
      transition: "border-color 0.3s, box-shadow 0.4s",
    }}>
      {/* 老李照片 — 全填充 */}
      <img
        src="/laoli.jpg"
        alt="老李"
        style={{
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center top",
          transition: "filter 0.5s",
          filter: listenState === "processing"
            ? "brightness(0.85) sepia(0.15)"
            : aiSpeaking ? "brightness(1.05)" : "brightness(0.9)",
        }}
      />

      {/* 深色底部渐变 */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 110,
        background: "linear-gradient(to top, rgba(3,8,16,0.92) 0%, transparent 100%)",
      }} />

      {/* 顶部渐变 */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 60,
        background: "linear-gradient(to bottom, rgba(3,8,16,0.6) 0%, transparent 100%)",
      }} />

      {/* 说话时：蓝色光晕叠层 */}
      {aiSpeaking && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(59,130,246,0.12) 0%, transparent 70%)",
          }}
        />
      )}

      {/* 聆听时：绿色光晕叠层 */}
      {listenState === "listening" && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(34,197,94,0.1) 0%, transparent 70%)",
          }}
        />
      )}

      {/* 识别中：扫描线 + 分析提示（不变黑白，保持老李有温度） */}
      {listenState === "processing" && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {/* 扫描光线 */}
          <div style={{
            position: "absolute", left: 0, right: 0, height: 2,
            background: "linear-gradient(90deg, transparent 0%, rgba(59,130,246,0.8) 50%, transparent 100%)",
            animation: "scan-line 1.4s ease-in-out infinite",
          }} />
          {/* 角落扫描框 */}
          <div style={{ position: "absolute", top: 16, left: 16, width: 24, height: 24,
            borderTop: "2px solid rgba(59,130,246,0.8)", borderLeft: "2px solid rgba(59,130,246,0.8)" }} />
          <div style={{ position: "absolute", top: 16, right: 16, width: 24, height: 24,
            borderTop: "2px solid rgba(59,130,246,0.8)", borderRight: "2px solid rgba(59,130,246,0.8)" }} />
          {/* 分析中文字 */}
          <div style={{
            position: "absolute", bottom: 56, left: "50%", transform: "translateX(-50%)",
            display: "flex", alignItems: "center", gap: 8,
            padding: "6px 14px",
            background: "rgba(3,8,16,0.7)",
            border: "1px solid rgba(59,130,246,0.3)", borderRadius: 999,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", animation: "pulse-dot 1s ease-in-out infinite" }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(147,197,253,0.9)", letterSpacing: "0.08em" }}>
              老李正在分析...
            </span>
          </div>
        </div>
      )}

      {/* 说话时：声波条 */}
      {aiSpeaking && (
        <div style={{
          position: "absolute", bottom: 52, left: "50%", transform: "translateX(-50%)",
          display: "flex", alignItems: "flex-end", gap: 3, height: 24,
        }}>
          {[0,1,2,3,4,5,6].map(i => (
            <div key={i} style={{
              width: 3, borderRadius: 2, background: "rgba(147,197,253,0.7)",
              animation: `wave-bar 0.8s ease-in-out infinite`,
              animationDelay: `${i * 0.1}s`,
              height: `${8 + Math.sin(i * 1.2) * 8 + 4}px`,
            }} />
          ))}
        </div>
      )}

      {/* 底部 HUD */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        padding: "10px 18px 14px",
        display: "flex", alignItems: "flex-end", justifyContent: "space-between",
      }}>
        {/* 名称卡 */}
        <div>
          <div style={{ fontSize: 17, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.1 }}>老李师傅</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 2 }}>AI 现场评估专家 · 20年工龄</div>
        </div>
        {/* 状态指示 */}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "5px 12px", borderRadius: 999,
          background: "rgba(0,0,0,0.55)",
          border: `1px solid ${borderColor}`,
        }}>
          <div style={{
            width: 7, height: 7, borderRadius: "50%",
            background: aiSpeaking ? "#3b82f6" : listenState === "listening" ? "#22c55e" : listenState === "processing" ? "#f97316" : "#334155",
            animation: isActive ? "blink-dot 1s ease-in-out infinite" : "none",
          }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>
            {aiSpeaking ? "说话中" : listenState === "listening" ? "聆听中" : listenState === "processing" ? "识别中" : "待机"}
          </span>
        </div>
      </div>

      {/* 右上角：通话图标 */}
      <div style={{
        position: "absolute", top: 12, right: 16,
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <div style={{
          padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700,
          background: "rgba(0,0,0,0.5)",
          color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)",
          letterSpacing: "0.06em",
        }}>
          ● 通话中
        </div>
      </div>

      {/* 活跃时：边框脉冲动画 */}
      {isActive && (
        <div style={{
          position: "absolute", inset: 0,
          boxShadow: `inset 0 0 0 2px ${borderColor}`,
          animation: "border-pulse 1.8s ease-in-out infinite",
          pointerEvents: "none",
        }} />
      )}
    </div>
  );
}

// ─── 情景图片卡 ───────────────────────────────────────────────
function SceneImageCard({ scenario, sceneImg }: { scenario: Scenario; sceneImg: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{
        position: "relative", margin: "16px 16px 0",
        borderRadius: 18, overflow: "hidden", height: 180,
        boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)",
      }}
    >
      {/* 场景图片 */}
      <img
        src={sceneImg} alt={scenario.title}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%" }}
      />

      {/* 渐变遮罩 */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to top, rgba(3,8,16,0.92) 0%, rgba(3,8,16,0.3) 50%, transparent 100%)",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(to right, rgba(3,8,16,0.5) 0%, transparent 60%)",
      }} />

      {/* 顶部标签栏 */}
      <div style={{ position: "absolute", top: 14, left: 16, right: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 999,
          background: "rgba(239,68,68,0.2)", color: "#fca5a5",
          border: "1px solid rgba(239,68,68,0.3)",
          letterSpacing: "0.05em",
        }}>
          ⚡ 现场情景
        </span>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>
          {"★".repeat(scenario.difficulty)}{"☆".repeat(3 - scenario.difficulty)}
        </span>
        {scenario.reference_rule && (
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginLeft: "auto" }}>
            {scenario.reference_rule.slice(0, 12)}
          </span>
        )}
      </div>

      {/* 底部情景信息 */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px 16px 14px" }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: "#f1f5f9", marginBottom: 8, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
          {scenario.title}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {scenario.risk_tags.map((tag, i) => (
            <span key={i} style={{
              fontSize: 12, padding: "2px 9px", borderRadius: 999,
              background: "rgba(239,68,68,0.12)", color: "#fca5a5",
              border: "1px solid rgba(239,68,68,0.2)",
            }}>{tag}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── 主页面 ───────────────────────────────────────────────────
function WorkerPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jobType = searchParams.get("job") || "10kV_Distribution_Ops";
  const talentId = Number(searchParams.get("talent_id") || "1");
  const jobLabel = JOB_LABELS[jobType] || jobType;

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const scenarioRef = useRef<Scenario | null>(null);

  useEffect(() => {
    fetch(`${API}/questions/random-scenario?job_type=${jobType}&count=1`)
      .then((r) => r.json())
      .then((data) => {
        const raw = data.scenarios?.[0];
        if (raw) {
          const sc: Scenario = {
            code: raw.code, title: raw.title, description: raw.description,
            risk_tags: raw.risk_tags || [], difficulty: (raw.difficulty as 1 | 2 | 3) || 1,
            reference_rule: raw.reference_rule || "", category1: raw.category1 || "",
          };
          setScenario(sc); scenarioRef.current = sc;
        }
      })
      .catch(() => {
        import("../constants/scenarios").then(({ pickScenario }) => {
          const sc = pickScenario(jobType);
          setScenario(sc); scenarioRef.current = sc;
        });
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobType]);

  const [phase, setPhase] = useState<Phase>("basics");
  const [currentQuestion, setCurrentQuestion] = useState(BASE_QUESTIONS[0]);
  const [lastAnswer, setLastAnswer] = useState("");
  const [inputText, setInputText] = useState("");
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [listenState, setListenState] = useState<ListenState>("idle");
  const [voiceError, setVoiceError] = useState("");
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const [basicIndex, setBasicIndex] = useState(0);
  const basicIndexRef = useRef(0);
  const basicAnswersRef = useRef<string[]>([]);

  const [scenarioRound, setScenarioRound] = useState(0);
  const scenarioRoundRef = useRef(0);
  const messagesRef = useRef<Message[]>([]);

  const phaseRef = useRef<Phase>("basics");
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);
  const isRecordingRef = useRef(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const stopRecording = useCallback(() => {
    isRecordingRef.current = false;
    if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null; }
    cancelAnimationFrame(rafRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    audioCtxRef.current?.close(); audioCtxRef.current = null;
    if (recognitionRef.current) { try { recognitionRef.current.abort(); } catch {} recognitionRef.current = null; }
    setListenState("idle");
  }, []);

  const transcribeWav = useCallback(async (wavBlob: Blob): Promise<string> => {
    const form = new FormData();
    form.append("audio", wavBlob, "recording.wav");
    try {
      const res = await fetch(`${API}/bounty/asr`, { method: "POST", body: form });
      if (!res.ok) throw new Error("ASR unavailable");
      return ((await res.json()).text as string) || "";
    } catch {
      setVoiceError("语音识别暂不可用，请文字输入");
      return "";
    }
  }, []);

  const speak = useCallback((text: string, onDone?: () => void) => {
    if (!window.speechSynthesis) { onDone?.(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN"; u.rate = 1.05;
    setAiSpeaking(true);
    u.onend = () => { setAiSpeaking(false); onDone?.(); };
    u.onerror = () => { setAiSpeaking(false); onDone?.(); };
    window.speechSynthesis.speak(u);
  }, []);

  const startListening = useCallback((onReply: (text: string) => void) => {
    if (isRecordingRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError("浏览器不支持语音识别，请文字输入");
      return;
    }
    isRecordingRef.current = true;
    setVoiceError(""); setListenState("listening");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new SR() as any;
    recognition.lang = "zh-CN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const text: string = event.results[0]?.[0]?.transcript || "";
      isRecordingRef.current = false;
      recognitionRef.current = null;
      setListenState("idle");
      if (text.trim()) onReply(text);
      else setVoiceError("未识别到内容，请重试或文字输入");
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      isRecordingRef.current = false;
      recognitionRef.current = null;
      setListenState("idle");
      if (event.error === "not-allowed") setVoiceError("无法获取麦克风权限");
      else setVoiceError("语音识别失败，请文字输入");
    };
    recognition.onend = () => {
      if (isRecordingRef.current) { isRecordingRef.current = false; setListenState("idle"); }
      recognitionRef.current = null;
    };
    recognition.start();
  }, []);

  const submitAssessment = useCallback(async (conv: Message[]) => {
    setPhase("submitting");
    stopRecording();
    const sc = scenarioRef.current;
    const obs = conv.filter((m) => m.role === "user").map((m) => m.content).join("；");
    const doneQ = "行，差不多了，我来给你总结一下...";
    setCurrentQuestion(doneQ); speak(doneQ);
    try {
      const res = await fetch(`${API}/bounty/upload`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          talent_id: talentId,
          text_observation: `【基础信息：${basicAnswersRef.current.slice(0, 3).join("；")}】【情景：${sc?.title ?? "未知"}】${obs}`,
          scenario_hint: sc?.code ?? "",
        }),
      });
      const data: AssessmentResult = await res.json();
      setResult(data); setPhase("done");
      const doneMsg = data.requires_expert_review
        ? "还行，有几个点我也拿不准，让老专家再瞅瞅。你去看看我的点评。"
        : "不错，基本思路对头。下面是我给你的点评，去看看。";
      setCurrentQuestion(doneMsg); speak(doneMsg);
    } catch {
      setCurrentQuestion("提交失败，请检查网络后重试。"); setPhase("scenario");
    }
  }, [talentId, speak, stopRecording]);

  const handleScenarioReply = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    stopRecording(); setInputText(""); setLastAnswer(trimmed);
    const newMessages: Message[] = [...messagesRef.current, { role: "user", content: trimmed }];
    messagesRef.current = newMessages;
    const newRound = scenarioRoundRef.current + 1;
    scenarioRoundRef.current = newRound; setScenarioRound(newRound);
    if (newRound >= MAX_SCENARIO_ROUNDS) { await submitAssessment(newMessages); return; }
    setListenState("processing");
    try {
      const sc = scenarioRef.current;
      const res = await fetch(`${API}/bounty/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_type: jobType, conversation: newMessages, scenario_title: sc?.title ?? "", scenario_description: sc?.description ?? "" }),
      });
      const data = await res.json();
      if (data.done) { await submitAssessment(newMessages); }
      else {
        const q = data.next_question as string;
        messagesRef.current = [...newMessages, { role: "assistant", content: q }];
        setCurrentQuestion(q); speak(q, () => startListening(handleScenarioReply));
      }
    } catch {
      const fallback = "你刚才提到的处置方式，有没有参照哪条安全规程？";
      messagesRef.current = [...newMessages, { role: "assistant", content: fallback }];
      setCurrentQuestion(fallback); speak(fallback, () => startListening(handleScenarioReply));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobType, speak, stopRecording, startListening, submitAssessment]);

  const enterScenario = useCallback(() => {
    const sc = scenarioRef.current;
    const firstQ = sc
      ? `好，我给你说个现场情况，你跟我讲讲你会怎么处理。${sc.description}`
      : "行，现在我问你个实际问题。你在作业现场发现设备异常，你第一步会做什么？";
    messagesRef.current = [{ role: "assistant", content: firstQ }];
    setCurrentQuestion(firstQ); setPhase("scenario");
    speak(firstQ, () => startListening(handleScenarioReply));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speak, startListening, handleScenarioReply]);

  const handleBasicReply = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    stopRecording(); setInputText(""); setLastAnswer(trimmed);
    basicAnswersRef.current = [...basicAnswersRef.current, trimmed];
    const nextIdx = basicIndexRef.current + 1;
    basicIndexRef.current = nextIdx;
    if (nextIdx < BASE_QUESTIONS.length) {
      setBasicIndex(nextIdx);
      const q = BASE_QUESTIONS[nextIdx];
      setCurrentQuestion(q); speak(q, () => startListening(handleBasicReply));
    } else { enterScenario(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speak, stopRecording, startListening, enterScenario]);

  useEffect(() => {
    const q = BASE_QUESTIONS[0];
    setCurrentQuestion(q);
    const timer = setTimeout(() => { speak(q, () => startListening(handleBasicReply)); }, 800);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentReplyHandler = phase === "basics" ? handleBasicReply : handleScenarioReply;
  const onMicClick = () => {
    if (listenState === "listening") { if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop(); }
    else if (listenState === "idle") startListening(currentReplyHandler);
  };

  const sceneImg = getSceneImage(scenario?.category1, jobType);

  return (
    <div
      className="grid-bg min-h-[100dvh] flex flex-col"
      style={{ maxWidth: 480, margin: "0 auto", position: "relative", overflow: "hidden" }}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div style={{
        height: 52, padding: "0 16px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(59,130,246,0.07)",
        background: "rgba(7,13,26,0.96)", backdropFilter: "blur(14px)",
        position: "sticky", top: 0, zIndex: 20, flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => { stopRecording(); router.push(`/profile?job=${encodeURIComponent(jobType)}&talent_id=${talentId}`); }}
            style={{ color: "#475569", background: "none", border: "none", cursor: "pointer", fontSize: 20, padding: "4px 8px 4px 0" }}>
            ‹
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0" }}>{jobLabel}</div>
            <div style={{ fontSize: 12, color: "#334155" }}>
              {phase === "basics" ? `基础问题 ${basicIndex + 1}/${BASE_QUESTIONS.length}`
                : phase === "scenario" ? `情景追问 ${Math.min(scenarioRound + 1, MAX_SCENARIO_ROUNDS)}/${MAX_SCENARIO_ROUNDS}`
                : phase === "submitting" ? "AI 评估中..."
                : "评估完成"}
            </div>
          </div>
        </div>
        {/* 进度条 */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {phase === "basics" && BASE_QUESTIONS.map((_, i) => (
            <div key={i} style={{
              height: 4, borderRadius: 2, transition: "all 0.3s",
              width: i === basicIndex ? 18 : 6,
              background: i < basicIndex ? "#22c55e" : i === basicIndex ? "#3b82f6" : "rgba(255,255,255,0.08)",
            }} />
          ))}
          {phase === "scenario" && Array.from({ length: MAX_SCENARIO_ROUNDS }).map((_, i) => (
            <div key={i} style={{
              height: 4, borderRadius: 2, transition: "all 0.3s",
              width: i === scenarioRound ? 18 : 6,
              background: i < scenarioRound ? "#22c55e" : i === scenarioRound ? "#f97316" : "rgba(255,255,255,0.08)",
            }} />
          ))}
        </div>
      </div>

      {/* ── 老李视频通话面板 ─────────────────────────────── */}
      <div style={{ flexShrink: 0 }}>
        <LaolíVideoTile aiSpeaking={aiSpeaking} listenState={listenState} />
      </div>

      {/* ── 情景图片卡（情景/提交/完成阶段）────────────────── */}
      <AnimatePresence>
        {(phase === "scenario" || phase === "submitting" || phase === "done") && scenario && (
          <SceneImageCard key="scene" scenario={scenario} sceneImg={sceneImg} />
        )}
      </AnimatePresence>

      {/* ── 主内容区 ─────────────────────────────────────── */}
      <div style={{ flex: 1, padding: "20px 20px 120px", display: "flex", flexDirection: "column", gap: 0 }}>

        {/* 当前问题（大字全宽） */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            style={{ marginBottom: 18 }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
              color: aiSpeaking ? "#3b82f6" : listenState === "listening" ? "#22c55e" : "#334155",
              marginBottom: 8, transition: "color 0.3s",
            }}>
              {aiSpeaking ? "老李说话中..." : listenState === "listening" ? "老李听着呢..." : listenState === "processing" ? "老李想了想..." : "老李师傅"}
            </div>
            <p style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", lineHeight: 1.6, letterSpacing: "-0.02em", margin: 0 }}>
              {currentQuestion}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* 用户上一条回答 */}
        <AnimatePresence>
          {lastAnswer && (
            <motion.div
              initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                padding: "12px 14px", borderRadius: 12, marginBottom: 16,
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                borderLeft: "2px solid rgba(59,130,246,0.25)",
              }}
            >
              <div style={{ fontSize: 12, color: "#334155", marginBottom: 4, letterSpacing: "0.04em" }}>你说：</div>
              <div style={{ fontSize: 16, color: "#64748b", lineHeight: 1.5 }}>{lastAnswer}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 错误提示 */}
        {voiceError && (
          <div style={{ fontSize: 14, color: "#f87171", textAlign: "center", marginTop: 8 }}>{voiceError}</div>
        )}

        {/* 评估结果卡 */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
              style={{
                borderRadius: 20, padding: "20px",
                background: "rgba(13,24,41,0.92)", border: "1px solid rgba(59,130,246,0.25)",
                boxShadow: "0 4px 32px rgba(59,130,246,0.1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: "1.5px solid rgba(59,130,246,0.4)" }}>
                  <img src="/laoli.jpg" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} alt="老李" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#3b82f6" }}>老李的点评 · #{result.assessment_log_id}</div>
                  <div style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>AI 综合评估完成</div>
                </div>
                <div style={{ position: "relative", width: 52, height: 52, flexShrink: 0 }}>
                  <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="26" cy="26" r="22" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                    <circle cx="26" cy="26" r="22" fill="none"
                      stroke={result.confidence >= 0.72 ? "#22c55e" : result.confidence >= 0.5 ? "#f97316" : "#ef4444"}
                      strokeWidth="4" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 22}`}
                      strokeDashoffset={`${2 * Math.PI * 22 * (1 - result.confidence)}`}
                      style={{ transition: "stroke-dashoffset 1s ease" }}
                    />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontFamily: "monospace", fontWeight: 900, fontSize: 13, color: result.confidence >= 0.72 ? "#22c55e" : result.confidence >= 0.5 ? "#f97316" : "#ef4444", lineHeight: 1 }}>
                      {Math.round(result.confidence * 100)}
                    </span>
                    <span style={{ fontSize: 8, color: "#475569", lineHeight: 1, marginTop: 1 }}>分</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                {result.ai_risk_tags.map((tag, i) => (
                  <span key={i} style={{ fontSize: 13, padding: "3px 10px", borderRadius: 999, background: "rgba(59,130,246,0.1)", color: "#93c5fd", border: "1px solid rgba(59,130,246,0.2)" }}>{tag}</span>
                ))}
              </div>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: "#94a3b8" }}>
                {result.initial_assessment.replace("【风险摘要】", "").replace("【综合评估】", "\n").trim()}
              </p>
              {result.requires_expert_review && (
                <div style={{ marginTop: 10, fontSize: 14, padding: "8px 12px", borderRadius: 8, background: "rgba(249,115,22,0.1)", color: "#f97316", border: "1px solid rgba(249,115,22,0.2)" }}>
                  老专家也得看看这个
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── 底部输入区 ───────────────────────────────────── */}
      {(phase === "basics" || phase === "scenario") && (
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "100%", maxWidth: 480,
          padding: "12px 16px 24px",
          background: "rgba(4,8,26,0.97)", backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(59,130,246,0.08)", zIndex: 30,
        }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && inputText.trim() && listenState === "idle") currentReplyHandler(inputText); }}
              placeholder={listenState === "listening" ? "说吧，我听着呢..." : "也可以打字回答..."}
              disabled={listenState !== "idle" || aiSpeaking}
              style={{
                flex: 1, borderRadius: 14, padding: "12px 16px",
                background: "rgba(13,24,41,0.85)", border: "1px solid rgba(59,130,246,0.15)",
                color: "#e2e8f0", fontSize: 15, outline: "none",
                opacity: (listenState !== "idle" || aiSpeaking) ? 0.45 : 1,
              }}
            />
            {inputText.trim() && listenState === "idle" && !aiSpeaking && (
              <button onClick={() => currentReplyHandler(inputText)}
                style={{ padding: "12px 18px", borderRadius: 12, background: "rgba(59,130,246,0.18)", border: "1px solid rgba(59,130,246,0.35)", color: "#93c5fd", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
                发送
              </button>
            )}
            {/* 麦克风按钮 */}
            <button
              onClick={onMicClick}
              disabled={listenState === "processing" || aiSpeaking}
              style={{
                width: 50, height: 50, borderRadius: "50%", flexShrink: 0,
                border: `2px solid ${listenState === "listening" ? "rgba(239,68,68,0.7)" : "rgba(59,130,246,0.35)"}`,
                background: listenState === "listening" ? "rgba(239,68,68,0.15)" : "rgba(59,130,246,0.1)",
                cursor: (listenState === "processing" || aiSpeaking) ? "not-allowed" : "pointer",
                opacity: (listenState === "processing" || aiSpeaking) ? 0.35 : 1,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.2s",
                position: "relative",
              }}
            >
              {listenState === "listening" && (
                <div style={{ position: "absolute", inset: -6, borderRadius: "50%", border: "1.5px solid rgba(239,68,68,0.3)", animation: "pulse-ring 1.2s ease-out infinite" }} />
              )}
              {listenState === "listening" ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="5" y="2" width="8" height="8" rx="2" fill="#ef4444" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="6" y="1" width="6" height="10" rx="3" fill="#93c5fd" />
                  <path d="M3 9a6 6 0 0012 0" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="9" y1="15" x2="9" y2="17" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ── 完成按钮 ─────────────────────────────────────── */}
      {phase === "done" && (
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "100%", maxWidth: 480, padding: "12px 16px 28px",
          background: "rgba(4,8,26,0.97)", backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(59,130,246,0.08)", zIndex: 30,
        }}>
          <button
            onClick={() => router.push(`/profile?job=${encodeURIComponent(jobType)}&talent_id=${talentId}`)}
            style={{
              width: "100%", padding: "16px",
              borderRadius: 16, border: "1px solid rgba(59,130,246,0.4)",
              background: "linear-gradient(135deg, rgba(59,130,246,0.22), rgba(99,102,241,0.18))",
              color: "#e2e8f0", fontSize: 16, fontWeight: 700, cursor: "pointer", letterSpacing: "-0.01em",
            }}
          >
            看老李给的完整点评
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes scan-line {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.7); }
        }
        @keyframes blink-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes wave-bar {
          0%, 100% { transform: scaleY(0.4); }
          50% { transform: scaleY(1.4); }
        }
        @keyframes border-pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        input::placeholder { color: rgba(71,85,105,0.6); }
        input:focus { box-shadow: 0 0 0 1px rgba(59,130,246,0.3); }
      `}</style>
    </div>
  );
}

export default function WorkerPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[100dvh] grid-bg flex items-center justify-center" style={{ color: "#475569" }}>
        加载中...
      </div>
    }>
      <WorkerPageInner />
    </Suspense>
  );
}

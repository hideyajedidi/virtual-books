"use client";

import { useState, useRef, useCallback, useEffect } from "react";

// ─── API base ────────────────────────────────────────────────────────────────
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// ─── Types ───────────────────────────────────────────────────────────────────
interface ReadAloudResult {
  score: number;
  feedback: string;
  incorrectWords: string[];
  spokenText?: string;
}

type RecordingState = "idle" | "recording" | "processing" | "done" | "error";

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  /** The Arabic sentence the child should read aloud */
  referenceText: string;
  /** Optional: fires when a result is received (for parent page tracking) */
  onResult?: (result: ReadAloudResult) => void;
}

// ─── Inline styles (RTL, child-friendly, matches project palette) ─────────────
const S = {
  card: {
    background: "#fff",
    borderRadius: 24,
    padding: "28px 24px",
    boxShadow: "0 8px 32px rgba(124,58,237,0.10)",
    border: "2.5px solid #7C3AED",
    fontFamily: "Nunito, Amiri, sans-serif",
    direction: "rtl" as const,
    textAlign: "right" as const,
    maxWidth: 600,
    margin: "0 auto",
  },
  cardLTR: {
    background: "#fff",
    borderRadius: 24,
    padding: "28px 24px",
    boxShadow: "0 8px 32px rgba(124,58,237,0.10)",
    border: "2.5px solid #7C3AED",
    fontFamily: "Nunito, sans-serif",
    direction: "ltr" as const,
    textAlign: "left" as const,
    maxWidth: 600,
    margin: "0 auto",
  },
  heading: {
    fontSize: "1.15rem",
    fontWeight: 800,
    color: "#7C3AED",
    marginBottom: 8,
  },
  sentenceBox: {
    background: "linear-gradient(135deg,#EDE9FE,#F0FDF4)",
    borderRadius: 16,
    padding: "20px 22px",
    fontSize: "1.45rem",
    fontWeight: 700,
    fontFamily: "Amiri, serif",
    lineHeight: 2,
    marginBottom: 20,
    border: "2px dashed #A78BFA",
    letterSpacing: "0.03em",
  },
  btnRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap" as const,
    justifyContent: "center",
    marginBottom: 20,
  },
  btn: (disabled: boolean, color = "#7C3AED"): React.CSSProperties => ({
    minHeight: 52,
    padding: "12px 28px",
    borderRadius: 16,
    border: "none",
    background: disabled
      ? "#E9D5FF"
      : `linear-gradient(135deg,${color},${color}CC)`,
    color: disabled ? "#9CA3AF" : "#fff",
    fontFamily: "Nunito, sans-serif",
    fontWeight: 800,
    fontSize: "1rem",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
    gap: 8,
    boxShadow: disabled ? "none" : "0 4px 12px rgba(124,58,237,0.25)",
  }),
  timer: {
    background: "#FEF3C7",
    borderRadius: 12,
    padding: "10px 18px",
    fontWeight: 800,
    color: "#92400E",
    fontSize: "1rem",
    textAlign: "center" as const,
    marginBottom: 16,
    animation: "pulse 1s infinite",
  },
  scoreBar: (score: number): React.CSSProperties => ({
    height: 18,
    borderRadius: 99,
    background: `linear-gradient(90deg, ${
      score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444"
    } ${score}%, #E5E7EB ${score}%)`,
    transition: "all 0.6s ease",
    marginBottom: 6,
  }),
  resultBox: (score: number): React.CSSProperties => ({
    borderRadius: 18,
    padding: "22px 20px",
    background:
      score >= 75 ? "#D1FAE5" : score >= 50 ? "#FEF3C7" : "#FEE2E2",
    border: `2px solid ${
      score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444"
    }`,
    marginTop: 16,
    animation: "popIn 0.4s ease",
  }),
  feedback: {
    fontSize: "1.3rem",
    fontWeight: 800,
    textAlign: "center" as const,
    marginBottom: 12,
  },
  badgeRow: {
    display: "flex",
    flexWrap: "wrap" as const,
    gap: 8,
    justifyContent: "center",
    marginTop: 10,
  },
  badge: {
    background: "#FEE2E2",
    border: "1.5px solid #EF4444",
    color: "#DC2626",
    borderRadius: 10,
    padding: "4px 12px",
    fontFamily: "Amiri, serif",
    fontSize: "1rem",
    fontWeight: 700,
  },
  wave: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    margin: "16px 0",
    height: 40,
  },
};

// ─── Animated recording wave bars ─────────────────────────────────────────────
function WaveBars() {
  return (
    <div style={S.wave}>
      {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
        <div
          key={i}
          style={{
            width: 5,
            height: h * 6,
            borderRadius: 4,
            background: "linear-gradient(#FB7185, #7C3AED)",
            animation: `wavePulse 0.6s ${i * 0.07}s ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Score ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444";
  const r = 38;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <svg width={96} height={96} style={{ display: "block", margin: "0 auto 12px" }}>
      <circle cx={48} cy={48} r={r} fill="none" stroke="#E5E7EB" strokeWidth={10} />
      <circle
        cx={48} cy={48} r={r}
        fill="none"
        stroke={color}
        strokeWidth={10}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={circ / 4}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <text
        x={48} y={53}
        textAnchor="middle"
        fontFamily="Nunito,sans-serif"
        fontWeight={800}
        fontSize={18}
        fill={color}
      >
        {score}%
      </text>
    </svg>
  );
}

// ─── TTS replay helper ─────────────────────────────────────────────────────────
async function playTTS(text: string, lang = "ar") {
  const res = await fetch(`${API}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, lang }),
  });
  if (!res.ok) return;
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  audio.play();
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function ReadAloudWidget({ referenceText, onResult }: Props) {
  // 1. Split referenceText into phrases (sentences)
  // Splits by . , ! ? ، ... \n
  const phrases = referenceText
    .split(/([.!؟،?]+|\n+)/)
    .reduce((acc: string[], val, i, arr) => {
      if (i % 2 === 0) {
        const nextPunc = arr[i + 1] || "";
        const combined = (val + nextPunc).trim();
        if (combined) acc.push(combined);
      }
      return acc;
    }, []);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [state, setState] = useState<RecordingState>("idle");
  const [phraseResults, setPhraseResults] = useState<Record<number, ReadAloudResult>>({});
  const [elapsed, setElapsed] = useState(0);
  const [ttsPlaying, setTtsPlaying] = useState(false);

  const currentPhrase = phrases[currentIdx] || "";
  const isFrench = /[a-zA-Z]/.test(referenceText);
  const currentCardStyle = isFrench ? S.cardLTR : S.card;

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Start timer during recording ──────────────────────────────────────────
  useEffect(() => {
    if (state === "recording") {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state]);

  // ── Listen to correct pronunciation ───────────────────────────────────────
  const handleListen = useCallback(async () => {
    setTtsPlaying(true);
    try {
      await playTTS(currentPhrase, isFrench ? "fr" : "ar");
    } finally {
      setTtsPlaying(false);
    }
  }, [currentPhrase, isFrench]);

  // ── Start recording ───────────────────────────────────────────────────────
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => stream.getTracks().forEach((t) => t.stop());
      mr.start(250);
      mediaRecorderRef.current = mr;
      setState("recording");
    } catch {
      setState("error");
    }
  }, []);

  // ── Stop recording and submit ─────────────────────────────────────────────
  const stopAndSubmit = useCallback(() => {
    const mr = mediaRecorderRef.current;
    if (!mr || mr.state === "inactive") return;

    mr.onstop = async () => {
      mr.stream?.getTracks().forEach((t) => t.stop());
      setState("processing");

      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      form.append("referenceText", currentPhrase);

      try {
        const res = await fetch(`${API}/read-aloud/submit`, {
          method: "POST",
          body: form,
        });
        if (!res.ok) throw new Error("Server error");
        const data: ReadAloudResult = await res.json();
        
        setPhraseResults(prev => {
          const next = { ...prev, [currentIdx]: data };
          // If all phrases done, report overall average
          const completed = Object.values(next);
          if (completed.length === phrases.length) {
            const avgScore = Math.round(completed.reduce((s, r) => s + r.score, 0) / phrases.length);
            onResult?.({
              score: avgScore,
              feedback: data.feedback,
              incorrectWords: completed.flatMap(c => c.incorrectWords)
            });
          }
          return next;
        });
        
        setState("done");
      } catch {
        setState("error");
      }
    };

    mr.stop();
  }, [currentPhrase, currentIdx, phrases.length, onResult]);

  // ── Reset ─────────────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    setPhraseResults(prev => {
      const next = { ...prev };
      delete next[currentIdx];
      return next;
    });
    setState("idle");
    setElapsed(0);
  }, [currentIdx]);

  const goNext = () => {
    if (currentIdx < phrases.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setState("idle");
    }
  };

  const goPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
      setState("idle");
    }
  };

  const result = phraseResults[currentIdx];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Keyframes injected once */}
      <style>{`
        @keyframes popIn {
          from { opacity:0; transform:scale(0.85); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes pulse {
          0%,100% { opacity:1; } 50% { opacity:0.6; }
        }
        @keyframes wavePulse {
          from { transform:scaleY(0.5); opacity:0.5; }
          to   { transform:scaleY(1.4); opacity:1; }
        }
        @keyframes spin {
          to { transform:rotate(360deg); }
        }
      `}</style>

      <div style={currentCardStyle}>
        {/* Title + Progress */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={S.heading}>{isFrench ? "🎤 Lis à haute voix" : "🎤 اقرأ بصوت عالٍ"}</div>
          {phrases.length > 1 && (
            <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#6B7280", background: "#F3F4F6", padding: "4px 12px", borderRadius: 999 }}>
              {isFrench ? "Phrase" : "الجملة"} {currentIdx + 1} / {phrases.length}
            </div>
          )}
        </div>

        {/* Sentence box with optional word highlighting */}
        <div style={S.sentenceBox}>
          {state === "done" && result && result.incorrectWords.length > 0
            ? currentPhrase.split(/\s+/).map((word, i) => {
                const clean = word.replace(/[\u064B-\u065F\u0670\u0640]/g, "").toLowerCase();
                const wrong = result.incorrectWords.some((w) =>
                  w.replace(/[\u064B-\u065F\u0670\u0640]/g, "").toLowerCase() === clean
                );
                return (
                  <span key={i} style={{
                      background: wrong ? "#FEE2E2" : "transparent",
                      color: wrong ? "#DC2626" : "inherit",
                      borderRadius: 6,
                      padding: "0 3px",
                      margin: "0 2px",
                      fontWeight: wrong ? 800 : 700,
                      textDecoration: wrong ? "underline wavy #EF4444" : "none",
                      transition: "all 0.3s",
                    }}>
                    {word}{" "}
                  </span>
                );
              })
            : currentPhrase}
        </div>

        {/* Timer during recording */}
        {state === "recording" && (
          <>
            <div style={S.timer}>{isFrench ? "🔴 Enregistrement..." : "🔴 جارٍ التسجيل..."} {elapsed}s</div>
            <WaveBars />
          </>
        )}

        {/* Processing spinner */}
        {state === "processing" && (
          <div style={{ textAlign: "center", color: "#7C3AED", fontWeight: 800, marginBottom: 16, fontSize: "1.05rem" }}>
            <div style={{ width: 36, height: 36, border: "4px solid #EDE9FE", borderTop: "4px solid #7C3AED", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 10px" }} />
            {isFrench ? "⏳ Analyse..." : "⏳ جارٍ التحليل..."}
          </div>
        )}

        {/* Result */}
        {state === "done" && result && (
          <div style={S.resultBox(result.score)}>
            <ScoreRing score={result.score} />
            <div style={{ marginBottom: 14 }}>
              <div style={S.scoreBar(result.score)} />
              <div style={{ textAlign: "center", fontSize: "0.85rem", fontWeight: 700, color: "#6B7280" }}>
                {isFrench ? "Ton score :" : "درجتك :"} {result.score} / 100
              </div>
            </div>
            <div style={S.feedback}>{result.feedback}</div>
            {result.incorrectWords.length > 0 && (
              <div>
                <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "#6B7280", marginBottom: 6, textAlign: "center" }}>
                  {isFrench ? "Mots à pratiquer :" : "الكلمات التي تحتاج تدريباً:"}
                </div>
                <div style={S.badgeRow}>
                  {result.incorrectWords.map((w, i) => (
                    <span key={i} style={S.badge}>{w}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Debug: What the AI heard */}
            {result.spokenText !== undefined && (
              <div style={{ marginTop: 12, padding: "8px 12px", background: "rgba(0,0,0,0.03)", borderRadius: 12, fontSize: "0.85rem", color: "#6B7280", fontStyle: "italic", textAlign: "center" }}>
                {isFrench ? "L'IA a entendu :" : "ما سمعه الذكاء الاصطناعي:"} "{result.spokenText || "..."}"
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {state === "error" && (
          <div style={{ background: "#FEE2E2", borderRadius: 14, padding: "14px 18px", color: "#DC2626", fontWeight: 700, textAlign: "center", marginBottom: 16 }}>
            {isFrench ? "❌ Erreur. Vérifie le micro." : "❌ حدث خطأ. تأكد من الميكروفون."}
          </div>
        )}

        {/* Navigation for phrases */}
        {phrases.length > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
            <button onClick={goPrev} disabled={currentIdx === 0} style={{ ...S.btn(currentIdx === 0, "#9CA3AF"), minHeight: 40, padding: "8px 16px", fontSize: "0.9rem" }}>
              {isFrench ? "← Précédent" : "← السابق"}
            </button>
            <button onClick={goNext} disabled={currentIdx === phrases.length - 1} style={{ ...S.btn(currentIdx === phrases.length - 1, "#9CA3AF"), minHeight: 40, padding: "8px 16px", fontSize: "0.9rem" }}>
              {isFrench ? "Suivant →" : "التالي →"}
            </button>
          </div>
        )}

        {/* Control buttons */}
        <div style={S.btnRow}>
          <button id="ra-listen-btn" style={S.btn(ttsPlaying, "#0EA5E9")} disabled={ttsPlaying || state === "recording" || state === "processing"} onClick={handleListen}>
            🔊 {ttsPlaying ? (isFrench ? "Lecture..." : "يعزف...") : (isFrench ? "Écouter" : "استمع")}
          </button>

          {state !== "recording" ? (
            <button
              id="ra-record-btn"
              style={S.btn(
                state === "processing" || state === "done",
                "#7C3AED"
              )}
              disabled={state === "processing" || state === "done"}
              onClick={startRecording}
            >
              🎙️ {isFrench ? "Enregistre" : "سجّل صوتك"}
            </button>
          ) : (
            <button
              id="ra-stop-btn"
              style={S.btn(false, "#EF4444")}
              onClick={stopAndSubmit}
            >
              ⏹️ {isFrench ? "Arrêter" : "إيقاف وإرسال"}
            </button>
          )}

          {/* Try again */}
          {(state === "done" || state === "error") && (
            <button
              id="ra-retry-btn"
              style={S.btn(false, "#F59E0B")}
              onClick={reset}
            >
              🔁 {isFrench ? "Réessayer" : "حاول مرة أخرى"}
            </button>
          )}
        </div>

        {/* Hint */}
        {state === "idle" && (
          <p
            style={{
              fontSize: "0.82rem",
              color: "#9CA3AF",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            {isFrench 
              ? "Cliquez sur « Écouter » pour entendre la prononciation, puis « Enregistre » pour commencer"
              : "اضغط «استمع» لتسمع النطق الصحيح، ثم «سجّل صوتك» لتبدأ"}
          </p>
        )}
      </div>
    </>
  );
}

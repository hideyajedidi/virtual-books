"use client";

import { useState } from "react";
import ReadAloudWidget from "../../components/ReadAloudWidget";

// ── Sample sentences bank (Arabic, primary level 1–3) ─────────────────────────
const SAMPLE_SENTENCES = [
  "الشمسُ تُشرقُ في الصباح",
  "القطةُ تشربُ الحليبَ",
  "ذهبَ الولدُ إلى المدرسةِ",
  "الكتابُ على الطاولةِ",
  "أنا أحبُّ أمي وأبي كثيراً",
  "السماءُ زرقاءُ والأشجارُ خضراءُ",
  "نحنُ نتعلمُ العربيةَ",
];

// ── Styles ────────────────────────────────────────────────────────────────────
const PAGE: React.CSSProperties = {
  minHeight: "100vh",
  background: "linear-gradient(160deg,#EDE9FE 0%,#F0FDF4 50%,#FEF3C7 100%)",
  padding: "40px 20px",
  fontFamily: "Nunito, Amiri, sans-serif",
  direction: "rtl",
};

const HEADER: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 36,
};

const TITLE: React.CSSProperties = {
  fontSize: "2rem",
  fontWeight: 900,
  background: "linear-gradient(135deg,#7C3AED,#FB7185)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  marginBottom: 6,
};

const SUBTITLE: React.CSSProperties = {
  fontSize: "1rem",
  color: "#6B7280",
  fontWeight: 600,
};

const SENTENCE_PICKER: React.CSSProperties = {
  maxWidth: 600,
  margin: "0 auto 28px",
  background: "#fff",
  borderRadius: 18,
  padding: "18px 20px",
  boxShadow: "0 4px 16px rgba(124,58,237,0.08)",
  border: "2px solid #C4B5FD",
};

const CUSTOM_INPUT: React.CSSProperties = {
  width: "100%",
  borderRadius: 12,
  border: "2px solid #A78BFA",
  padding: "12px 16px",
  fontSize: "1.1rem",
  fontFamily: "Amiri, serif",
  direction: "rtl",
  textAlign: "right",
  outline: "none",
  boxSizing: "border-box",
  marginTop: 10,
  background: "#FAFAFA",
};

const CHIP = (active: boolean): React.CSSProperties => ({
  display: "inline-block",
  padding: "7px 14px",
  borderRadius: 12,
  border: `2px solid ${active ? "#7C3AED" : "#C4B5FD"}`,
  background: active ? "#EDE9FE" : "#fff",
  color: active ? "#7C3AED" : "#6B7280",
  fontFamily: "Amiri, serif",
  fontSize: "0.95rem",
  fontWeight: 700,
  cursor: "pointer",
  margin: "4px 3px",
  transition: "all 0.2s",
});

const HISTORY_BOX: React.CSSProperties = {
  maxWidth: 600,
  margin: "32px auto 0",
  background: "#fff",
  borderRadius: 18,
  padding: "18px 20px",
  boxShadow: "0 4px 16px rgba(124,58,237,0.08)",
  border: "2px solid #FCD34D",
};

// ─── Score colour helper ───────────────────────────────────────────────────────
function scoreColor(s: number) {
  if (s >= 75) return "#10B981";
  if (s >= 50) return "#F59E0B";
  return "#EF4444";
}

// ─── Attempt history row ───────────────────────────────────────────────────────
interface Attempt {
  text: string;
  score: number;
  feedback: string;
  at: string;
}

function AttemptRow({ a }: { a: Attempt }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 0",
        borderBottom: "1px solid #F3F4F6",
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: scoreColor(a.score),
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 800,
          fontSize: "0.85rem",
          flexShrink: 0,
        }}
      >
        {a.score}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontFamily: "Amiri,serif",
            fontSize: "1rem",
            fontWeight: 700,
            color: "#1F2937",
          }}
        >
          {a.text}
        </div>
        <div style={{ fontSize: "0.82rem", color: "#9CA3AF" }}>
          {a.feedback} · {a.at}
        </div>
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function ReadAloudPage() {
  const [selected, setSelected] = useState(SAMPLE_SENTENCES[0]);
  const [customText, setCustomText] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  const activeSentence = useCustom && customText.trim()
    ? customText.trim()
    : selected;

  const handleResult = (r: { score: number; feedback: string }) => {
    setAttempts((prev) => [
      {
        text: activeSentence,
        score: r.score,
        feedback: r.feedback,
        at: new Date().toLocaleTimeString("ar-DZ"),
      },
      ...prev.slice(0, 9), // keep last 10
    ]);
  };

  return (
    <div style={PAGE}>
      {/* Page header */}
      <div style={HEADER}>
        <h1 style={TITLE}>🎤 اقرأ بصوت عالٍ</h1>
        <p style={SUBTITLE}>
          استمع للجملة، سجّل صوتك، واحصل على تقييم فوري!
        </p>
      </div>

      {/* Sentence chooser */}
      <div style={SENTENCE_PICKER}>
        <div
          style={{
            fontWeight: 800,
            color: "#7C3AED",
            marginBottom: 10,
            fontSize: "0.95rem",
          }}
        >
          📋 اختر جملة للتدريب
        </div>

        {/* Quick chips */}
        <div>
          {SAMPLE_SENTENCES.map((s) => (
            <span
              key={s}
              style={CHIP(!useCustom && selected === s)}
              onClick={() => {
                setSelected(s);
                setUseCustom(false);
              }}
            >
              {s}
            </span>
          ))}
        </div>

        {/* Custom input toggle */}
        <div style={{ marginTop: 14 }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              fontWeight: 700,
              color: "#6B7280",
              fontSize: "0.9rem",
            }}
          >
            <input
              type="checkbox"
              checked={useCustom}
              onChange={(e) => setUseCustom(e.target.checked)}
              style={{ width: 16, height: 16, cursor: "pointer" }}
            />
            أو اكتب جملة خاصة بك
          </label>
          {useCustom && (
            <input
              id="ra-custom-sentence"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="اكتب الجملة العربية هنا..."
              style={CUSTOM_INPUT}
              autoFocus
            />
          )}
        </div>
      </div>

      {/* Widget */}
      <ReadAloudWidget
        referenceText={activeSentence}
        onResult={handleResult}
      />

      {/* Attempt history */}
      {attempts.length > 0 && (
        <div style={HISTORY_BOX}>
          <div
            style={{
              fontWeight: 800,
              color: "#92400E",
              marginBottom: 10,
              fontSize: "0.95rem",
            }}
          >
            📊 سجل المحاولات
          </div>
          {attempts.map((a, i) => (
            <AttemptRow key={i} a={a} />
          ))}
        </div>
      )}
    </div>
  );
}

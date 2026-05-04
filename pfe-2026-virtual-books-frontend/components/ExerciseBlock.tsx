"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// ── shared styles ──────────────────────────────────────────────────────────
const CARD: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: "28px 24px",
  boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
  border: "2px solid #FCD34D",
  fontFamily: "Nunito,sans-serif",
  direction: "rtl",
  textAlign: "right",
};

const BANNER = (color = "#7C3AED"): React.CSSProperties => ({
  background: color,
  color: "#fff",
  borderRadius: 12,
  padding: "12px 20px",
  fontWeight: 800,
  fontSize: "1.05rem",
  marginBottom: 20,
  lineHeight: 1.6,
});

const BTN = (disabled = false): React.CSSProperties => ({
  minHeight: 48,
  padding: "12px 28px",
  borderRadius: 14,
  border: "none",
  background: disabled ? "#E9D5FF" : "linear-gradient(135deg,#7C3AED,#FB7185)",
  color: disabled ? "#9CA3AF" : "#fff",
  fontFamily: "Nunito,sans-serif",
  fontWeight: 800,
  fontSize: "1rem",
  cursor: disabled ? "not-allowed" : "pointer",
  transition: "all 0.2s",
});

// ── types ──────────────────────────────────────────────────────────────────
export interface Exercise {
  id: number;
  type: "matching" | "ordering" | "table-fill" | "mcq" | "open-writing";
  instruction: string;
  items?: any;
}

interface Props { ex: Exercise; }

// ── MCQ ───────────────────────────────────────────────────────────────────
function MCQ({ ex }: Props) {
  const choices: string[] = Array.isArray(ex.items) ? ex.items : [];
  const [sel, setSel] = useState<string | null>(null);
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);

  const submit = async (choice: string) => {
    if (sel) return;
    setSel(choice);
    try {
      const r = await fetch(`${API}/exercises/${ex.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: choice }),
      });
      const data = await r.json();
      setResult(data.correct ? "correct" : "wrong");
    } catch {
      setResult("wrong");
    }
  };

  const COLORS = ["#38BDF8","#FB7185","#6EE7B7","#FCD34D","#A78BFA","#F97316"];

  return (
    <div style={CARD}>
      <div style={BANNER()}>🎯 {ex.instruction}</div>
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {choices.map((c, i) => (
          <button key={i} onClick={() => submit(c)} disabled={!!sel}
            style={{ minHeight:52, padding:"13px 20px", borderRadius:16, border:`2.5px solid ${sel===c?(result==="correct"?"#10B981":"#EF4444"):COLORS[i%COLORS.length]}`, background: sel===c?(result==="correct"?"#D1FAE5":"#FEE2E2"):"#FAFAFA", fontFamily:"Amiri,serif", fontSize:"1.15rem", fontWeight:700, cursor:sel?"default":"pointer", textAlign:"right", direction:"rtl", transition:"all 0.2s", display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ width:30, height:30, borderRadius:"50%", background:COLORS[i%COLORS.length], color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"0.9rem", flexShrink:0 }}>{i+1}</span>
            {c}
          </button>
        ))}
      </div>
      {result && (
        <div style={{ marginTop:20, padding:"14px 20px", borderRadius:14, background:result==="correct"?"#D1FAE5":"#FEE2E2", color:result==="correct"?"#065F46":"#DC2626", fontWeight:800, fontSize:"1.1rem", textAlign:"center", animation:"popIn 0.3s ease" }}>
          {result==="correct" ? "أحسنت! 🌟" : "حاول مرة أخرى 💪"}
        </div>
      )}
    </div>
  );
}

// ── MATCHING ──────────────────────────────────────────────────────────────
function Matching({ ex }: Props) {
  const pairs: { left: string; right: string }[] = Array.isArray(ex.items) ? ex.items : [];
  const [selLeft, setSelLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, string>>({});
  const [wrong, setWrong] = useState<string[]>([]);
  const done = Object.keys(matched).length === pairs.length;

  const clickLeft = (v: string) => { if (matched[v]) return; setSelLeft(v); };
  const clickRight = (v: string) => {
    if (!selLeft) return;
    const correct = pairs.find(p => p.left === selLeft && p.right === v);
    if (correct) {
      setMatched(m => ({ ...m, [selLeft]: v }));
      setSelLeft(null);
    } else {
      setWrong([selLeft, v]);
      setTimeout(() => { setWrong([]); setSelLeft(null); }, 800);
    }
  };

  const unmatched = pairs.filter(p => !matched[p.left]);

  return (
    <div style={CARD}>
      <div style={BANNER("#38BDF8")}>🔗 {ex.instruction}</div>
      {done && <div style={{ background:"#D1FAE5", borderRadius:14, padding:"12px 20px", marginBottom:16, color:"#065F46", fontWeight:800, fontSize:"1.1rem", textAlign:"center" }}>أحسنت! كل الأزواج صحيحة ✅</div>}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ fontWeight:800, color:"#7C3AED", marginBottom:4, fontSize:"0.85rem" }}>العمود الأول</div>
          {pairs.map((p, i) => {
            const isMatched = !!matched[p.left];
            const isSel = selLeft === p.left;
            const isWrong = wrong.includes(p.left);
            return (
              <button key={i} onClick={() => clickLeft(p.left)} disabled={isMatched}
                style={{ minHeight:48, padding:"12px 16px", borderRadius:14, border:`2.5px solid ${isMatched?"#10B981":isWrong?"#EF4444":isSel?"#7C3AED":"#FCD34D"}`, background:isMatched?"#D1FAE5":isWrong?"#FEE2E2":isSel?"#EDE9FE":"#FAFAFA", fontFamily:"Amiri,serif", fontSize:"1.1rem", fontWeight:700, cursor:isMatched?"default":"pointer", textAlign:"right", direction:"rtl", transition:"all 0.2s" }}>
                {isMatched ? "✅ " : ""}{p.left}
              </button>
            );
          })}
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ fontWeight:800, color:"#FB7185", marginBottom:4, fontSize:"0.85rem" }}>العمود الثاني</div>
          {[...pairs].sort(() => Math.random() - 0.5).map((p, i) => {
            const isMatched = Object.values(matched).includes(p.right);
            const isWrong = wrong.includes(p.right);
            return (
              <button key={i} onClick={() => clickRight(p.right)} disabled={isMatched}
                style={{ minHeight:48, padding:"12px 16px", borderRadius:14, border:`2.5px solid ${isMatched?"#10B981":isWrong?"#EF4444":selLeft?"#38BDF8":"#FCD34D"}`, background:isMatched?"#D1FAE5":isWrong?"#FEE2E2":selLeft?"#E0F7FF":"#FAFAFA", fontFamily:"Amiri,serif", fontSize:"1.1rem", fontWeight:700, cursor:isMatched?"default":"pointer", textAlign:"right", direction:"rtl", transition:"all 0.2s" }}>
                {isMatched ? "✅ " : ""}{p.right}
              </button>
            );
          })}
        </div>
      </div>
      {!done && unmatched.length > 0 && selLeft && (
        <div style={{ marginTop:12, color:"#7C3AED", fontWeight:700, fontSize:"0.9rem", textAlign:"center" }}>
          اخترت: <strong>{selLeft}</strong> — الآن اختر المقابل في العمود الثاني
        </div>
      )}
    </div>
  );
}

// ── ORDERING ──────────────────────────────────────────────────────────────
function Ordering({ ex }: Props) {
  const correct: string[] = Array.isArray(ex.items) ? ex.items : [];
  const [items, setItems] = useState<string[]>(() => [...correct].sort(() => Math.random() - 0.5));
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const a = [...items]; [a[i], a[j]] = [a[j], a[i]]; setItems(a);
  };

  const check = () => {
    const isOk = items.every((v, i) => v === correct[i]);
    setChecked(true); setOk(isOk);
    if (!isOk) setTimeout(() => { setChecked(false); setItems([...correct].sort(() => Math.random() - 0.5)); }, 1400);
  };

  return (
    <div style={CARD}>
      <div style={BANNER("#6EE7B7").valueOf() as React.CSSProperties}>
        <span style={{ color:"#065F46" }}>📋 {ex.instruction}</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display:"flex", gap:8, alignItems:"center" }}>
            <div style={{ flex:1, minHeight:48, padding:"12px 18px", borderRadius:14, border:`2px solid ${checked?(ok?"#10B981":"#EF4444"):"#FCD34D"}`, background:checked?(ok?"#D1FAE5":"#FEE2E2"):"#FAFAFA", fontFamily:"Amiri,serif", fontSize:"1.1rem", fontWeight:700, textAlign:"right", direction:"rtl", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ width:26, height:26, borderRadius:8, background:"#EDE9FE", color:"#7C3AED", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"0.85rem", flexShrink:0 }}>{i+1}</span>
              {item}
            </div>
            {!checked && (
              <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                <button onClick={() => move(i, -1)} style={{ background:"#EDE9FE", border:"none", borderRadius:8, padding:"6px 10px", cursor:"pointer", color:"#7C3AED", fontWeight:800, minHeight:24 }}>▲</button>
                <button onClick={() => move(i, 1)}  style={{ background:"#EDE9FE", border:"none", borderRadius:8, padding:"6px 10px", cursor:"pointer", color:"#7C3AED", fontWeight:800, minHeight:24 }}>▼</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!checked
        ? <button onClick={check} style={BTN()}>✓ تحقق من الترتيب</button>
        : <div style={{ fontWeight:800, fontSize:"1.1rem", color:ok?"#065F46":"#DC2626", textAlign:"center" }}>{ok?"ممتاز! الترتيب صحيح ✅":"حاول مرة أخرى 💪"}</div>
      }
    </div>
  );
}

// ── TABLE FILL ────────────────────────────────────────────────────────────
function TableFill({ ex }: Props) {
  const headers: string[] = ex.items?.headers || [];
  const rows: (string | null)[][] = ex.items?.rows || [];
  const [vals, setVals] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const key = (r: number, c: number) => `${r}-${c}`;

  const submit = () => {
    let correct = 0; let total = 0;
    rows.forEach((row, r) => row.forEach((cell, c) => {
      if (cell === null) { total++; if ((vals[key(r,c)]||"").trim() === (ex.items?.answers?.[key(r,c)]||"").trim()) correct++; }
    }));
    setScore(Math.round((correct/Math.max(1,total))*100));
    setSubmitted(true);
  };

  return (
    <div style={CARD}>
      <div style={BANNER("#FCD34D").valueOf() as React.CSSProperties}>
        <span style={{ color:"#92400E" }}>📊 {ex.instruction}</span>
      </div>
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontFamily:"Amiri,serif", fontSize:"1.05rem", direction:"rtl" }}>
          <thead>
            <tr>{headers.map((h,i) => <th key={i} style={{ background:"#7C3AED", color:"#fff", padding:"10px 16px", fontWeight:800, textAlign:"center", border:"2px solid #EDE9FE" }}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} style={{ background:r%2===0?"#FFF8F0":"#fff" }}>
                {row.map((cell, c) => (
                  <td key={c} style={{ padding:"8px 12px", border:"1.5px solid #FCD34D", textAlign:"center" }}>
                    {cell !== null
                      ? <span style={{ fontWeight:700 }}>{cell}</span>
                      : <input value={vals[key(r,c)]||""} onChange={e => setVals(v => ({...v,[key(r,c)]:e.target.value}))} disabled={submitted}
                          style={{ width:"100%", minHeight:40, borderRadius:10, border:`2px solid ${submitted?"#10B981":"#7C3AED"}`, padding:"6px 10px", fontFamily:"Amiri,serif", fontSize:"1rem", textAlign:"center", direction:"rtl", outline:"none", background:submitted?"#D1FAE5":"#fff" }} />
                    }
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!submitted
        ? <button onClick={submit} style={{ ...BTN(), marginTop:20 }}>✓ تحقق من الإجابات</button>
        : <div style={{ marginTop:16, padding:"14px 20px", borderRadius:14, background:score>=80?"#D1FAE5":"#FEF3C7", color:score>=80?"#065F46":"#92400E", fontWeight:800, fontSize:"1.1rem", textAlign:"center" }}>
            {score>=80 ? `أحسنت! 🌟 ${score}%` : `${score}% — راجع إجاباتك 💪`}
          </div>
      }
    </div>
  );
}

// ── OPEN WRITING ──────────────────────────────────────────────────────────
function OpenWriting({ ex }: Props) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await fetch(`${API}/exercises/${ex.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: text }),
      });
      setSaved(true);
    } catch { setSaved(true); }
    finally { setSaving(false); }
  };

  return (
    <div style={CARD}>
      <div style={BANNER("#FB7185")}>✏️ {ex.instruction}</div>
      <textarea value={text} onChange={e => { setText(e.target.value); setSaved(false); }}
        placeholder="اكتب إجابتك هنا..."
        style={{ width:"100%", minHeight:160, borderRadius:16, border:"2px solid #FCD34D", padding:"16px 18px", fontFamily:"Amiri,serif", fontSize:"1.2rem", lineHeight:2.2, resize:"vertical", outline:"none", direction:"rtl", textAlign:"right", boxSizing:"border-box", background:"repeating-linear-gradient(transparent, transparent 39px, #FCD34D55 39px, #FCD34D55 40px), #FFF8F0" }} />
      <div style={{ display:"flex", alignItems:"center", gap:12, marginTop:16, flexWrap:"wrap" }}>
        <button onClick={save} disabled={!text.trim() || saving} style={BTN(!text.trim() || saving)}>
          {saving ? "⏳ جاري الحفظ..." : "💾 حفظ الإجابة"}
        </button>
        {saved && <span style={{ color:"#065F46", fontWeight:800, fontSize:"1rem" }}>تم الحفظ ✅</span>}
      </div>
    </div>
  );
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────
export default function ExerciseBlock({ ex }: Props) {
  if (ex.type === "mcq")          return <MCQ ex={ex} />;
  if (ex.type === "matching")     return <Matching ex={ex} />;
  if (ex.type === "ordering")     return <Ordering ex={ex} />;
  if (ex.type === "table-fill")   return <TableFill ex={ex} />;
  if (ex.type === "open-writing") return <OpenWriting ex={ex} />;
  return null;
}

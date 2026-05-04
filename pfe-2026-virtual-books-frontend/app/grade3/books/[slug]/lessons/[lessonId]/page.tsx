"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import { getBook, getUnits, getLessons, getContentBlocks, speakText } from "@/lib/api";
import { getUser, authFetch, API } from "@/lib/auth";
import { BOOKS_3EME_ANNEE } from "@/data/3eme/books3";
import ExerciseBlock, { type Exercise } from "@/components/ExerciseBlock";
import PowerPause from "@/components/PowerPause";
import ReadAloudWidget from "@/components/ReadAloudWidget";

interface ContentBlock {
  id: number; type: string; text?: string; question?: string;
  choices?: string[]; answer?: string;
  pairs?: { left: string; right: string }[];
  items?: string[];
  words?: string[];
  correctOrder?: string;
  orderIndex: number;
}
interface Lesson { id: number; title: string; contentBlocks: ContentBlock[]; }
interface Unit { id: number; title: string; lessons: { id: number; title: string }[]; }
interface Book { id: number; slug: string; title: string; emoji: string; color: string; colorLight: string; language?: string; }

const CC = ["#FCD34D","#FB7185","#7C3AED","#38BDF8","#6EE7B7","#F97316","#A78BFA"];

const lineColors = ['#FFF8F0', '#F0F9FF', '#F0FDF4'];
const chantBannerStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #7C3AED, #9333EA)',
  borderRadius: 16, padding: '10px 20px', marginBottom: 16,
  display: 'flex', alignItems: 'center', gap: 10,
  color: '#fff', fontWeight: 700, fontSize: '1.1rem',
};

export default function LessonPage3() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const lessonId = params?.lessonId as string;

  const [book, setBook] = useState<Book | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [currentUnit, setCurrentUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [stars, setStars] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [blockVisible, setBlockVisible] = useState(true);
  const [openAnswer, setOpenAnswer] = useState("");
  const [tfAnswer, setTfAnswer] = useState<string | null>(null);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [matchSelected, setMatchSelected] = useState<{ side: "left"|"right"; value: string }|null>(null);
  const [matchCorrect, setMatchCorrect] = useState<string[]>([]);
  const [matchWrong, setMatchWrong] = useState<string[]>([]);
  const [orderItems, setOrderItems] = useState<string[]>([]);
  const [orderDone, setOrderDone] = useState(false);
  const [orderOk, setOrderOk] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const awardedRef = useRef(new Set<string>());
  const staticBook = BOOKS_3EME_ANNEE.find(b => b.slug === slug);

  // ── exercises ──────────────────────────────────────────────────────────
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [exIdx, setExIdx] = useState(0);
  const [showExercises, setShowExercises] = useState(false);

  // ── chant mode ─────────────────────────────────────────────────────────
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const bookLang = slug === 'francais-3' ? 'fr-singing' : (book?.language ?? 'ar');

  async function speakLine(text: string, lineIdx: number) {
    setPlayingLine(lineIdx);
    try {
      const res = await fetch(`${API}/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: bookLang }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => { setPlayingLine(null); URL.revokeObjectURL(url); };
      audio.play().catch(() => setPlayingLine(null));
    } catch { setPlayingLine(null); }
  }

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const user = getUser();
        if (!user) { router.push("/login"); return; }

        const bd = await getBook(slug);
        if (!bd) return;
        setBook(bd);
        const numId = parseInt(lessonId, 10);
        const unitsRes = await getUnits(bd.id);
        if (!Array.isArray(unitsRes)) return;
        const withLessons = await Promise.all(
          unitsRes.map(async (u: any) => {
            const ls = await getLessons(u.id);
            return { ...u, lessons: (ls || []).map((l: any) => ({ id: l.id, title: l.title })) };
          })
        );
        setUnits(withLessons);
        for (const u of withLessons) {
          const found = u.lessons.find((l: any) => l.id === numId);
          if (found) {
            const blocks = await getContentBlocks(found.id);
            setLesson({ id: found.id, title: found.title, contentBlocks: blocks || [] });
            setCurrentUnit(u);
            // fetch exercises for this book/lesson
            try {
              const exRes = await fetch(`${API}/exercises?bookSlug=${slug}&grade=3`);
              if (exRes.ok) {
                const allEx: Exercise[] = await exRes.json();
                // filter by lesson title if available
                const filtered = allEx.filter((e: any) =>
                  !e.lessonTitle || e.lessonTitle === found.title
                );
                setExercises(filtered);
              }
            } catch { /* exercises are optional */ }
            break;
          }
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
    const s = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
    setStars(isNaN(s) ? 0 : s);
    const aw = localStorage.getItem("vb_awarded_blocks");
    if (aw) awardedRef.current = new Set(JSON.parse(aw));
  }, [slug, lessonId]);

  useEffect(() => {
    setOpenAnswer(""); setTfAnswer(null); setQuizSelected(null);
    setMatchSelected(null); setMatchCorrect([]); setMatchWrong([]);
    setOrderDone(false); setOrderOk(false);
    setShowAI(false);
    setBlockVisible(false);
    const t = setTimeout(() => setBlockVisible(true), 80);
    return () => clearTimeout(t);
  }, [idx]);

  useEffect(() => {
    if (!lesson) return;
    const b = lesson.contentBlocks[idx];
    if (b?.type === "order") {
      const source = b.words || b.items || [];
      setOrderItems([...source].sort(() => Math.random() - 0.5));
    }
  }, [idx, lesson]);

  const saveProgressToDB = async (isFinal = false) => {
    const user = getUser();
    if (!user || !user.childStudentId || !lesson || !currentUnit) return;
    try {
      const unitTitle = `[${slug}] ${currentUnit.title}`;
      await authFetch(`${API}/students/${user.childStudentId}/session`, {
        method: "POST",
        body: JSON.stringify({
          unitTitle,
          lessonTitle: lesson.title,
          itemsCompleted: idx + 1,
          totalItems: lesson.contentBlocks.length,
          starsEarned: 1,
        })
      });
      if (isFinal) {
        await authFetch(`${API}/students/${user.childStudentId}/progress`, {
          method: "POST",
          body: JSON.stringify({
            unitTitle,
            lessonsCompleted: 1,
            totalLessons: currentUnit.lessons.length
          })
        });
      }
    } catch (err) { console.error(err); }
  };

  const awardStar = useCallback(() => {
    const key = "g3-" + lessonId + "-" + idx;
    if (awardedRef.current.has(key)) return;
    awardedRef.current.add(key);

    const isFinal = lesson && idx === lesson.contentBlocks.length - 1;
    saveProgressToDB(!!isFinal);

    setStars(p => { const n = p + 1; localStorage.setItem("vb_stars", String(n)); return n; });
    localStorage.setItem("vb_awarded_blocks", JSON.stringify([...awardedRef.current]));
  }, [lessonId, idx, lesson, currentUnit, slug]);

  const getNextId = () => {
    const numId = parseInt(lessonId, 10);
    for (let ui = 0; ui < units.length; ui++) {
      const li = units[ui].lessons.findIndex(l => l.id === numId);
      if (li !== -1) {
        if (li < units[ui].lessons.length - 1) return units[ui].lessons[li + 1].id;
        if (ui < units.length - 1) return units[ui + 1].lessons[0]?.id;
        return null;
      }
    }
    return null;
  };

  const goNext = () => {
    awardStar();
    if (lesson && idx < lesson.contentBlocks.length - 1) { setIdx(p => p + 1); return; }
    setShowConfetti(true); setShowComplete(true);
    setTimeout(() => setShowConfetti(false), 3500);
  };

  const onMatch = (side: "left"|"right", val: string, block: ContentBlock) => {
    if (matchCorrect.includes(val)) return;
    if (!matchSelected) { setMatchSelected({ side, value: val }); return; }
    if (matchSelected.side === side) { setMatchSelected({ side, value: val }); return; }
    const lv = side === "right" ? matchSelected.value : val;
    const rv = side === "right" ? val : matchSelected.value;
    const ok = block.pairs?.some(p => p.left === lv && p.right === rv);
    if (ok) {
      const nc = [...matchCorrect, lv, rv];
      setMatchCorrect(nc); setMatchWrong([]); setMatchSelected(null);
      if (nc.length >= (block.pairs?.length ?? 0) * 2) setTimeout(awardStar, 300);
    } else {
      setMatchWrong([lv, rv]); setMatchSelected(null);
      setTimeout(() => setMatchWrong([]), 900);
    }
  };

  if (loading) return (
    <main style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#FFF8F0", fontFamily:"Nunito,sans-serif" }}>
      <style>{"@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}"}</style>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"3rem", animation:"bounce 0.8s ease infinite" }}>📖</div>
        <p style={{ color:"#7C3AED", fontWeight:800, marginTop:16 }}>جاري التحميل...</p>
      </div>
    </main>
  );

  if (!lesson) return (
    <main style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#FFF8F0", fontFamily:"Nunito,sans-serif" }}>
      <div style={{ fontSize:"3rem", marginBottom:16 }}>😕</div>
      <p style={{ color:"#6B7280", fontWeight:700 }}>الدرس غير موجود</p>
      <button onClick={() => router.back()} style={{ marginTop:20, padding:"12px 28px", borderRadius:16, border:"none", background:"#7C3AED", color:"#fff", fontWeight:800, cursor:"pointer" }}>رجوع</button>
    </main>
  );

  const bc = book?.color || staticBook?.color || "#7C3AED";
  const lang = slug === 'francais-3' ? 'fr' : 'ar';
  const rtl = (book?.language || staticBook?.language || "ar") !== "fr";
  const block = lesson.contentBlocks[idx];
  const progress = ((idx + 1) / lesson.contentBlocks.length) * 100;

  const STARS = [
    { e:"⭐", t:8,  l:5,  s:1.4, d:3.2, delay:0    },
    { e:"✨", t:15, l:18, s:1.0, d:4.5, delay:0.8  },
    { e:"⭐", t:25, l:72, s:1.6, d:3.8, delay:1.5  },
    { e:"✨", t:35, l:88, s:1.1, d:5.0, delay:0.3  },
    { e:"⭐", t:45, l:42, s:1.8, d:4.0, delay:2.1  },
    { e:"✨", t:55, l:10, s:1.2, d:3.5, delay:1.0  },
    { e:"⭐", t:62, l:60, s:1.5, d:5.5, delay:0.6  },
    { e:"✨", t:70, l:30, s:1.0, d:4.2, delay:1.8  },
    { e:"⭐", t:78, l:80, s:1.7, d:3.0, delay:2.5  },
    { e:"✨", t:85, l:50, s:1.3, d:4.8, delay:0.4  },
    { e:"⭐", t:20, l:95, s:1.1, d:3.6, delay:1.2  },
    { e:"✨", t:50, l:2,  s:1.6, d:5.2, delay:2.8  },
    { e:"⭐", t:90, l:22, s:1.0, d:4.0, delay:0.9  },
    { e:"✨", t:10, l:55, s:1.4, d:3.3, delay:1.6  },
    { e:"⭐", t:40, l:38, s:1.2, d:5.8, delay:0.2  },
  ];

  const STYLES = [
    "@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important}}",
    "@keyframes floatStar{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}",
    "@keyframes confettiFall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(100vh) rotate(720deg);opacity:0}}",
    "@keyframes popIn{0%{transform:scale(0.5);opacity:0}70%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}",
    "@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}",
    "@keyframes bounceSm{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}",
    "@keyframes blockEnter{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}",
    "@keyframes notePulse{from{transform:scale(1) rotate(-10deg)}to{transform:scale(1.3) rotate(10deg)}}",
    ".g3-block-enter{animation:blockEnter 0.4s ease both}",
    ".g3-choice:hover{transform:translateY(-3px)!important;box-shadow:0 8px 20px rgba(0,0,0,.10)!important}",
    ".g3-nav:hover:not(:disabled){transform:translateY(-3px)!important;box-shadow:0 8px 24px rgba(124,58,237,0.35)!important}",
    ".g3-tts:hover{transform:scale(1.1)!important;background:#FEF3C7!important}"
  ].join("");

  return (
    <>
      <main style={{ fontFamily:"Nunito,sans-serif", direction:rtl?"rtl":"ltr", minHeight:"100vh", background:"#FFF8F0" }}>
      <button onClick={() => router.back()} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
      <style>{STYLES}</style>

      {/* Floating stars background */}
      {STARS.map((s, i) => (
        <span key={i} aria-hidden="true" style={{ position:"fixed", top:s.t+"%", left:s.l+"%", fontSize:s.s+"rem", zIndex:0, pointerEvents:"none", userSelect:"none", opacity:0.55, animation:`floatStar ${s.d}s ease-in-out ${s.delay}s infinite` }}>
          {s.e}
        </span>
      ))}
      <div style={{ height:6, background:"linear-gradient(90deg,#F59E0B,#EF4444,#8B5CF6,#3B82F6,#10B981)" }} />

      {showConfetti && (
        <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:9999, overflow:"hidden" }}>
          {Array.from({length:48}).map((_,i) => (
            <div key={i} style={{ position:"absolute", left:(Math.random()*100)+"%", top:"-20px", width:(8+Math.random()*10)+"px", height:(8+Math.random()*10)+"px", borderRadius:Math.random()>0.5?"50%":"3px", background:CC[i%CC.length], animation:"confettiFall "+(1.5+Math.random()*2)+"s ease forwards", animationDelay:(Math.random()*1.2)+"s" }} />
          ))}
        </div>
      )}

      {showComplete && (
        <div style={{ position:"fixed", inset:0, background:"rgba(30,27,75,0.6)", zIndex:9998, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:"#fff", borderRadius:28, padding:"44px 36px", textAlign:"center", maxWidth:420, width:"100%", animation:"popIn 0.4s ease", boxShadow:"0 24px 64px rgba(0,0,0,0.25)" }}>
            <div style={{ fontSize:"4.5rem", marginBottom:12, animation:"bounceSm 0.7s ease infinite" }}>🎉</div>
            <h2 style={{ fontFamily:"Baloo 2,sans-serif", fontSize:"2rem", fontWeight:800, color:"#1E1B4B", marginBottom:8 }}>{rtl?"أحسنت! 🌟":"Bravo ! 🌟"}</h2>
            <p style={{ color:"#6B7280", fontWeight:700, fontSize:"1rem", marginBottom:28, lineHeight:1.8 }}>{rtl?"لقد أتممت هذا الدرس بنجاح!":"Tu as terminé cette leçon avec succès !"}</p>
            <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
              <button onClick={() => { setShowComplete(false); const nid=getNextId(); if(nid) router.push("/grade3/books/"+slug+"/lessons/"+nid); else router.push("/grade3/books/"+slug+"/lessons"); }}
                style={{ padding:"13px 28px", borderRadius:16, border:"none", background:"linear-gradient(135deg,#7C3AED,#4F46E5)", color:"#fff", fontFamily:"inherit", fontWeight:800, fontSize:"1rem", cursor:"pointer" }}>
                {rtl?"الدرس التالي ←":"Leçon suivante →"}
              </button>
              <button onClick={() => { setShowComplete(false); router.push("/grade3/books/"+slug+"/lessons"); }}
                style={{ padding:"13px 28px", borderRadius:16, border:"2px solid #EDE9FE", background:"#fff", color:"#7C3AED", fontFamily:"inherit", fontWeight:800, fontSize:"1rem", cursor:"pointer" }}>
                {rtl?"📋 قائمة الدروس":"📋 Liste des leçons"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth:760, margin:"0 auto", padding:"28px 20px 72px", position:"relative", zIndex:1 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
          <button onClick={() => router.push("/grade3/books/"+slug+"/lessons")}
            style={{ display:"inline-flex", alignItems:"center", gap:8, background:"#fff", border:"2.5px solid #FB7185", borderRadius:14, padding:"9px 18px", fontFamily:"inherit", fontSize:"0.88rem", fontWeight:800, color:"#FB7185", cursor:"pointer", minHeight:48, transition:"all 0.2s" }}>
            <span>📋</span><span>{rtl?"الدروس":"Leçons"}</span>
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:8, background:"#FEF3C7", padding:"9px 18px", borderRadius:999, border:"2px solid #FCD34D", boxShadow:"0 2px 8px #FCD34D30" }}>
            <span>⭐</span>
            <span style={{ fontFamily:"Baloo 2,sans-serif", fontWeight:800, color:"#92400E", fontSize:"1.1rem" }}>{stars}</span>
          </div>
        </div>

        <h1 style={{ fontFamily:"Baloo 2,sans-serif", fontSize:"1.5rem", fontWeight:800, color:"#1E1B4B", marginBottom:20, textAlign:"center", lineHeight:1.3 }}>{lesson.title}</h1>

        <div style={{ marginBottom:28 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ fontSize:"0.82rem", fontWeight:800, color:"#7C3AED" }}>{" "+(rtl?("الخطوة "+(idx+1)+" من "+lesson.contentBlocks.length):("Étape "+(idx+1)+" sur "+lesson.contentBlocks.length))}</span>
            <span style={{ fontSize:"0.82rem", fontWeight:700, color:"#9CA3AF" }}>{Math.round(progress)+"%"}</span>
          </div>
          <div style={{ display:"flex", gap:5, marginBottom:8, flexWrap:"wrap" }}>
            {lesson.contentBlocks.map((_,i) => (
              <div key={i} onClick={() => i<=idx&&setIdx(i)} style={{ flex:1, minWidth:8, maxWidth:40, height:9, borderRadius:999, background:i<idx?"#6EE7B7":i===idx?"#FB7185":"#FFF3CD", transition:"background 0.3s", cursor:i<=idx?"pointer":"default" }} />
            ))}
          </div>
          <div style={{ height:10, background:"#FFF3CD", borderRadius:999, overflow:"hidden" }}>
            <div style={{ height:"100%", width:progress+"%", background:"linear-gradient(90deg,#FCD34D,#FB7185)", borderRadius:999, transition:"width 0.5s" }} />
          </div>
        </div>
        <div className="g3-block-enter" style={{ background:"#fff", borderRadius:24, padding:"36px 28px", minHeight:360, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", boxShadow:"0 8px 32px rgba(124,58,237,0.10)", border:"2.5px solid #FCD34D", marginBottom:24, position:"relative", opacity:blockVisible?1:0, transform:blockVisible?"translateY(0)":"translateY(12px)", transition:"opacity 0.35s ease, transform 0.35s ease", animationDelay:"0.1s" }}>

          {block?.text && block.type === "reading" && (
            <button className="g3-tts" onClick={() => speakText(block.text!, lang)}
              style={{ position:"absolute", top:16, [rtl?"left":"right"]:16, background:"#FEF3C7", border:"2px solid #FCD34D", borderRadius:"50%", width:48, height:48, fontSize:"1.3rem", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s", boxShadow:"0 2px 8px #FCD34D40" }}
              aria-label={rtl?"استمع للنص":"Écouter le texte"}>🔊</button>
          )}

          <div style={{ textAlign:"center", width:"100%" }}>

            {block?.type === "reading" && (
              <div style={{ width:"100%" }}>
                {bookLang === 'fr-singing' ? (
                  <>
                    {(() => {
                      const t = lesson?.title?.toLowerCase() ?? '';
                      const bannerLabel = t.includes('chant') ? '🎵 Chante avec moi !'
                        : (t.includes('lis') || t.includes('lecture') || t.includes('mots')) ? '📖 Lis avec moi !'
                        : '🎵 Écoute et répète !';
                      return (
                        <div style={chantBannerStyle}>
                          <span style={{ fontSize:"1.4rem" }}>🎵</span>
                          <span>{bannerLabel}</span>
                        </div>
                      );
                    })()}
                    <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                      {(block.text ?? "").split(/\n|(?<=:)\s+/).map(l => l.trim()).filter(Boolean).map((line, li) => (
                        <button key={li} onClick={() => speakLine(line, li)}
                          style={{ background: lineColors[li % lineColors.length], border: playingLine===li ? "2px solid #FCD34D" : "2px solid transparent", borderRadius:14, padding:"14px 20px", fontFamily:"inherit", fontSize:"1.1rem", fontWeight:700, color:"#1E1B4B", cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:10, transition:"all 0.2s", boxShadow: playingLine===li ? "0 4px 14px #FCD34D50" : "0 2px 8px rgba(0,0,0,0.05)" }}>
                          <span style={{ fontSize:"1.2rem", animation: playingLine===li ? "notePulse 0.5s ease infinite alternate" : "none", flexShrink:0 }}>🎵</span>
                          <span>{line}</span>
                        </button>
                      ))}
                    </div>
                    
                    <button onClick={() => setShowAI(!showAI)} style={{ marginTop: 24, padding: "10px 24px", borderRadius: 999, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem", marginBottom: 20 }}>
                      {showAI ? "✖️ Fermer" : "🎤 Teste ta prononciation"}
                    </button>

                    {showAI && (
                      <div style={{ marginTop: 10, animation: "fadeIn 0.3s ease" }}>
                        <ReadAloudWidget referenceText={block.text || ""} onResult={(res) => { if(res.score >= 70) awardStar(); }} />
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div style={{ display: "inline-block", background: "#EDE9FE", color: "#7C3AED", borderRadius: 999, padding: "5px 18px", fontSize: "0.8rem", fontWeight: 800, marginBottom: 20 }}>{rtl ? "📖 اقرأ النص" : "📖 Lis le texte"}</div>
                    <div style={{ fontFamily: "Amiri, serif", fontSize: rtl ? "1.85rem" : "1.3rem", lineHeight: 2.1, color: "#1E1B4B", padding: "0 8px", textAlign: rtl ? "right" : "left", direction: rtl ? "rtl" : "ltr", marginBottom: 20 }}>{block.text}</div>
                    
                    <button onClick={() => setShowAI(!showAI)} style={{ padding: "10px 24px", borderRadius: 999, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem", marginBottom: 20 }}>
                      {showAI ? (rtl ? "✖️ إغلاق" : "✖️ Fermer") : (rtl ? "🎤 اختبر نطقك" : "🎤 Teste ta prononciation")}
                    </button>

                    {showAI && (
                      <div style={{ marginTop: 10, animation: "fadeIn 0.3s ease" }}>
                        <ReadAloudWidget referenceText={block.text || ""} onResult={(res) => { if(res.score >= 70) awardStar(); }} />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {(block?.type === "question" || block?.type === "exercise") && (
              <div style={{ width:"100%" }}>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>{block.type==="exercise"?"✏️":"💬"}</div>
                <div style={{ display:"inline-block", background:"#FEF3C7", color:"#92400E", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>{rtl?"💡 أجب عن السؤال":"💡 Réponds à la question"}</div>
                <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.5rem":"1.2rem", fontWeight:700, color:"#1E1B4B", marginBottom:24, lineHeight:1.8, textAlign:rtl?"right":"left", direction:rtl?"rtl":"ltr" }}>{block.text}</div>
                <textarea value={openAnswer} onChange={e => setOpenAnswer(e.target.value)} placeholder={rtl?"اكتب إجابتك هنا...":"Écris ta réponse ici..."}
                  style={{ width:"100%", minHeight:110, borderRadius:16, border:"2px solid "+(openAnswer.trim()?"#7C3AED":"#E9D5FF"), padding:"14px 18px", fontFamily:"Amiri,serif", fontSize:rtl?"1.2rem":"1rem", resize:"vertical", outline:"none", direction:rtl?"rtl":"ltr", boxSizing:"border-box", lineHeight:1.8 }} />
                <button onClick={() => { if(openAnswer.trim()){awardStar();goNext();} }} disabled={!openAnswer.trim()}
                  style={{ marginTop:16, padding:"12px 32px", borderRadius:16, border:"none", background:openAnswer.trim()?"linear-gradient(135deg,#7C3AED,#4F46E5)":"#E9D5FF", color:openAnswer.trim()?"#fff":"#9CA3AF", fontFamily:"inherit", fontWeight:800, fontSize:"1rem", cursor:openAnswer.trim()?"pointer":"not-allowed" }}>
                  {rtl?"✓ تأكيد":"✓ Valider"}
                </button>
              </div>
            )}


            {block?.type === "input" && (
              <div style={{ width:"100%" }}>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>✏️</div>
                <div style={{ display:"inline-block", background:"#FEF3C7", color:"#92400E", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>
                  {rtl ? "✏️ اكتب الإجابة" : "✏️ Écris la réponse"}
                </div>
                <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.5rem":"1.2rem", fontWeight:700, color:"#1E1B4B", marginBottom:24, lineHeight:1.8, direction:rtl?"rtl":"ltr" }}>
                  {block.question || block.text}
                </div>
                <input
                  type="text"
                  value={openAnswer}
                  onChange={e => setOpenAnswer(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && openAnswer.trim()) { awardStar(); goNext(); } }}
                  placeholder={rtl ? "اكتب إجابتك هنا..." : "Écris ta réponse ici..."}
                  style={{ width:"100%", borderRadius:16, border:"2px solid "+(openAnswer.trim()?"#7C3AED":"#E9D5FF"), padding:"14px 18px", fontFamily:"Amiri,serif", fontSize:rtl?"1.3rem":"1rem", outline:"none", direction:rtl?"rtl":"ltr", boxSizing:"border-box" as any }}
                />
                {block.answer && openAnswer.trim() && (
                  <div style={{ marginTop:12, padding:"10px 18px", borderRadius:12, background: openAnswer.trim().toLowerCase() === block.answer.toLowerCase() ? "#D1FAE5" : "#FEF3C7", color: openAnswer.trim().toLowerCase() === block.answer.toLowerCase() ? "#065F46" : "#92400E", fontWeight:700, fontSize:"0.95rem" }}>
                    {openAnswer.trim().toLowerCase() === block.answer.toLowerCase()
                      ? (rtl ? "✅ إجابة صحيحة!" : "✅ Bonne réponse !")
                      : (rtl ? ("💡 الإجابة: " + block.answer) : ("💡 Réponse: " + block.answer))}
                  </div>
                )}
                <button
                  onClick={() => { if (openAnswer.trim()) { awardStar(); goNext(); } }}
                  disabled={!openAnswer.trim()}
                  style={{ marginTop:16, padding:"12px 32px", borderRadius:16, border:"none", background:openAnswer.trim()?"linear-gradient(135deg,#7C3AED,#4F46E5)":"#E9D5FF", color:openAnswer.trim()?"#fff":"#9CA3AF", fontFamily:"inherit", fontWeight:800, fontSize:"1rem", cursor:openAnswer.trim()?"pointer":"not-allowed" }}>
                  {rtl ? "✓ التالي" : "✓ Suivant"}
                </button>
              </div>
            )}

            {block?.type === "quiz" && (
              <div style={{ width:"100%" }}>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>❓</div>
                <div style={{ display:"inline-block", background:"#DBEAFE", color:"#1D4ED8", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>{rtl?"🎯 اختر الإجابة الصحيحة":"🎯 Choisis la bonne réponse"}</div>
                <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.5rem":"1.2rem", fontWeight:700, color:"#1E1B4B", marginBottom:28, lineHeight:1.8, direction:rtl?"rtl":"ltr" }}>{block.question || block.text}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:12, maxWidth:460, margin:"0 auto" }}>
                  {block.choices?.map((c,i) => {
                    const isCorrect = c === block.answer;
                    const isSelected = quizSelected === c;
                    return (
                      <button key={i} className="g3-choice"
                        onClick={() => { if(quizSelected) return; setQuizSelected(c); if(isCorrect){setTimeout(()=>{awardStar();goNext();},700);}else{setTimeout(()=>setQuizSelected(null),900);} }}
                        style={{ padding:"15px 22px", borderRadius:16, border:"2.5px solid "+(!isSelected?"#E9D5FF":isCorrect?"#10B981":"#EF4444"), background:!isSelected?"#FAFAFA":isCorrect?"#D1FAE5":"#FEE2E2", fontFamily:"Amiri,serif", fontSize:rtl?"1.2rem":"1rem", fontWeight:700, cursor:quizSelected?"default":"pointer", transition:"all 0.2s", textAlign:rtl?"right":"left", direction:rtl?"rtl":"ltr", display:"flex", alignItems:"center", gap:12, animation:isSelected&&!isCorrect?"shake 0.4s ease":"none" }}>
                        <span style={{ width:28, height:28, borderRadius:"50%", background:!isSelected?"#EDE9FE":isCorrect?"#10B981":"#EF4444", color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"0.85rem", flexShrink:0 }}>
                          {!isSelected?String.fromCharCode(65+i):isCorrect?"✓":"✗"}
                        </span>
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {block?.type === "true-false" && (
              <div>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>🤔</div>
                <div style={{ display:"inline-block", background:"#FCE7F3", color:"#9D174D", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>{rtl?"صواب أم خطأ؟":"Vrai ou Faux ?"}</div>
                <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.5rem":"1.2rem", fontWeight:700, color:"#1E1B4B", marginBottom:32, lineHeight:1.8, direction:rtl?"rtl":"ltr" }}>{block.question || block.text}</div>
                <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
                  {[rtl?"نعم":"Oui", rtl?"لا":"Non"].map(opt => {
                    const trueOpt = rtl?"نعم":"Oui";
                    const answerIsTrue = ["نعم","صواب","صحيح","true","Oui"].some(v => block.answer?.includes(v));
                    const correct = opt===trueOpt ? answerIsTrue : !answerIsTrue;
                    const sel = tfAnswer===opt;
                    return (
                      <button key={opt} onClick={() => { setTfAnswer(opt); if(correct){setTimeout(()=>{awardStar();goNext();},700);}else{setTimeout(()=>setTfAnswer(null),900);} }}
                        style={{ padding:"18px 40px", borderRadius:20, border:"3px solid "+(!sel?"#E9D5FF":correct?"#10B981":"#EF4444"), background:!sel?"#FAFAFA":correct?"#D1FAE5":"#FEE2E2", fontFamily:"Amiri,serif", fontSize:"1.5rem", fontWeight:800, cursor:"pointer", transition:"all 0.25s", minWidth:130, animation:sel&&!correct?"shake 0.4s ease":"none" }}>
                        {opt===trueOpt?"✅ "+opt:"❌ "+opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {block?.type === "match" && (
              <div style={{ width:"100%" }}>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>🔗</div>
                <div style={{ display:"inline-block", background:"#D1FAE5", color:"#065F46", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>{rtl?"🔗 صل بين المتناسبات":"🔗 Relie les paires"}</div>
                {block.question && <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.3rem":"1.1rem", fontWeight:700, color:"#1E1B4B", marginBottom:20, direction:rtl?"rtl":"ltr" }}>{block.question}</div>}
                {matchCorrect.length>=(block.pairs?.length??0)*2 && <div style={{ background:"#D1FAE5", borderRadius:14, padding:"12px 20px", marginBottom:16, color:"#065F46", fontWeight:800, animation:"popIn 0.3s ease" }}>{rtl?"أحسنت! 🎉":"Excellent ! 🎉"}</div>}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, maxWidth:520, margin:"0 auto" }}>
                  {(["left","right"] as const).map(side => (
                    <div key={side} style={{ display:"flex", flexDirection:"column", gap:10 }}>
                      {block.pairs?.map((p,i) => {
                        const val = side==="left"?p.left:p.right;
                        const ok = matchCorrect.includes(val);
                        const bad = matchWrong.includes(val);
                        const sel = matchSelected?.side===side && matchSelected.value===val;
                        return (
                          <button key={i} onClick={() => onMatch(side, val, block)}
                            style={{ padding:"13px 16px", borderRadius:14, border:"2.5px solid "+(ok?"#10B981":bad?"#EF4444":sel?"#7C3AED":"#E9D5FF"), background:ok?"#D1FAE5":bad?"#FEE2E2":sel?"#EDE9FE":"#FAFAFA", fontFamily:"Amiri,serif", fontSize:rtl?"1.15rem":"1rem", fontWeight:700, cursor:ok?"default":"pointer", transition:"all 0.2s", animation:bad?"shake 0.4s ease":"none", direction:rtl?"rtl":"ltr" }}>
                            {ok?"✓ ":""}{val}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {block?.type === "order" && (
              <div style={{ width:"100%" }}>
                <div style={{ fontSize:"2.8rem", marginBottom:14 }}>📋</div>
                <div style={{ display:"inline-block", background:"#FEF3C7", color:"#92400E", borderRadius:999, padding:"5px 18px", fontSize:"0.8rem", fontWeight:800, marginBottom:20 }}>{rtl?"📋 رتب الجمل":"📋 Remets dans l'ordre"}</div>
                {block.question && <div style={{ fontFamily:"Amiri,serif", fontSize:rtl?"1.3rem":"1.1rem", fontWeight:700, color:"#1E1B4B", marginBottom:20, direction:rtl?"rtl":"ltr" }}>{block.question}</div>}
                <div style={{ display:"flex", flexDirection:"column", gap:10, maxWidth:520, margin:"0 auto 20px" }}>
                  {orderItems.map((item,i) => (
                    <div key={i} style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <div style={{ flex:1, padding:"13px 18px", borderRadius:14, border:"2px solid "+(orderDone?(orderOk?"#10B981":"#EF4444"):"#E9D5FF"), background:orderDone?(orderOk?"#D1FAE5":"#FEE2E2"):"#FAFAFA", fontFamily:"Amiri,serif", fontSize:rtl?"1.1rem":"1rem", fontWeight:700, textAlign:rtl?"right":"left", direction:rtl?"rtl":"ltr", display:"flex", alignItems:"center", gap:10 }}>
                        <span style={{ width:26, height:26, borderRadius:8, background:"#EDE9FE", color:"#7C3AED", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:"0.85rem", flexShrink:0 }}>{i+1}</span>
                        {item}
                      </div>
                      {!orderDone && (
                        <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
                          <button onClick={() => { if(i>0){const a=[...orderItems];[a[i-1],a[i]]=[a[i],a[i-1]];setOrderItems(a);}}} style={{ background:"#EDE9FE", border:"none", borderRadius:8, padding:"5px 10px", cursor:"pointer", color:"#7C3AED", fontWeight:800 }}>▲</button>
                          <button onClick={() => { if(i<orderItems.length-1){const a=[...orderItems];[a[i],a[i+1]]=[a[i+1],a[i]];setOrderItems(a);}}} style={{ background:"#EDE9FE", border:"none", borderRadius:8, padding:"5px 10px", cursor:"pointer", color:"#7C3AED", fontWeight:800 }}>▼</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {!orderDone ? (
                  <button onClick={() => {
                    const source = block.words || block.items || [];
                    // correctOrder may be a " - " separated string or use words array
                    const correct = block.correctOrder
                      ? block.correctOrder.split(" - ").map(s => s.trim())
                      : source;
                    const ok = correct.every((item, i) => orderItems[i] === item);
                    setOrderDone(true); setOrderOk(ok);
                    if(ok){setTimeout(()=>{awardStar();goNext();},800);}
                    else{setTimeout(()=>{setOrderDone(false);setOrderItems([...source].sort(()=>Math.random()-0.5));},1200);}
                  }}
                    style={{ padding:"12px 32px", borderRadius:16, border:"none", background:"linear-gradient(135deg,#7C3AED,#4F46E5)", color:"#fff", fontFamily:"inherit", fontWeight:800, fontSize:"1rem", cursor:"pointer" }}>
                    ✓ {rtl?"تحقق":"Vérifier"}
                  </button>
                ) : (
                  <div style={{ fontWeight:800, fontSize:"1.1rem", color:orderOk?"#065F46":"#DC2626", animation:"popIn 0.3s ease" }}>
                    {orderOk?(rtl?"ممتاز! 🎉":"Excellent ! 🎉"):(rtl?"حاول مرة أخرى 💪":"Réessaie 💪")}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12 }}>
          <button className="g3-nav" onClick={() => setIdx(p => Math.max(0,p-1))} disabled={idx===0}
            style={{ padding:"13px 28px", borderRadius:999, border:"2.5px solid #FCD34D", background:idx===0?"#F9FAFB":"#fff", color:idx===0?"#D1D5DB":"#7C3AED", fontFamily:"inherit", fontWeight:800, fontSize:"0.95rem", cursor:idx===0?"not-allowed":"pointer", transition:"all 0.2s", minHeight:48 }}>
            {rtl?"⬅️ السابق":"⬅️ Précédent"}
          </button>
          <div style={{ display:"flex", gap:6 }}>
            {lesson.contentBlocks.map((_,i) => (
              <div key={i} style={{ width:10, height:10, borderRadius:"50%", background:i===idx?"#FB7185":i<idx?"#6EE7B7":"#FFF3CD", transition:"all 0.3s", cursor:i<=idx?"pointer":"default" }} onClick={() => i<=idx&&setIdx(i)} />
            ))}
          </div>
          <button className="g3-nav" onClick={goNext}
            style={{ padding:"13px 32px", borderRadius:999, border:"none", background:"linear-gradient(135deg,#7C3AED,#FB7185)", color:"#fff", fontFamily:"inherit", fontWeight:800, fontSize:"0.95rem", cursor:"pointer", boxShadow:"0 6px 20px rgba(124,58,237,0.35)", transition:"all 0.2s", minHeight:48 }}>
            {idx===lesson.contentBlocks.length-1?(rtl?"🎉 إنهاء الدرس":"🎉 Terminer"):(rtl?"التالي ➡️":"Suivant ➡️")}
          </button>
        </div>


      </div>
    </main>
      <PowerPause />
    </>
  );
}
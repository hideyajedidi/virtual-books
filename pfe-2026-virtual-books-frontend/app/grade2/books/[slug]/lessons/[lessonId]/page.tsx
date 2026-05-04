"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback, useRef } from "react";
import { getBook, getUnits, getLessons, getContentBlocks, speakText } from "@/lib/api";
import { getUser, authFetch, API } from "@/lib/auth";
import PowerPause from "@/components/PowerPause";
import ReadAloudWidget from "@/components/ReadAloudWidget";

interface ContentBlock {
  id: number;
  type: string;
  text?: string;
  img?: string;
  choices?: string[];
  answer?: string;
  question?: string;
  pairs?: { left: string; right: string }[];
  items?: string[];
  correctOrder?: string[];
  orderIndex: number;
}

interface Lesson {
  id: number;
  title: string;
  orderIndex: number;
  contentBlocks: ContentBlock[];
}

interface Unit {
  id: number;
  title: string;
  orderIndex: number;
  lessons: LessonHeader[];
}

interface LessonHeader {
  id: number;
  title: string;
  isCompleted?: boolean;
}

interface Book {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
}

export default function LessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const lessonId = params?.lessonId as string;

  const [book, setBook] = useState<Book | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [currentUnit, setCurrentUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentBlockIdx, setCurrentBlockIdx] = useState(0);
  const [stars, setStars] = useState(0);
  const [starAnim, setStarAnim] = useState(false);
  // match game state
  const [matchSelected, setMatchSelected] = useState<{ side: "left" | "right"; value: string } | null>(null);
  const [matchCorrect, setMatchCorrect] = useState<string[]>([]);
  const [matchWrong, setMatchWrong] = useState<string[]>([]);
  // order game state
  const [orderItems, setOrderItems] = useState<string[]>([]);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderCorrect, setOrderCorrect] = useState(false);
  // true-false state
  const [tfAnswer, setTfAnswer] = useState<string | null>(null);
  // input state
  const [inputAnswer, setInputAnswer] = useState<string>("");
  const [inputSubmitted, setInputSubmitted] = useState(false);
  const [showAI, setShowAI] = useState(false);

  const awardedRef = useRef(new Set<string>());

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const user = getUser();
        if (!user) { router.push("/login"); return; }

        const bookData = await getBook(slug);
        if (bookData) {
          setBook(bookData);
          const numericLessonId = parseInt(lessonId, 10);
          
          // Fetch existing progress from DB to know which lessons are done
          const studentId = user.childStudentId;
          let dbProgress: any[] = [];
          if (studentId) {
            const progRes = await authFetch(`${API}/child/${studentId}/progress`);
            if (progRes.ok) dbProgress = await progRes.json();
          }

          const unitsRes = await getUnits(bookData.id);
          if (unitsRes && Array.isArray(unitsRes)) {
            const unitsWithHeaders = await Promise.all(
              unitsRes.map(async (u: any) => {
                const lessonsRes = await getLessons(u.id);
                return { ...u, lessons: (lessonsRes || []).map((l: any) => ({ id: l.id, title: l.title })) };
              })
            );
            setUnits(unitsWithHeaders);
            if (!isNaN(numericLessonId)) {
              for (const u of unitsWithHeaders) {
                const found = u.lessons.find((l: any) => l.id === numericLessonId);
                if (found) {
                  const blocks = await getContentBlocks(found.id);
                  setLesson({ id: found.id, title: found.title, orderIndex: 0, contentBlocks: blocks || [] });
                  setCurrentUnit(u);
                  break;
                }
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch lesson data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    const savedStars = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
    setStars(isNaN(savedStars) ? 0 : savedStars);
    const savedAwarded = localStorage.getItem("vb_awarded_blocks");
    if (savedAwarded) awardedRef.current = new Set<string>(JSON.parse(savedAwarded));
  }, [slug, lessonId]);

  // Reset interactive state when block changes
  useEffect(() => {
    setMatchSelected(null);
    setMatchCorrect([]);
    setMatchWrong([]);
    setOrderSubmitted(false);
    setOrderCorrect(false);
    setTfAnswer(null);
    setInputAnswer("");
    setInputSubmitted(false);
    setShowAI(false);
  }, [currentBlockIdx]);

  // Shuffle order items when block changes
  useEffect(() => {
    if (!lesson) return;
    const block = lesson.contentBlocks[currentBlockIdx];
    if (block?.type === "order" && block.items) {
      setOrderItems([...block.items].sort(() => Math.random() - 0.5));
    }
  }, [currentBlockIdx, lesson]);

  const speak = async (text: string) => {
    try { await speakText(text); } catch (err) { console.warn("TTS Failed", err); }
  };

  const getNextLessonId = () => {
    const numericLessonId = parseInt(lessonId, 10);
    if (isNaN(numericLessonId) || units.length === 0) return null;
    for (let uIdx = 0; uIdx < units.length; uIdx++) {
      const unit = units[uIdx];
      const lIdx = unit.lessons.findIndex(l => l.id === numericLessonId);
      if (lIdx !== -1) {
        if (lIdx < unit.lessons.length - 1) return unit.lessons[lIdx + 1].id;
        if (uIdx < units.length - 1) return units[uIdx + 1].lessons[0]?.id;
        break;
      }
    }
    return null;
  };

  const saveProgressToDB = async (isFinal = false) => {
    const user = getUser();
    if (!user || !user.childStudentId || !lesson || !currentUnit) return;

    try {
      const unitTitle = `[${slug}] ${currentUnit.title}`;
      
      // 1. Save Session
      await authFetch(`${API}/students/${user.childStudentId}/session`, {
        method: "POST",
        body: JSON.stringify({
          unitTitle,
          lessonTitle: lesson.title,
          itemsCompleted: currentBlockIdx + 1,
          totalItems: lesson.contentBlocks.length,
          starsEarned: 1, // Award 1 star per block
        })
      });

      // 2. If final block, update unit progress
      if (isFinal) {
        // Find how many lessons are completed in this unit
        // For now, we'll just say 1 more is completed if we finished this one
        // A better way would be to fetch existing progress first (already done in fetchData)
        const res = await authFetch(`${API}/students/${user.childStudentId}/progress`, {
          method: "POST",
          body: JSON.stringify({
            unitTitle,
            lessonsCompleted: 1, // The backend handles Math.max
            totalLessons: currentUnit.lessons.length
          })
        });
      }
    } catch (err) {
      console.error("Failed to save progress to DB:", err);
    }
  };

  const awardStar = useCallback(() => {
    const key = `lesson-${lessonId}-block-${currentBlockIdx}`;
    if (awardedRef.current.has(key)) return;
    awardedRef.current.add(key);
    
    // Save to DB
    const isFinal = lesson && currentBlockIdx === lesson.contentBlocks.length - 1;
    saveProgressToDB(!!isFinal);

    setStars(prev => {
      const next = prev + 1;
      localStorage.setItem("vb_stars", String(next));
      return next;
    });
    localStorage.setItem("vb_awarded_blocks", JSON.stringify(Array.from(awardedRef.current)));
    setStarAnim(true);
    setTimeout(() => setStarAnim(false), 1200);
  }, [lessonId, currentBlockIdx, lesson, currentUnit, slug]);

  const handleNext = () => {
    awardStar();
    if (lesson && currentBlockIdx < lesson.contentBlocks.length - 1) {
      setCurrentBlockIdx(prev => prev + 1);
    } else {
      const nextId = getNextLessonId();
      if (nextId) router.push(`/grade2/books/${slug}/lessons/${nextId}`);
      else router.push(`/grade2/books/${slug}/lessons`);
    }
  };

  // Match game logic
  const handleMatchClick = (side: "left" | "right", value: string, block: ContentBlock) => {
    if (matchCorrect.includes(value)) return;
    if (!matchSelected) {
      setMatchSelected({ side, value });
      return;
    }
    if (matchSelected.side === side) {
      setMatchSelected({ side, value });
      return;
    }
    const leftVal = side === "right" ? matchSelected.value : value;
    const rightVal = side === "right" ? value : matchSelected.value;
    const isCorrect = block.pairs?.some(p => p.left === leftVal && p.right === rightVal);
    if (isCorrect) {
      const newCorrect = [...matchCorrect, leftVal, rightVal];
      setMatchCorrect(newCorrect);
      setMatchWrong([]);
      setMatchSelected(null);
      if (newCorrect.length >= (block.pairs?.length ?? 0) * 2) {
        setTimeout(() => awardStar(), 300);
      }
    } else {
      setMatchWrong([leftVal, rightVal]);
      setMatchSelected(null);
      setTimeout(() => setMatchWrong([]), 800);
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: '"Baloo Bhaijaan 2", cursive' }}>
        <p>جاري التحميل...</p>
      </main>
    );
  }

  if (!lesson) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: '"Baloo Bhaijaan 2", cursive', padding: 20, textAlign: "center" }}>
        <h2>الدرس غير موجود</h2>
        <p style={{ marginTop: 10, color: "#6b7280", maxWidth: 400, direction: "ltr" }}>
          Debug Info: <br />
          slug: {slug} <br />
          lessonId (param): {lessonId} <br />
          parsed ID: {parseInt(lessonId, 10)} <br />
          bookData fetched?: {book ? "Yes" : "No"} <br />
          units fetched: {units.length} <br />
          total lessons in units: {units.reduce((acc, u) => acc + (u.lessons?.length || 0), 0)}
        </p>
        <button onClick={() => router.back()} style={{ marginTop: 20, padding: "10px 20px", borderRadius: 999, border: "none", background: book?.color || "#6366f1", color: "#fff", cursor: "pointer" }}>رجوع</button>
      </main>
    );
  }

  const currentBlock = lesson.contentBlocks[currentBlockIdx];
  const bookColor = book?.color || "#FF6B9D";
  const bookColorLight = book?.colorLight || "#FFF0F6";

  return (
    <>
      <main style={{ fontFamily: '"Baloo Bhaijaan 2", cursive', direction: "rtl", minHeight: "100vh", background: bookColorLight, padding: "40px 20px" }}>
      <button onClick={() => router.back()} style={{ position: "fixed", top: 16, right: 16, zIndex: 999, background: "#7C3AED", color: "white", border: "none", borderRadius: "12px", padding: "8px 18px", fontSize: "1.1rem", cursor: "pointer", fontWeight: 700, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@700;800&family=Amiri:wght@400;700&display=swap');
        @keyframes starPop { 0%{transform:scale(0) translateY(0);opacity:1} 60%{transform:scale(1.6) translateY(-40px);opacity:1} 100%{transform:scale(1) translateY(-90px);opacity:0} }
        @keyframes starBadge { 0%{transform:scale(1)} 50%{transform:scale(1.35)} 100%{transform:scale(1)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-8px)} 75%{transform:translateX(8px)} }
      `}</style>

      {starAnim && (
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ position: "absolute", left: `${20 + Math.random() * 60}%`, top: `${30 + Math.random() * 30}%`, fontSize: `${1.2 + Math.random()}rem`, animation: "starPop 1.1s ease forwards", animationDelay: `${i * 0.06}s` }}>⭐</span>
          ))}
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#fbbf24", color: "#fff", borderRadius: 999, padding: "10px 28px", fontWeight: 800, fontSize: "1.3rem", boxShadow: "0 8px 24px rgba(251,191,36,0.6)" }}>+1 ⭐</div>
        </div>
      )}

      <div style={{ maxWidth: 740, margin: "0 auto" }}>
        <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#ef4444", marginBottom: 30, textAlign: "center", borderBottom: "2px dashed #fee2e2", paddingBottom: 15 }}>
          {lesson.title}
        </h1>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <button onClick={() => router.push(`/grade2/books/${slug}/lessons`)} style={{ background: "#fff", border: `2px solid ${bookColor}`, borderRadius: 999, padding: "8px 24px", fontFamily: '"Baloo Bhaijaan 2", cursive', fontSize: "1rem", fontWeight: 700, color: bookColor, cursor: "pointer" }}>
            ← العودة للدروس
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fff", padding: "8px 16px", borderRadius: 999, border: "2px solid #fbbf24" }}>
            <span style={{ fontSize: "1.4rem" }}>⭐</span>
            <span style={{ fontWeight: 800, color: "#92400e", fontSize: "1.1rem" }}>{stars}</span>
          </div>
        </div>

        <div style={{ height: 10, background: "#e2e8f0", borderRadius: 999, marginBottom: 32, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${((currentBlockIdx + 1) / lesson.contentBlocks.length) * 100}%`, background: bookColor, transition: "width 0.4s ease" }} />
        </div>

        <div style={{ background: "#fff", borderRadius: 32, padding: "40px 30px", minHeight: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", position: "relative", marginBottom: 32 }}>
          {currentBlock?.text && (
            <button onClick={() => speak(currentBlock.text!)} style={{ position: "absolute", top: 20, right: 20, background: "#f1f5f9", border: "none", borderRadius: "50%", width: 50, height: 50, fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🔊</button>
          )}

          <div style={{ textAlign: "center", width: "100%" }}>

            {/* READING */}
            {currentBlock?.type === "reading" && (
              <div style={{ animation: "fadeIn 0.5s ease" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ fontSize: "3rem" }}>📖</div>
                  <button onClick={() => speak(currentBlock.text || "")} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 50, height: 50, fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🔊</button>
                </div>
                <h2 style={{ fontSize: "1.2rem", color: bookColor, fontWeight: 800, marginBottom: 20 }}>اقْرَأِ النَّصَّ</h2>
                <div style={{ fontFamily: "Amiri, serif", fontSize: "2.2rem", lineHeight: 1.8, color: "#1e293b", padding: "0 20px", marginBottom: 20 }}>{currentBlock.text}</div>
                
                <button onClick={() => setShowAI(!showAI)} style={{ padding: "10px 24px", borderRadius: 999, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1.1rem", marginBottom: 20 }}>
                  {showAI ? "✖️ إغلاق التقييم" : "🎤 اختبر نطقك بالذكاء الاصطناعي"}
                </button>

                {showAI && (
                  <div style={{ marginTop: 10, animation: "fadeIn 0.3s ease" }}>
                    <ReadAloudWidget referenceText={currentBlock.text || ""} onResult={(res) => { if(res.score >= 70) awardStar(); }} />
                  </div>
                )}
              </div>
            )}

            {/* QUIZ */}
            {currentBlock?.type === "quiz" && (
              <div style={{ animation: "fadeIn 0.5s ease" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ fontSize: "3rem" }}>❓</div>
                  <button onClick={() => speak(currentBlock.question || "")} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 50, height: 50, fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🔊</button>
                </div>
                <h2 style={{ fontFamily: "Amiri, serif", fontSize: "1.6rem", fontWeight: 800, color: "#1e293b", marginBottom: 24, padding: "0 20px" }}>{currentBlock.question}</h2>

                {currentBlock.img && (
                  <div style={{ width: "100%", maxWidth: 500, margin: "0 auto 24px", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                    <img
                      src={currentBlock.img.startsWith('http') ? currentBlock.img : `${process.env.NEXT_PUBLIC_BASE_URL || ''}${currentBlock.img}`}
                      alt="quiz"
                      style={{ width: "100%", height: "auto", display: "block" }}
                    />
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 420, margin: "0 auto" }}>
                  {currentBlock.choices?.map((choice, i) => (
                    <button key={i} onClick={() => {
                      if (choice === currentBlock.answer) {
                        awardStar();
                        speak("أحسنت! إجابة صحيحة");
                        setTimeout(() => handleNext(), 1000);
                      }
                      else {
                        speak("حاول مرة أخرى! 🤔");
                      }
                    }} style={{ padding: "16px 24px", borderRadius: 16, border: "3px solid #f1f5f9", background: "#f8fafc", fontFamily: "Amiri, serif", fontSize: "1.3rem", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = bookColor; e.currentTarget.style.background = "#fff"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "#f1f5f9"; e.currentTarget.style.background = "#f8fafc"; }}>
                      {choice}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TRUE-FALSE */}
            {currentBlock?.type === "true-false" && (
              <div style={{ animation: "fadeIn 0.5s ease" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ fontSize: "3rem" }}>🤔</div>
                  <button onClick={() => speak(currentBlock.question || "")} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 50, height: 50, fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🔊</button>
                </div>
                <h2 style={{ fontFamily: "Amiri, serif", fontSize: "1.6rem", fontWeight: 800, color: "#1e293b", marginBottom: 32, lineHeight: 1.6, padding: "0 20px" }}>{currentBlock.question}</h2>

                {currentBlock.img && (
                  <div style={{ width: "100%", maxWidth: 500, margin: "0 auto 24px", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                    <img
                      src={currentBlock.img.startsWith('http') ? currentBlock.img : `${process.env.NEXT_PUBLIC_BASE_URL || ''}${currentBlock.img}`}
                      alt="True-False"
                      style={{ width: "100%", height: "auto", display: "block" }}
                    />
                  </div>
                )}
                <div style={{ display: "flex", gap: 20, justifyContent: "center" }}>
                  {["نَعَمْ", "لاَ"].map(opt => {
                    const isSelected = tfAnswer === opt;
                    // answer in DB can be "نَعَمْ"/"لاَ" or "صواب"/"خطأ" or "true"/"false"
                    const trueValues = ["نَعَمْ", "صواب", "true", "نعم"];
                    const falseValues = ["لاَ", "خطأ", "false", "لا"];
                    const answerIsTrue = trueValues.some(v => currentBlock.answer?.includes(v) || v.includes(currentBlock.answer ?? "___"));
                    const correct = opt === "نَعَمْ" ? answerIsTrue : !answerIsTrue;
                    const bg = !isSelected ? "#f8fafc" : correct ? "#dcfce7" : "#fee2e2";
                    const border = !isSelected ? "#f1f5f9" : correct ? "#22c55e" : "#ef4444";
                    return (
                      <button key={opt} onClick={() => {
                        setTfAnswer(opt);
                        if (correct) { setTimeout(() => { awardStar(); handleNext(); }, 600); }
                        else { setTimeout(() => setTfAnswer(null), 800); }
                      }} style={{ padding: "20px 40px", borderRadius: 20, border: `3px solid ${border}`, background: bg, fontFamily: "Amiri, serif", fontSize: "1.8rem", fontWeight: 800, cursor: "pointer", transition: "all 0.3s", minWidth: 120 }}>
                        {opt === "نَعَمْ" ? "✅ نَعَمْ" : "❌ لاَ"}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MATCH */}
            {currentBlock?.type === "match" && (
              <div style={{ animation: "fadeIn 0.5s ease", width: "100%" }}>
                <div style={{ fontSize: "3rem", marginBottom: 16 }}>🔗</div>
                {currentBlock.question && <h2 style={{ fontFamily: "Amiri, serif", fontSize: "1.4rem", fontWeight: 800, color: "#1e293b", marginBottom: 24 }}>{currentBlock.question}</h2>}
                {matchCorrect.length >= (currentBlock.pairs?.length ?? 0) * 2 && (
                  <div style={{ background: "#dcfce7", borderRadius: 16, padding: "12px 24px", marginBottom: 20, color: "#166534", fontWeight: 800, fontSize: "1.2rem" }}>أحسنت! 🎉</div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {currentBlock.pairs?.map((p, i) => {
                      const isCorrect = matchCorrect.includes(p.left);
                      const isWrong = matchWrong.includes(p.left);
                      const isSelected = matchSelected?.side === "left" && matchSelected.value === p.left;
                      return (
                        <button key={i} onClick={() => handleMatchClick("left", p.left, currentBlock)}
                          style={{ padding: "14px 18px", borderRadius: 14, border: `3px solid ${isCorrect ? "#22c55e" : isWrong ? "#ef4444" : isSelected ? bookColor : "#e2e8f0"}`, background: isCorrect ? "#dcfce7" : isWrong ? "#fee2e2" : isSelected ? `${bookColor}20` : "#f8fafc", fontFamily: "Amiri, serif", fontSize: "1.3rem", fontWeight: 700, cursor: isCorrect ? "default" : "pointer", transition: "all 0.2s", animation: isWrong ? "shake 0.4s ease" : "none" }}>
                          {p.left}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {currentBlock.pairs?.map((p, i) => {
                      const isCorrect = matchCorrect.includes(p.right);
                      const isWrong = matchWrong.includes(p.right);
                      const isSelected = matchSelected?.side === "right" && matchSelected.value === p.right;
                      return (
                        <button key={i} onClick={() => handleMatchClick("right", p.right, currentBlock)}
                          style={{ padding: "14px 18px", borderRadius: 14, border: `3px solid ${isCorrect ? "#22c55e" : isWrong ? "#ef4444" : isSelected ? bookColor : "#e2e8f0"}`, background: isCorrect ? "#dcfce7" : isWrong ? "#fee2e2" : isSelected ? `${bookColor}20` : "#f8fafc", fontFamily: "Amiri, serif", fontSize: "1.3rem", fontWeight: 700, cursor: isCorrect ? "default" : "pointer", transition: "all 0.2s", animation: isWrong ? "shake 0.4s ease" : "none" }}>
                          {p.right}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ORDER */}
            {currentBlock?.type === "order" && (
              <div style={{ animation: "fadeIn 0.5s ease", width: "100%" }}>
                <div style={{ fontSize: "3rem", marginBottom: 16 }}>📋</div>
                {currentBlock.question && <h2 style={{ fontFamily: "Amiri, serif", fontSize: "1.4rem", fontWeight: 800, color: "#1e293b", marginBottom: 24 }}>{currentBlock.question}</h2>}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 500, margin: "0 auto 20px" }}>
                  {orderItems.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ padding: "12px 18px", borderRadius: 14, border: `2px solid ${orderSubmitted ? (orderCorrect ? "#22c55e" : "#ef4444") : "#e2e8f0"}`, background: orderSubmitted ? (orderCorrect ? "#dcfce7" : "#fee2e2") : "#f8fafc", fontFamily: "Amiri, serif", fontSize: "1.2rem", fontWeight: 700, flex: 1, textAlign: "right" }}>
                        {i + 1}. {item}
                      </div>
                      {!orderSubmitted && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <button onClick={() => { if (i > 0) { const arr = [...orderItems];[arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; setOrderItems(arr); } }} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontSize: "0.8rem" }}>▲</button>
                          <button onClick={() => { if (i < orderItems.length - 1) { const arr = [...orderItems];[arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]; setOrderItems(arr); } }} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, padding: "4px 8px", cursor: "pointer", fontSize: "0.8rem" }}>▼</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {!orderSubmitted ? (
                  <button onClick={() => {
                    const correct = currentBlock.items?.every((item, i) => orderItems[i] === item) ?? false;
                    setOrderSubmitted(true);
                    setOrderCorrect(correct);
                    if (correct) { setTimeout(() => { awardStar(); handleNext(); }, 800); }
                    else { setTimeout(() => { setOrderSubmitted(false); setOrderItems([...orderItems].sort(() => Math.random() - 0.5)); }, 1200); }
                  }} style={{ padding: "12px 32px", borderRadius: 999, border: "none", background: bookColor, color: "#fff", fontWeight: 800, fontSize: "1.1rem", cursor: "pointer" }}>
                    تحقق ✓
                  </button>
                ) : (
                  <div style={{ fontWeight: 800, fontSize: "1.2rem", color: orderCorrect ? "#166534" : "#dc2626" }}>
                    {orderCorrect ? "ممتاز! 🎉" : "حاول مرة أخرى... 🤔"}
                  </div>
                )}
              </div>
            )}

            {/* INPUT / FILL IN THE BLANK */}
            {currentBlock?.type === "input" && (
              <div style={{ animation: "fadeIn 0.5s ease", width: "100%" }}>
                <div style={{ fontSize: "3rem", marginBottom: 16 }}>✏️</div>
                <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 20 }}>
                  <button onClick={() => speak(currentBlock.text || currentBlock.question || "")} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 50, height: 50, fontSize: "1.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>🔊</button>
                </div>
                {/* Always show raw text for context, but styled */}
                <div style={{ fontFamily: "Amiri, serif", fontSize: "1.8rem", lineHeight: 1.8, color: "#1e293b", padding: "0 20px", marginBottom: 24, whiteSpace: "pre-wrap" }}>
                  {currentBlock.text || currentBlock.question}
                </div>

                {currentBlock.img && (
                  <div style={{ width: "100%", maxWidth: 500, margin: "0 auto 24px", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                    <img
                      src={currentBlock.img.startsWith('http') ? currentBlock.img : `${process.env.NEXT_PUBLIC_BASE_URL || ''}${currentBlock.img}`}
                      alt="Question Context"
                      style={{ width: "100%", height: "auto", display: "block" }}
                    />
                  </div>
                )}

                <div style={{ maxWidth: 400, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
                  <input
                    type="text"
                    value={inputAnswer}
                    onChange={(e) => setInputAnswer(e.target.value)}
                    placeholder="اكتب إجابتك هنا..."
                    disabled={inputSubmitted}
                    style={{
                      padding: "16px 20px", fontSize: "1.4rem", fontFamily: "Amiri, serif",
                      borderRadius: 16, border: `3px solid ${inputSubmitted ? "#22c55e" : "#e2e8f0"}`,
                      background: inputSubmitted ? "#dcfce7" : "#fff",
                      textAlign: "center", width: "100%", outline: "none",
                      boxShadow: "0 4px 6px rgba(0,0,0,0.05)"
                    }}
                    dir="auto"
                  />
                  {!inputSubmitted ? (
                    <button onClick={() => {
                      if (inputAnswer.trim().length > 0) {
                        setInputSubmitted(true);
                        awardStar();
                        speak("أحسنت! إجابة رائعة");
                        setTimeout(() => handleNext(), 1200);
                      } else {
                        speak("يرجى كتابة إجابتك أولاً");
                      }
                    }} style={{ padding: "14px 32px", borderRadius: 999, border: "none", background: bookColor, color: "#fff", fontWeight: 800, fontSize: "1.2rem", cursor: "pointer", transition: "all 0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                      onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
                      تأكيد ✓
                    </button>
                  ) : (
                    <div style={{ fontWeight: 800, fontSize: "1.3rem", color: "#166534" }}>
                      ممتاز! 🎉
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button onClick={() => setCurrentBlockIdx(prev => Math.max(0, prev - 1))} disabled={currentBlockIdx === 0}
            style={{ padding: "12px 30px", borderRadius: 999, border: "none", background: currentBlockIdx === 0 ? "#cbd5e1" : "#fff", color: currentBlockIdx === 0 ? "#fff" : "#475569", fontWeight: 800, cursor: currentBlockIdx === 0 ? "not-allowed" : "pointer" }}>
            السابق
          </button>
          <div style={{ color: "#64748b", fontWeight: 700 }}>{currentBlockIdx + 1} / {lesson.contentBlocks.length}</div>
          <button onClick={handleNext}
            style={{ padding: "12px 40px", borderRadius: 999, border: "none", background: bookColor, color: "#fff", fontWeight: 800, cursor: "pointer", boxShadow: `0 8px 20px ${bookColor}40`, transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
            {currentBlockIdx === lesson.contentBlocks.length - 1 ? "إنهاء الدرس" : "التّالي"}
          </button>
        </div>
      </div>
    </main>
      <PowerPause />
    </>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { BOOKS_1ERE_ANNEE } from "@/data/1ere/books";
import { getBook, getUnits, getLessons } from "@/lib/api";

const STICKERS = [
  { id: 1, emoji: "🌟", name: "نجمة ذهبية", cost: 2 },
  { id: 2, emoji: "🦋", name: "فراشة", cost: 3 },
  { id: 3, emoji: "🦁", name: "أسد", cost: 5 },
  { id: 4, emoji: "🌈", name: "قوس قزح", cost: 8 },
  { id: 5, emoji: "🚀", name: "صاروخ", cost: 10 },
  { id: 6, emoji: "🦄", name: "يونيكورن", cost: 15 },
  { id: 7, emoji: "🎨", name: "لوحة رسم", cost: 7 },
  { id: 8, emoji: "🐉", name: "تنين", cost: 20 },
  { id: 9, emoji: "🏆", name: "كأس بطولة", cost: 25 },
];

// Color palette for units
const UNIT_COLORS = [
  { color: "#6366f1", bg: "#eef2ff" },
  { color: "#8b5cf6", bg: "#f5f3ff" },
  { color: "#10b981", bg: "#ecfdf5" },
  { color: "#0ea5e9", bg: "#f0f9ff" },
  { color: "#f59e0b", bg: "#fffbeb" },
  { color: "#ec4899", bg: "#fdf2f8" },
  { color: "#f97316", bg: "#fff7ed" },
  { color: "#14b8a6", bg: "#f0fdfa" },
];

// Unit emojis
const UNIT_EMOJIS = ["🏫", "🏠", "🌿", "❄️", "🔨", "🌸", "🦁", "📚", "🎯", "🎨"];

interface Lesson {
  id: number;
  title: string;
  orderIndex: number;
}

interface Unit {
  id: number;
  title: string;
  orderIndex: number;
  lessons: Lesson[];
}

interface BookData {
  id: number;
  title: string;
  slug: string;
}

export default function LessonsListPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const book = BOOKS_1ERE_ANNEE.find((b) => b.slug === slug);
  const bookColor = book?.color ?? "#6366f1";
  const bookColorLight = book?.colorLight ?? "#eef2ff";

  const [openUnit, setOpenUnit] = useState<string>("");
  const [stars, setStars] = useState(0);
  const [owned, setOwned] = useState<number[]>([]);
  const [showShop, setShowShop] = useState(false);
  const [units, setUnits] = useState<Unit[]>([]);
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch book, units and lessons from backend
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        // Fetch book data
        const bookRes = await getBook(slug);
        if (bookRes) {
          setBookData(bookRes);
          // Fetch units for this book
          const unitsRes = await getUnits(bookRes.id);
          if (unitsRes && Array.isArray(unitsRes)) {
            // Fetch lessons for each unit
            const unitsWithLessons = await Promise.all(
              unitsRes.map(async (unit: any) => {
                const lessonsRes = await getLessons(unit.id);
                return {
                  ...unit,
                  lessons: lessonsRes || [],
                };
              })
            );
            setUnits(unitsWithLessons.filter((u: any) => /[\u0600-\u06FF]/.test(u.title)));
            if (unitsWithLessons.length > 0) {
              setOpenUnit(String(unitsWithLessons[0].id));
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchData();
    }

    // Load stars and stickers from localStorage
    const s = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
    setStars(isNaN(s) ? 0 : s);
    const o = JSON.parse(localStorage.getItem("vb_stickers") ?? "[]") as number[];
    setOwned(o);
  }, [slug]);

  function buySticker(id: number, cost: number) {
    if (stars < cost || owned.includes(id)) return;
    const newStars = stars - cost;
    const newOwned = [...owned, id];
    setStars(newStars);
    setOwned(newOwned);
    localStorage.setItem("vb_stars", String(newStars));
    localStorage.setItem("vb_stickers", JSON.stringify(newOwned));
  }

  const totalLessons = units.reduce((sum: number, u: Unit) => sum + (u.lessons?.length || 0), 0);

  // Get color for unit based on index
  const getUnitColor = (index: number) => UNIT_COLORS[index % UNIT_COLORS.length];
  const getUnitEmoji = (index: number) => UNIT_EMOJIS[index % UNIT_EMOJIS.length];

  // Loading state
  if (loading) {
    return (
      <main style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a8a 100%)",
        direction: "rtl",
        fontFamily: '"Baloo Bhaijaan 2", "Segoe UI", sans-serif',
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <div style={{ textAlign: "center", color: "#fff" }}>
          <div style={{ fontSize: "4rem", marginBottom: 20, animation: "pulse 1.5s ease-in-out infinite" }}>📚</div>
          <p style={{ fontSize: "1.2rem", opacity: 0.8 }}>جاري تحميل الدروس...</p>
          <style>{`@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a8a 100%)",
      direction: "rtl",
      fontFamily: '"Baloo Bhaijaan 2", "Segoe UI", sans-serif',
    }}>
      <button onClick={() => router.push("/dashboard/eleve?tab=books")} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← مكتبتي</button>
      {/* Floating stars */}
      {["⭐", "✨", "💫", "🌟", "⭐", "✨"].map((s, i) => (
        <span key={i} style={{
          position: "fixed",
          fontSize: `${1 + (i % 3) * 0.5}rem`,
          top: `${10 + i * 14}%`,
          left: i % 2 === 0 ? `${3 + i}%` : undefined,
          right: i % 2 !== 0 ? `${3 + i}%` : undefined,
          opacity: 0.4,
          animation: `floatY ${4 + i}s ease-in-out infinite alternate`,
          pointerEvents: "none",
          zIndex: 0,
        }}>{s}</span>
      ))}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@400;700;800&display=swap');
        @keyframes floatY { from { transform: translateY(0); } to { transform: translateY(-18px); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .lesson-row:hover { transform: scale(1.02); box-shadow: 0 6px 24px rgba(0,0,0,0.18) !important; }
        .lesson-row { transition: transform 0.18s, box-shadow 0.18s; }
        .unit-header:hover { opacity: 0.9; }
      `}</style>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 16px 60px", position: "relative", zIndex: 1 }}>

        {/* Back button */}
        {/* Star bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "12px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.8rem" }}>⭐</span>
            <div>
              <div style={{ color: "#fde68a", fontWeight: 800, fontSize: "1.3rem" }}>{stars} نجمة</div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.78rem" }}>اجمع النجوم من الدروس</div>
            </div>
          </div>
          <button onClick={() => setShowShop(true)} style={{ background: "linear-gradient(135deg,#f59e0b,#ec4899)", border: "none", borderRadius: 999, padding: "10px 22px", color: "#fff", fontWeight: 800, cursor: "pointer", fontSize: "1rem", boxShadow: "0 4px 16px rgba(245,158,11,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
            🛍️ متجر الملصقات
          </button>
        </div>

        {/* Owned stickers strip */}
        {owned.length > 0 && (
          <div style={{ marginBottom: 20, background: "rgba(255,255,255,0.08)", borderRadius: 16, padding: "10px 16px" }}>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", marginBottom: 6 }}>ملصقاتي 🎒</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {owned.map(id => {
                const s = STICKERS.find(s => s.id === id);
                return s ? <span key={id} style={{ fontSize: "1.8rem" }} title={s.name}>{s.emoji}</span> : null;
              })}
            </div>
          </div>
        )}

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: "3.5rem", marginBottom: 8 }}>{book?.emoji ?? "📖"}</div>
          <h1 style={{ color: "#fff", fontSize: "clamp(1.5rem,4vw,2.2rem)", fontWeight: 800, margin: "0 0 6px" }}>
            {book?.title ?? "كتاب القراءة"}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: "1rem", margin: 0 }}>
            {book?.subtitle}
          </p>
          <div style={{
            display: "inline-block", marginTop: 14,
            background: "rgba(255,255,255,0.12)", borderRadius: 999,
            padding: "6px 20px", color: "rgba(255,255,255,0.8)", fontSize: "0.9rem", fontWeight: 700,
          }}>
            📚 {totalLessons} درساً • {units.length} وحدات
          </div>
        </div>

        {/* Units & lessons */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {units.map((unit: Unit, ui: number) => {
            const isOpen = openUnit === String(unit.id);
            return (
              <div key={unit.id} style={{
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
                animation: `fadeIn 0.4s ease both`,
                animationDelay: `${ui * 0.06}s`,
              }}>
                {/* Unit header */}
                <div
                  className="unit-header"
                  onClick={() => setOpenUnit(isOpen ? "" : String(unit.id))}
                  style={{
                    background: getUnitColor(ui).color,
                    padding: "14px 20px",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: "1.6rem" }}>{getUnitEmoji(ui)}</span>
                    <span style={{ color: "#fff", fontWeight: 800, fontSize: "clamp(0.85rem,2.5vw,1rem)" }}>
                      {unit.title}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                      background: "rgba(255,255,255,0.25)", borderRadius: 999,
                      padding: "3px 12px", color: "#fff", fontSize: "0.8rem", fontWeight: 700,
                    }}>
                      {(unit.lessons || []).length} دروس
                    </span>
                    <span style={{
                      color: "#fff", fontSize: "1.2rem", transition: "transform 0.3s",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}>▾</span>
                  </div>
                </div>

                {/* Lessons list */}
                {isOpen && (
                  <div style={{ background: getUnitColor(ui).bg }}>
                    {(unit.lessons || []).map((lesson: Lesson, li: number) => (
                      <div
                        key={lesson.id}
                        className="lesson-row"
                        onClick={() => router.push(`/grade1/books/${slug}/lessons/${lesson.id}`)}
                        style={{
                          display: "flex", alignItems: "center", gap: 16,
                          padding: "14px 20px",
                          borderBottom: li < unit.lessons.length - 1 ? "1px solid rgba(0,0,0,0.07)" : "none",
                          cursor: "pointer", background: "#fff",
                          borderRight: `4px solid ${getUnitColor(ui).color}`
                        }}
                      >
                        {/* Lesson number */}
                        <div style={{
                          width: 36, height: 36, borderRadius: "50%",
                          background: getUnitColor(ui).color, color: "#fff",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 800, fontSize: "0.95rem", flexShrink: 0,
                        }}>
                          {li + 1}
                        </div>

                        {/* Title */}
                        <div style={{
                          flex: 1, fontFamily: "Amiri, serif", fontSize: "clamp(1rem,3vw,1.15rem)",
                          fontWeight: 700, color: "#1e293b"
                        }}>
                          {lesson.title}
                        </div>

                        {/* Letter badge */}
                        <div style={{
                          width: 40, height: 40, borderRadius: 12,
                          background: getUnitColor(ui).bg, border: `2px solid ${getUnitColor(ui).color}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontFamily: "Amiri, serif", fontSize: "1.3rem", fontWeight: 800,
                          color: getUnitColor(ui).color, flexShrink: 0,
                        }}>
                          {(lesson as { letter?: string; icon?: string }).letter ?? (lesson as { icon?: string }).icon ?? "📝"}
                        </div>

                        {/* Arrow */}
                        <span style={{ color: getUnitColor(ui).color, fontSize: "1.2rem", flexShrink: 0 }}>←</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {units.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px", background: "rgba(255,255,255,0.1)", borderRadius: 20, marginTop: 20 }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>📚</div>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "1.1rem" }}>لا توجد وحدات دراسية متاحة حالياً</p>
          </div>
        )}
      </div>

      {/* Sticker Shop Modal */}
      {showShop && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }} onClick={() => setShowShop(false)}>
          <div style={{ background: "#fff", borderRadius: 28, padding: "28px", maxWidth: 480, width: "90%", maxHeight: "80vh", overflowY: "auto", direction: "rtl" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#1e1b4b" }}>🛍️ متجر الملصقات</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#fffbeb", border: "2px solid #fbbf24", borderRadius: 999, padding: "5px 14px" }}>
                <span>⭐</span><span style={{ fontWeight: 800, color: "#92400e" }}>{stars}</span>
              </div>
            </div>
            <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: "0 0 20px" }}>اجمع النجوم من الدروس واشترِ ملصقات جميلة! 🌟</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
              {STICKERS.map(sticker => {
                const isOwned = owned.includes(sticker.id);
                const canBuy = stars >= sticker.cost && !isOwned;
                return (
                  <div key={sticker.id} onClick={() => canBuy && buySticker(sticker.id, sticker.cost)}
                    style={{ borderRadius: 16, border: `2px solid ${isOwned ? "#10b981" : canBuy ? "#6366f1" : "#e5e7eb"}`, background: isOwned ? "#f0fdf4" : canBuy ? "#eef2ff" : "#f8fafc", padding: "14px 8px", textAlign: "center", cursor: canBuy ? "pointer" : "default", opacity: !canBuy && !isOwned ? 0.5 : 1, transition: "transform 0.15s", transform: canBuy ? "scale(1)" : "scale(1)" }}>
                    <div style={{ fontSize: "2.2rem" }}>{sticker.emoji}</div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#374151", margin: "4px 0 2px" }}>{sticker.name}</div>
                    {isOwned
                      ? <div style={{ color: "#10b981", fontWeight: 700, fontSize: "0.78rem" }}>✅ عندك</div>
                      : <div style={{ color: canBuy ? "#6366f1" : "#9ca3af", fontWeight: 700, fontSize: "0.82rem" }}>⭐ {sticker.cost}</div>
                    }
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowShop(false)} style={{ display: "block", width: "100%", marginTop: 20, padding: "12px", borderRadius: 999, border: "none", background: "#6366f1", color: "#fff", fontWeight: 800, cursor: "pointer", fontSize: "1rem" }}>إغلاق</button>
          </div>
        </div>
      )}
    </main>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getBook, getUnits, getLessons } from "@/lib/api";
import { BOOKS_3EME_ANNEE } from "@/data/3eme/books3";

interface Lesson { id: number; title: string; orderIndex: number; }
interface Unit { id: number; title: string; orderIndex: number; lessons: Lesson[]; }
interface BookData { id: number; title: string; subtitle?: string; slug: string; emoji?: string; color?: string; colorLight?: string; language?: string; }

const UNIT_COLORS = ["#38BDF8", "#FB7185", "#7C3AED", "#FCD34D", "#6EE7B7", "#F97316"];
const UNIT_BG    = ["#E0F7FF", "#FFE4E8", "#EDE9FE", "#FFFBEB", "#D1FAE5", "#FFF3E0"];

export default function Lessons3Page() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [openUnit, setOpenUnit] = useState<string>("");
  const [units, setUnits] = useState<Unit[]>([]);
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);

  const staticBook = BOOKS_3EME_ANNEE.find((b) => b.slug === slug);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const bookRes = await getBook(slug);
        if (bookRes) {
          setBookData(bookRes);
          const unitsRes = await getUnits(bookRes.id);
          if (unitsRes && Array.isArray(unitsRes)) {
            const unitsWithLessons = await Promise.all(
              unitsRes.map(async (unit: any) => {
                const lessonsRes = await getLessons(unit.id);
                return { ...unit, lessons: lessonsRes || [] };
              })
            );
            setUnits(unitsWithLessons);
            if (unitsWithLessons.length > 0) setOpenUnit(String(unitsWithLessons[0].id));
          }
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    }
    if (slug) fetchData();
  }, [slug]);

  const isRtl = (bookData?.language || staticBook?.language || "ar") !== "fr";
  const allLessons = units.flatMap((u) => u.lessons || []);
  const bookEmoji = bookData?.emoji || staticBook?.emoji || "📖";
  const bookTitle = bookData?.title || staticBook?.title || "";
  const bookSubtitle = bookData?.subtitle || staticBook?.subtitle || "";

  if (loading) {
    return (
      <main style={{ fontFamily: '"Nunito","Baloo 2",sans-serif', direction: isRtl ? "rtl" : "ltr", minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&family=Baloo+2:wght@700;800&display=swap');`}</style>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: 16, animation: "spin 1s linear infinite" }}>⏳</div>
          <p style={{ color: "#7C3AED", fontWeight: 700, fontSize: "1.1rem" }}>{isRtl ? "جاري تحميل الدروس..." : "Chargement des leçons..."}</p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </main>
    );
  }

  return (
    <main style={{ fontFamily: '"Nunito","Baloo 2",sans-serif', direction: isRtl ? "rtl" : "ltr", minHeight: "100vh", background: "#FFF8F0", backgroundImage: "radial-gradient(circle at 10% 20%, #FDE68A22 0%, transparent 40%), radial-gradient(circle at 90% 80%, #BAE6FD22 0%, transparent 40%)" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Baloo+2:wght@600;700;800&family=Amiri:wght@400;700&display=swap');
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .lesson-row:hover { transform: ${isRtl ? "translateX(-4px)" : "translateX(4px)"}; box-shadow: 0 6px 20px rgba(0,0,0,0.08) !important; }
        .back-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(124,58,237,0.25) !important; }
        .unit-header:hover { opacity: 0.92; }
      `}</style>

      {/* Rainbow top bar */}
      <div style={{ height: 6, background: "linear-gradient(90deg,#F59E0B,#EF4444,#8B5CF6,#3B82F6,#10B981)" }} />
      <button onClick={() => router.push("/dashboard/eleve?tab=books")} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← مكتبتي</button>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "36px 24px 72px" }}>

        {/* Book header card */}
        <div style={{ background: "#fff", borderRadius: 24, padding: "24px 24px", marginBottom: 32, display: "flex", alignItems: "center", gap: 18, boxShadow: "0 8px 32px rgba(124,58,237,0.10)", border: "2.5px solid #EDE9FE", animation: "fadeUp 0.4s ease" }}>
          <div style={{ width: 68, height: 68, borderRadius: 20, background: "linear-gradient(135deg,#EDE9FE,#DDD6FE)", border: "2px solid #C4B5FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", flexShrink: 0 }}>
            {bookEmoji}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#8B5CF6", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
              {isRtl ? "📖 كتابي" : "📖 Mon livre"}
            </div>
            <h1 style={{ fontFamily: '"Baloo 2",sans-serif', fontSize: "1.5rem", fontWeight: 800, color: "#1E1B4B", margin: "0 0 3px", lineHeight: 1.2 }}>{bookTitle}</h1>
            <p style={{ color: "#9CA3AF", margin: 0, fontSize: "0.85rem", fontWeight: 600 }}>{bookSubtitle}</p>
          </div>
          <div style={{ textAlign: "center", background: "#EDE9FE", borderRadius: 16, padding: "12px 16px" }}>
            <div style={{ fontFamily: '"Baloo 2",sans-serif', fontSize: "1.6rem", fontWeight: 800, color: "#7C3AED", lineHeight: 1 }}>{allLessons.length}</div>
            <div style={{ fontSize: "0.65rem", color: "#8B5CF6", fontWeight: 700, marginTop: 2 }}>{isRtl ? "درس" : "leçons"}</div>
          </div>
        </div>

        {/* Section title */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <span style={{ fontSize: "1.4rem" }}>⭐</span>
          <h2 style={{ fontFamily: '"Baloo 2",sans-serif', fontSize: "1.2rem", fontWeight: 800, color: "#1E1B4B", margin: 0 }}>
            {isRtl ? "الوحدات والدروس" : "Unités et leçons"}
          </h2>
        </div>

        {/* Units */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {units.map((unit, unitIndex) => {
            const isOpen = openUnit === String(unit.id);
            const uc = UNIT_COLORS[unitIndex % UNIT_COLORS.length];
            const ubg = UNIT_BG[unitIndex % UNIT_BG.length];
            return (
              <div key={unit.id} style={{ background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", border: `2.5px solid ${isOpen ? uc : "#F3F4F6"}`, transition: "border-color 0.2s" }}>

                {/* Unit header */}
                <div className="unit-header" onClick={() => setOpenUnit(isOpen ? "" : String(unit.id))}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", background: isOpen ? ubg : "#fff", cursor: "pointer", transition: "background 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: uc, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: '"Baloo 2",sans-serif', fontWeight: 800, fontSize: "1rem", boxShadow: `0 4px 10px ${uc}50` }}>
                      {unitIndex + 1}
                    </div>
                    <span style={{ fontFamily: '"Baloo 2",sans-serif', fontWeight: 800, color: "#1E1B4B", fontSize: "1rem", lineHeight: 1.4 }}>{unit.title}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ background: uc, color: "#fff", borderRadius: 999, padding: "4px 14px", fontSize: "0.78rem", fontWeight: 800, boxShadow: `0 2px 8px ${uc}40` }}>
                      {(unit.lessons || []).length} {isRtl ? "دروس" : "leçons"}
                    </span>
                    <span style={{ color: uc, fontSize: "1.2rem", transition: "transform 0.3s", display: "inline-block", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
                  </div>
                </div>

                {/* Lessons list */}
                {isOpen && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 16px 16px", animation: "slideDown 0.25s ease" }}>
                    {(unit.lessons || []).map((lesson, lessonIndex) => (
                      <div key={lesson.id} className="lesson-row"
                        onClick={() => router.push(`/grade3/books/${slug}/lessons/${lesson.id}`)}
                        style={{ background: "#FAFAFA", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", border: "2px solid #F3F4F6", cursor: "pointer", transition: "all 0.2s" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 10, background: ubg, color: uc, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.85rem", border: `1.5px solid ${uc}40` }}>
                            {lessonIndex + 1}
                          </div>
                          <span style={{ fontWeight: 700, color: "#1E1B4B", fontSize: "0.95rem", lineHeight: 1.5 }}>{lesson.title}</span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, background: uc, borderRadius: 12, padding: "8px 16px", color: "#fff", fontWeight: 800, fontSize: "0.88rem", minHeight: 40 }}>
                          <span>▶</span>
                          <span>{isRtl ? "📖 ابدأ" : "📖 Lire"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allLessons.length === 0 && !loading && (
          <div style={{ textAlign: "center", padding: "48px 20px", background: "#fff", borderRadius: 24, marginTop: 20, border: "2px dashed #E9D5FF" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 16 }}>📚</div>
            <p style={{ color: "#9CA3AF", fontSize: "1rem", fontWeight: 700 }}>{isRtl ? "لا توجد دروس متاحة حالياً" : "Aucune leçon disponible pour le moment"}</p>
          </div>
        )}
      </div>
    </main>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getBook, getUnits, getLessons } from "@/lib/api";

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
  titleAr?: string;
  subtitle?: string;
  slug: string;
  emoji?: string;
  color?: string;
  colorLight?: string;
  shadow?: string;
}

export default function Lessons2Page() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  // Don't use static data - fetch from API instead
  // const book = BOOKS_2EME_ANNEE.find((b) => b.slug === slug);

  const [openUnit, setOpenUnit] = useState<string>("");
  const [units, setUnits] = useState<Unit[]>([]);
  const [bookData, setBookData] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch book and units from backend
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
            setUnits(unitsWithLessons);
            // Set first unit as open by default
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
  }, [slug]);

  // Flatten all lessons from all units
  const allLessons = units.flatMap((unit) =>
    (unit.lessons || []).map((lesson) => ({
      ...lesson,
      unitTitle: unit.title,
    }))
  );

  if (!bookData) return <div style={{ padding: 40 }}>جاري التحميل...</div>;

  if (loading) {
    return (
      <main style={{ fontFamily: '"Baloo Bhaijaan 2", cursive', direction: "rtl", minHeight: "100vh", background: bookData.colorLight || "#eef2ff", padding: "40px 20px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: 16 }}>⏳</div>
          <p style={{ color: "#6b7280" }}>جاري تحميل الدروس...</p>
        </div>
      </main>
    );
  }

  return (
    <main style={{ fontFamily: '"Baloo Bhaijaan 2", cursive', direction: "rtl", minHeight: "100vh", background: bookData.colorLight || "#eef2ff", padding: "40px 20px" }}>
      <button onClick={() => router.push("/dashboard/eleve?tab=books")} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← مكتبتي</button>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <span style={{ fontSize: "4rem" }}>{bookData.emoji || "📖"}</span>
          <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#2d3748", margin: "8px 0 4px" }}>{bookData.title}</h1>
          <p style={{ color: "#6b7280" }}>{bookData.subtitle || ""}</p>
          <div style={{
            display: "inline-block", marginTop: 14,
            background: "#fff", borderRadius: 999,
            padding: "6px 20px", color: "#6b7280", fontSize: "0.9rem", fontWeight: 700,
          }}>
            📚 {allLessons.length} درساً • {units.length} وحدات
          </div>
        </div>

        {/* Units and Lessons */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {units.map((unit: Unit, unitIndex: number) => {
            const isOpen = openUnit === String(unit.id);
            return (
              <div key={unit.id} style={{ background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}>
                {/* Unit Header (Clickable) */}
                <div
                  onClick={() => setOpenUnit(isOpen ? "" : String(unit.id))}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    gap: 10, padding: "18px 20px",
                    background: isOpen ? `${bookData.color || "#6366f1"}08` : "white",
                    cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: bookData.color || "#6366f1", color: "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 800, fontSize: "0.9rem"
                    }}>
                      {unitIndex + 1}
                    </div>
                    <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#2d3748", margin: 0 }}>
                      {unit.title}
                    </h2>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                      background: `${bookData.color || "#6366f1"}20`, borderRadius: 999,
                      padding: "3px 12px", color: bookData.color || "#6366f1", fontSize: "0.8rem", fontWeight: 700,
                    }}>
                      {(unit.lessons || []).length} دروس
                    </span>
                    <span style={{
                      color: "#cbd5e1", fontSize: "1.2rem", transition: "transform 0.3s",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}>▾</span>
                  </div>
                </div>

                {/* Lessons List (Conditional) */}
                {isOpen && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 16px 20px" }}>
                    {(unit.lessons || []).map((lesson: Lesson, lessonIndex: number) => (
                      <div
                        key={lesson.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/grade2/books/${slug}/lessons/${lesson.id}`);
                        }}
                        style={{
                          background: "#f8fafc", borderRadius: 12, padding: "14px 18px",
                          display: "flex", alignItems: "center", justifyContent: "space-between",
                          border: `2px solid ${"#f1f5f9"}`,
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLDivElement).style.borderColor = bookData.color || "#6366f1";
                          (e.currentTarget as HTMLDivElement).style.transform = "translateX(-4px)";
                          (e.currentTarget as HTMLDivElement).style.background = "white";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLDivElement).style.borderColor = "#f1f5f9";
                          (e.currentTarget as HTMLDivElement).style.transform = "translateX(0)";
                          (e.currentTarget as HTMLDivElement).style.background = "#f8fafc";
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: "50%",
                            background: `${bookData.color || "#6366f1"}20`, color: bookData.color || "#6366f1",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: "0.85rem"
                          }}>
                            {lessonIndex + 1}
                          </div>
                          <span style={{ fontSize: "1rem", fontWeight: 600, color: "#2d3748" }}>{lesson.title}</span>
                        </div>
                        <span style={{ fontSize: "1.2rem", color: bookData.color || "#6366f1" }}>←</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allLessons.length === 0 && !loading && (
          <div style={{ textAlign: "center", padding: "40px 20px", background: "#fff", borderRadius: 20 }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>📚</div>
            <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>لا توجد دروس متاحة حالياً</p>
          </div>
        )}
      </div>
    </main>
  );
}
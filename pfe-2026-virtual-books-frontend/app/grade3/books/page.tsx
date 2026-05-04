"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BOOKS_3EME_ANNEE } from "@/data/3eme/books3";
import { getUser, authFetch, API } from "@/lib/auth";
import BookCard3 from "@/components/BookCard3";
import "./books3.css";

interface Book {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  colorBorder: string;
  colorDark: string;
  progress: number;
  totalLessons: number;
  completedLessons: number;
  totalChapters: number;
  grade: number;
  soundText: string;
  category: string;
  language: "ar" | "fr";
}

export default function Books3Page() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("الكل");

  useEffect(() => {
    async function fetchBooks() {
      try {
        const user = getUser();
        if (!user) { router.push("/login"); return; }
        const studentId = user?.childStudentId;
        if (!studentId) {
          setBooks(BOOKS_3EME_ANNEE as any);
          setLoading(false);
          router.push("/dashboard/parent");
          return;
        }

        const res = await authFetch(`${API}/child/${studentId}/books`);
        const apiData = await res.json();
        
        const source = apiData && Array.isArray(apiData) ? apiData : [];
        const merged = BOOKS_3EME_ANNEE.map(staticBook => {
          const realBook = source.find(b => b.slug === staticBook.slug);
          const progress = realBook ? realBook.completionRate : staticBook.progress;
          return {
            ...staticBook,
            progress,
            completedLessons: Math.floor((progress / 100) * staticBook.totalLessons),
            colorBorder: staticBook.colorBorder || "#BFDBFE",
            colorDark: staticBook.colorDark || "#1E40AF",
            totalChapters: staticBook.totalChapters || Math.ceil(staticBook.totalLessons / 4),
            category: staticBook.category || "لغة عربية",
            language: staticBook.language || "ar",
          };
        });

        setBooks(merged as any);
      } catch (err) {
        console.error(err);
        setBooks(BOOKS_3EME_ANNEE as any);
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
  }, []);

  const totalDone = books.reduce((a, b) => a + (b.completedLessons || 0), 0);
  const totalAll = books.reduce((a, b) => a + b.totalLessons, 0);
  const globalPct = totalAll > 0 ? Math.round((totalDone / totalAll) * 100) : 0;
  const totalChapters = books.reduce((a, b) => a + (b.totalChapters || 0), 0);

  const filters = ["الكل", "لغة عربية", "رياضيات وعلوم", "تمارين", "Français"];

  const filtered =
    activeFilter === "الكل"
      ? books
      : books.filter((b) => b.category === activeFilter);

  if (loading) {
    return (
      <main className="books3-page">
        <div className="page3-container">
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 20, animation: "spin 1s linear infinite" }}>📚</div>
            <p style={{ fontFamily: "Nunito,sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "#7C3AED" }}>جاري تحميل الكتب...</p>
          </div>
          <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
        </div>
      </main>
    );
  }

  return (
    <main className="books3-page">
      <button onClick={() => router.back()} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
      <div className="page3-container">

        {/* Header */}
        <header className="page3-header">
          <div className="page3-header-text">
            <div className="grade3-tag">🎒 السنة الثالثة</div>
            <h1>كتبي للسنة الثالثة</h1>
            <p>اختر المادة التي تريد مراجعتها أو مواصلتها</p>
          </div>

          <div className="stats-widgets">
            <div className="stat-widget">
              <span className="stat-widget-num">{globalPct}%</span>
              <span className="stat-widget-label">تقدمي</span>
            </div>
            <div className="stat-widget">
              <span className="stat-widget-num">{totalDone}</span>
              <span className="stat-widget-label">درس مكتمل</span>
            </div>
            <div className="stat-widget">
              <span className="stat-widget-num">{totalChapters}</span>
              <span className="stat-widget-label">فصول</span>
            </div>
          </div>
        </header>

        {/* Filter bar */}
        <div className="filter-bar">
          <span className="filter-label">تصفية حسب المادة</span>
          <div className="filter-tabs">
            {filters.map((f) => (
              <button
                key={f}
                className={`filter-tab ${activeFilter === f ? "active" : ""}`}
                onClick={() => setActiveFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="cards3-grid">
          {filtered.map((book, i) => (
            <BookCard3 key={book.id} book={book} index={i} />
          ))}
        </div>
      </div>
    </main>
  );
}

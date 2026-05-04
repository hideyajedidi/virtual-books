"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BOOKS_2EME_ANNEE } from "@/data/2eme/books2";
import { getUser, authFetch, API } from "@/lib/auth";
import BookCard2 from "@/components/BookCard2";
import "./books2.css";

interface Book {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  shadow: string;
  badge?: string;
  progress: number;
  totalLessons: number;
  grade: number;
  soundText: string;
}

export default function Books2Page() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBooks() {
      try {
        const user = getUser();
        if (!user) { router.push("/login"); return; }
        
        // Fetch real progress
        const studentId = user?.childStudentId;
        if (!studentId) {
          setBooks(BOOKS_2EME_ANNEE);
          setLoading(false);
          return;
        }

        const res = await authFetch(`${API}/child/${studentId}/books`);
        const data = await res.json();
        
        if (Array.isArray(data)) {
          const merged = BOOKS_2EME_ANNEE.map(staticBook => {
            const realBook = data.find(b => b.slug === staticBook.slug);
            return realBook ? { ...staticBook, progress: realBook.completionRate } : staticBook;
          });
          setBooks(merged);
        } else {
          setBooks(BOOKS_2EME_ANNEE);
        }
      } catch (err) {
        setBooks(BOOKS_2EME_ANNEE);
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchBooks();
  }, []);

  if (loading) {
    return (
      <main className="books-page">
        <div className="page-container">
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "3rem", marginBottom: 20 }}>📚</div>
            <p>جاري تحميل الكتب...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="books-page">
      <button onClick={() => router.back()} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
      {["🌟", "🎈", "🌈", "🎉", "⭐", "🦋"].map((d, i) => (
        <span key={i} className={`deco deco-${i + 1}`}>
          {d}
        </span>
      ))}

      <div className="page-container">
        <header className="page-header">
          <span className="mascot">🐯</span>
          <h1>اختر كتابك!</h1>
          <p>أي كتاب تريد أن تتعلم اليوم؟</p>
          <div className="stars-row">
            {["⭐", "⭐", "⭐", "⭐", "⭐"].map((s, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.2}s` }}>
                {s}
              </span>
            ))}
          </div>
        </header>

        <div className="grade-pill">السنة الثانية 🎒</div>

        <div className="cards-grid">
          {books.map((book, i) => (
            <BookCard2 key={book.id} book={book} index={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
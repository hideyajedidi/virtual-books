"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BOOKS_1ERE_ANNEE } from "@/data/1ere/books";
import { getUser, authFetch, API } from "@/lib/auth";
import BookCard from "@/components/BookCard";
import "./books.css";

// Generate random stars
function generateStars(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 4,
  }));
}


const FLOATIES = [
  { emoji: "🌟", top: "15%", right: "12%", delay: "0s", duration: "5s" },
  { emoji: "💫", top: "25%", left: "8%", delay: "1s", duration: "6s" },
  { emoji: "🌙", top: "55%", right: "6%", delay: "0.5s", duration: "7s" },
  { emoji: "⭐", top: "70%", left: "10%", delay: "2s", duration: "4s" },
  { emoji: "🎈", top: "40%", left: "5%", delay: "1.5s", duration: "8s" },
  { emoji: "🦋", top: "80%", right: "15%", delay: "0.8s", duration: "6s" },
  { emoji: "🌈", top: "10%", left: "40%", delay: "3s", duration: "9s" },
];

export default function BooksPage() {
  const router = useRouter();
  const [stars, setStars] = useState<{ id: number, x: number, y: number, size: number, duration: number, delay: number }[]>([]);
  const [books, setBooks] = useState(BOOKS_1ERE_ANNEE);

  useEffect(() => {
    const user = getUser();
    if (!user) { router.push("/login"); return; }

    setStars(generateStars(80));
    
    // Fetch real progress
    const studentId = user?.childStudentId;
    if (studentId) {
      authFetch(`${API}/child/${studentId}/books`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setBooks(prev => prev.map(staticBook => {
              const realBook = data.find(b => b.slug === staticBook.slug);
              return realBook ? { ...staticBook, progress: realBook.completionRate } : staticBook;
            }));
          }
        })
        .catch(err => console.error("Failed to fetch real progress:", err));
    }
  }, []);

  return (
    <main className="books-page">
      <button onClick={() => router.back()} style={{ position:"fixed", top:16, right:16, zIndex:999, background:"#7C3AED", color:"white", border:"none", borderRadius:"12px", padding:"8px 18px", fontSize:"1.1rem", cursor:"pointer", fontWeight:700, boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
      {/* Sky */}
      <div className="sky-bg" />

      {/* Stars field */}
      <div className="stars-field">
        {stars.map((s) => (
          <div
            key={s.id}
            className="star-dot"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              animationDuration: `${s.duration}s`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Moon */}
      <div className="moon">🌕</div>

      {/* Floating elements */}
      {FLOATIES.map((f, i) => (
        <div
          key={i}
          className="floaty"
          style={{
            top: f.top,
            left: f.left,
            right: f.right,
            animationDelay: f.delay,
            animationDuration: f.duration,
          }}
        >
          {f.emoji}
        </div>
      ))}

      {/* Ground hills */}
      <div className="ground">
        <div className="hill hill-1" />
        <div className="hill hill-2" />
        <div className="hill hill-3" />
      </div>

      <div className="page-container">
        {/* Header */}
        <header className="page-header">
          <div className="mascot-wrap">
            <span className="mascot">🦉</span>
            <div className="mascot-bubble">اختر كتابك! 📚</div>
          </div>
          <h1>عالَم السنة الأولى</h1>
          <p>أيّ كتاب تريد أن تستكشف اليوم؟</p>
          <div className="stars-row">
            {["⭐", "🌟", "✨", "💫", "⭐"].map((s, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.25}s` }}>
                {s}
              </span>
            ))}
          </div>
        </header>

        {/* Grade pill */}
        <div style={{ textAlign: "center", marginBottom: 0 }}>
          <div className="grade-pill">🎒 السنة الأولى</div>
        </div>

        {/* Cards */}
        <div className="cards-grid">
          {books.map((book, i) => (
            <BookCard key={book.id} book={book} index={i} />
          ))}
        </div>
      </div>
    </main>
  );
}

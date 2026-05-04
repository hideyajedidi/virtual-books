"use client";

import { useParams, useRouter } from "next/navigation";
import { BOOKS_1ERE_ANNEE } from "@/data/1ere/books";

export default function LessonsPage() {
  const params = useParams();
  const router = useRouter();
  const book = BOOKS_1ERE_ANNEE.find((b) => b.slug === params.slug);

  if (!book) return <div style={{ padding: 40 }}>Livre introuvable</div>;

  const lessons = Array.from({ length: book.totalLessons }, (_, i) => ({
    id: i + 1,
    title: `الدرس ${i + 1}`,
    done: i < Math.floor((book.progress / 100) * book.totalLessons),
  }));

  return (
    <main style={{ fontFamily: '"Baloo Bhaijaan 2", cursive', direction: "rtl", minHeight: "100vh", background: book.colorLight, padding: "40px 20px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <button onClick={() => router.push("/books")}
          style={{ background: "none", border: `2.5px solid ${book.color}`, borderRadius: 999, padding: "8px 20px", fontFamily: '"Baloo Bhaijaan 2", cursive', fontSize: "1rem", fontWeight: 700, color: book.color, cursor: "pointer", marginBottom: 28 }}>
          ← العودة للكتب
        </button>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <span style={{ fontSize: "4rem" }}>{book.emoji}</span>
          <h1 style={{ fontSize: "2.2rem", fontWeight: 800, color: "#2d3748", margin: "8px 0 4px" }}>{book.title}</h1>
          <p style={{ color: "#6b7280" }}>{book.subtitle}</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {lessons.map((lesson) => (
            <div key={lesson.id}
              style={{ background: "#fff", borderRadius: 20, padding: "16px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", border: `2.5px solid ${lesson.done ? book.color : "#e5e7eb"}`, cursor: "pointer" }}>
              <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#2d3748" }}>{lesson.title}</span>
              <span style={{ fontSize: "1.4rem" }}>{lesson.done ? "✅" : "🔒"}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
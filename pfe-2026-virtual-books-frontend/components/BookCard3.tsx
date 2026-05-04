"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { speakText } from "@/lib/api";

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

interface BookCard3Props {
  book: Book;
  index: number;
}

export default function BookCard3({ book, index }: BookCard3Props) {
  const router = useRouter();
  const [selected, setSelected] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);

  const handleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundPlaying) return;

    setSoundPlaying(true);
    try {
      await speakText(book.soundText, book.language === "fr" ? "fr" : "ar");
    } catch (error) {
      console.error("TTS error:", error);
    } finally {
      setSoundPlaying(false);
    }
  };

  const handleSelect = () => {
    if (selected) return;
    setSelected(true);
    setTimeout(() => {
      router.push(`/grade3/books/${book.slug}/lessons`);
    }, 600);
  };

  const remaining = book.totalLessons - book.completedLessons;

  return (
    <div
      className={`book-card-3 ${selected ? "selected" : ""}`}
      style={
        {
          "--c3": book.color,
          "--c3-light": book.colorLight,
          "--c3-border": book.colorBorder,
          animationDelay: `${index * 0.08}s`,
        } as React.CSSProperties
      }
      onClick={handleSelect}
    >
      {/* Color stripe */}
      <div className="card3-stripe" />

      {/* Selected check */}
      <span className="card3-check">✓</span>

      <div className="card3-body">
        {/* Top */}
        <div className="card3-top">
          <div className="card3-icon">{book.emoji}</div>
          <div className="card3-right-meta">
            <span className="card3-category">{book.category}</span>
            <span className="card3-lang-badge">
              {book.language === "fr" ? "🇫🇷 FR" : "🇩🇿 AR"}
            </span>
          </div>
        </div>

        {/* Title */}
        <h2 className="card3-title">{book.title}</h2>
        <p className="card3-subtitle">{book.subtitle}</p>

        {/* Stats */}
        <div className="card3-stats">
          <div className="card3-stat-box">
            <span className="card3-stat-num" style={{ color: book.color }}>
              {book.completedLessons}
            </span>
            <span className="card3-stat-lbl">مكتمل</span>
          </div>
          <div className="card3-stat-box">
            <span className="card3-stat-num" style={{ color: "#94A3B8" }}>
              {remaining}
            </span>
            <span className="card3-stat-lbl">متبقي</span>
          </div>
          <div className="card3-stat-box">
            <span className="card3-stat-num" style={{ color: "#0F172A" }}>
              {book.totalChapters}
            </span>
            <span className="card3-stat-lbl">فصول</span>
          </div>
        </div>

        {/* Progress */}
        <div className="card3-progress-row">
          <div className="card3-track">
            <div
              className="card3-fill"
              style={{ width: `${book.progress}%` }}
            />
          </div>
          <span className="card3-pct">{book.progress}%</span>
        </div>

        {/* Actions */}
        <div className="card3-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className={`card3-sound ${soundPlaying ? "playing" : ""}`}
            onClick={handleSound}
            aria-label="استمع"
          >
            🔊
          </button>
          <button className="card3-btn" onClick={handleSelect}>
            {selected ? "⏳ جاري الفتح..." : "📖 ابدأ الدراسة"}
          </button>
        </div>
      </div>
    </div>
  );
}

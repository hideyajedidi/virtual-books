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
  shadow: string;
  badge?: string;
  progress: number;
  totalLessons: number;
  grade: number;
  soundText: string;
}

interface BookCard2Props {
  book: Book;
  index: number;
}

export default function BookCard2({ book, index }: BookCard2Props) {
  const router = useRouter();
  const [selected, setSelected] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);

  const handleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundPlaying) return;

    setSoundPlaying(true);
    try {
      await speakText(book.soundText, "ar");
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
      router.push(`/grade2/books/${book.slug}/lessons`);
    }, 900);
  };

  return (
    <div
      onClick={handleSelect}
      className={`book-card ${selected ? "selected" : ""}`}
      style={{
        "--card-color": book.color,
        "--card-light": book.colorLight,
        "--card-shadow": book.shadow,
        animationDelay: `${index * 0.12}s`,
      } as React.CSSProperties}
    >
      {book.badge && (
        <span className="badge" style={{ background: book.color }}>
          {book.badge}
        </span>
      )}

      <span className={`check-mark ${selected ? "visible" : ""}`}>✓</span>

      <span className={`card-emoji ${selected ? "spin" : ""}`}>
        {book.emoji}
      </span>

      <h2 className="card-title">{book.title}</h2>
      <p className="card-subtitle">{book.subtitle}</p>

      <div className="progress-wrap">
        <div
          className="progress-bar"
          style={{ width: `${book.progress}%`, background: book.color }}
        />
      </div>
      <p className="progress-label">
        📚 {book.totalLessons} دروس &nbsp;•&nbsp; {book.progress}% مكتمل
      </p>

      <div className="btn-row" onClick={(e) => e.stopPropagation()}>
        <button
          className={`btn-sound ${soundPlaying ? "playing" : ""}`}
          style={{ borderColor: book.color }}
          onClick={handleSound}
          aria-label="استمع لاسم الكتاب"
        >
          🔊
        </button>
        <button
          className="btn-choose"
          style={{ background: book.color }}
          onClick={handleSelect}
        >
          {selected ? "جاري الفتح... 🚀" : "اختر الكتاب!"}
        </button>
      </div>

      {selected && <div className="shimmer" />}
    </div>
  );
}

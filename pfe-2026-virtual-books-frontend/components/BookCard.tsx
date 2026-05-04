"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Book } from "@/data/1ere/books";
import { speakText } from "@/lib/api";

interface BookCardProps {
  book: Book;
  index: number;
}

// Map book to magical character
const CHARACTERS: Record<number, string> = {
  1: "🦁",
  2: "🐬",
  3: "🦊",
};

export default function BookCard({ book, index }: BookCardProps) {
  const router = useRouter();
  const [selected, setSelected] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);

  const handleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundPlaying) return;
    
    setSoundPlaying(true);
    try {
      // Try to use backend AI TTS, fallback to browser TTS
      await speakText(book.soundText);
    } catch (error) {
      console.error('TTS error:', error);
    } finally {
      // Reset after a reasonable time (browser TTS doesn't give us exact end time)
      setTimeout(() => setSoundPlaying(false), 3000);
    }
  };

  const handleSelect = () => {
    if (selected) return;
    setSelected(true);
    launchStars();
    setTimeout(() => {
      router.push(`/grade1/books/${book.slug}/lessons`);
    }, 900);
  };

  const launchStars = () => {
    if (typeof window === "undefined") return;
    const emojis = ["⭐", "✨", "💫", "🌟", "🎉"];
    const container = document.createElement("div");
    container.style.cssText =
      "position:fixed;inset:0;pointer-events:none;z-index:9999;";
    document.body.appendChild(container);

    for (let i = 0; i < 20; i++) {
      const el = document.createElement("div");
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position:absolute;
        left:${20 + Math.random() * 60}%;
        top:${20 + Math.random() * 40}%;
        font-size:${1.5 + Math.random() * 1.5}rem;
        animation:starBurst 1s ease-out forwards;
        animation-delay:${Math.random() * 0.3}s;
      `;
      container.appendChild(el);
    }

    const style = document.createElement("style");
    style.textContent = `
      @keyframes starBurst {
        0%   { transform: scale(0) translateY(0); opacity: 1; }
        60%  { transform: scale(1.4) translateY(-60px); opacity: 1; }
        100% { transform: scale(0.8) translateY(-120px); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    setTimeout(() => {
      container.remove();
      style.remove();
    }, 1500);
  };

  const character = CHARACTERS[book.id] || "🌟";

  return (
    <div
      className={`book-card ${selected ? "selected" : ""}`}
      style={
        {
          animationDelay: `${index * 0.15}s`,
        } as React.CSSProperties
      }
      onClick={handleSelect}
    >
      {/* Badge */}
      {book.badge && <span className="badge">{book.badge}</span>}

      {/* Check */}
      <span className={`check-mark ${selected ? "visible" : ""}`}>✓</span>

      {/* Character */}
      <span className={`card-character card-emoji ${selected ? "spin" : ""}`}>
        {character}
      </span>

      {/* Book emoji small */}
      <div style={{ fontSize: "1.4rem", marginBottom: 6, opacity: 0.9 }}>
        {book.emoji}
      </div>

      {/* Title */}
      <h2 className="card-title">{book.title}</h2>
      <p className="card-subtitle">{book.subtitle}</p>

      {/* Progress */}
      <div className="progress-wrap">
        <div
          className="progress-bar"
          style={{
            width: `${book.progress}%`,
            background: `var(--card-color)`,
          }}
        />
      </div>
      <p className="progress-label">
        📚 {book.totalLessons} دروس &nbsp;•&nbsp; {book.progress}% ✨
      </p>

      {/* Buttons */}
      <div className="btn-row" onClick={(e) => e.stopPropagation()}>
        <button
          className={`btn-sound ${soundPlaying ? "playing" : ""}`}
          onClick={handleSound}
          aria-label="استمع"
        >
          🔊
        </button>
        <button className="btn-choose" onClick={handleSelect}>
          {selected ? "🚀" : "اختر الكتاب!"}
        </button>
      </div>

      {selected && <div className="shimmer" />}
    </div>
  );
}
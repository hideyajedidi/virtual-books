// API service to connect frontend with backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function safeFetch(url: string, options?: RequestInit): Promise<any | null> {
  try {
    const res = await fetch(url, { cache: 'no-store', ...options });
    if (!res.ok) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.error(`Fetch error for ${url}:`, err);
    return null;
  }
}

export async function getBooks(grade: number) {
  return safeFetch(`${API_BASE_URL}/books?grade=${grade}`);
}

export async function getBook(slug: string) {
  return safeFetch(`${API_BASE_URL}/books/by-slug/${slug}`);
}

export async function getUnits(bookId: number) {
  return safeFetch(`${API_BASE_URL}/units/book/${bookId}`);
}

export async function getLessons(unitId: number) {
  return safeFetch(`${API_BASE_URL}/lessons/unit/${unitId}`);
}

export async function getContentBlocks(lessonId: number) {
  return safeFetch(`${API_BASE_URL}/content-blocks/lesson/${lessonId}`);
}

// TTS API  backend returns audio/mpeg binary stream
export async function generateSpeech(text: string, lang = 'ar'): Promise<Blob | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    });

    if (!res.ok) return null;

    const contentType = res.headers.get('content-type') ?? '';

    if (contentType.includes('audio') || contentType.includes('octet-stream')) {
      return await res.blob();
    }

    return null;
  } catch {
    return null;
  }
}

export function playAudioBlob(blob: Blob): Promise<void> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    audio.src = url;

    audio.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };

    audio.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };

    // Resume AudioContext if suspended (required after user gesture on some browsers)
    const tryPlay = () => {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          URL.revokeObjectURL(url);
          if (err.name === 'NotAllowedError') {
            // Autoplay blocked — silently fall through to browser TTS fallback
            resolve();
          } else {
            reject(err);
          }
        });
      }
    };

    // If an AudioContext exists and is suspended, resume it first
    if (typeof window !== 'undefined' && (window as any).AudioContext) {
      const ctx = new ((window as any).AudioContext || (window as any).webkitAudioContext)();
      if (ctx.state === 'suspended') {
        ctx.resume().then(tryPlay).catch(tryPlay);
      } else {
        ctx.close();
        tryPlay();
      }
    } else {
      tryPlay();
    }
  });
}

// Keep old playAudio for any existing callers
export function playAudio(audioUrl: string): HTMLAudioElement {
  const fullUrl = audioUrl.startsWith('http') ? audioUrl : `${API_BASE_URL}${audioUrl}`;
  const audio = new Audio(fullUrl);
  audio.play().catch(err => {
    if (err.name !== 'NotAllowedError') console.error('Audio play failed:', err);
  });
  return audio;
}

// Browser TTS fallback
function useBrowserTTS(text: string, lang = 'ar-SA'): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);

      // Try to find an Arabic voice
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find(v => v.lang.startsWith('ar'));
      if (arVoice) utter.voice = arVoice;

      utter.lang = lang;
      utter.rate = 0.9;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);

      // Fallback resolve if it takes too long
      setTimeout(resolve, 3000);
    } else {
      resolve();
    }
  });
}

// Main entry point used by all components
export async function speakText(text: string, lang = 'ar'): Promise<void> {
  try {
    const blob = await generateSpeech(text, lang);
    if (blob) {
      try {
        await playAudioBlob(blob);
        return;
      } catch (err: any) {
        // NotAllowedError means no user gesture yet — fall through to browser TTS
        if (err?.name !== 'NotAllowedError') console.error('playAudioBlob error:', err);
      }
    }
    await useBrowserTTS(text, lang === 'ar' ? 'ar-SA' : lang);
  } catch {
    // Last resort: browser TTS
    try { await useBrowserTTS(text); } catch { /* silent */ }
  }
}
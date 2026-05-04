"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { BOOKS_1ERE_ANNEE } from "@/data/1ere/books";
import { MATH_UNITS_META, MATH_LESSONS, MathItem } from "@/data/1ere/math1ere";
import { TAMARIN_UNITS_META, TAMARIN_LESSONS, TamarinItem } from "@/data/1ere/tamarin1ere";
import { getBook, getUnits, getLessons, getContentBlocks } from "@/lib/api";
import { getUser, authFetch, API } from "@/lib/auth";
import PowerPause from "@/components/PowerPause";
import ReadAloudWidget from "@/components/ReadAloudWidget";

interface ContentBlock {
    id: number;
    type: string;
    text?: string;
    text2?: string;
    image?: string;
    items?: any[];
    choices?: string[];
    answer?: string;
    question?: string; // For quiz, match, syllable, order exercises
    wordPart?: string; // For syllable exercises
    syllables?: string[]; // For syllable exercises
    pairs?: { left: string; right: string }[]; // For match exercises
    words?: string[]; // For order exercises
    correctOrder?: string; // For order exercises
    orderIndex: number;
}

interface Lesson {
    id: number;
    lessonId: string;
    title: string;
    letter?: string;
    icon?: string;
    image?: string;
    orderIndex: number;
    contentBlocks?: ContentBlock[];
}

interface Unit {
    id: number;
    unitId: string;
    title: string;
    emoji?: string;
    color?: string;
    bg?: string;
    orderIndex: number;
    lessons: Lesson[];
}

// Parse "u3-l2" or "m1-l1" or "t2-l3" -> {uIdx:2, lIdx:0}
// Also handle numeric lesson IDs from backend
function parseId(id: string) {
    // Try the original format first
    const m = (id || "").match(/[umt](\d+)-l(\d+)/);
    if (m) {
        return { uIdx: +m[1] - 1, lIdx: +m[2] - 1 };
    }
    // If id is numeric, we need to find which unit and lesson it belongs to
    // This will be handled by the component using lessonId directly
    return { uIdx: 0, lIdx: 0 };
}

function colorH(text: string) {
    return text.split(/([\u064B-\u0652\u0670])/).map((p, i) =>
        /[\u064B-\u0652\u0670]/.test(p)
            ? <span key={i} style={{ color: "#e53e3e", fontWeight: 900 }}>{p}</span>
            : p
    );
}

async function speak(text: string) {
    try {
        const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, lang: "ar" }),
        });
        if (!res.ok) return;
        const blob = await res.blob();
        if (blob.size > 500) {
            const url = URL.createObjectURL(blob);
            const audio = new Audio(url);
            audio.onended = () => URL.revokeObjectURL(url);
            audio.play().catch(() => { });
        }
    } catch { }
}

export default function LessonPlayerPage() {
    const params = useParams();
    const router = useRouter();
    const slug = params?.slug as string;
    const lessonId = params?.lessonId as string;

    const book = BOOKS_1ERE_ANNEE.find((b) => b.slug === slug);
    const bookColor = book?.color ?? "#6366f1";

    const { uIdx: initU, lIdx: initL } = parseId(lessonId);

    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const awardedRef = useRef(new Set<string>());
    const [uIdx, setUIdx] = useState(-1); // Start at -1 to prevent premature render
    const [lIdx, setLIdx] = useState(-1); // Start at -1 to prevent premature render
    const [iIdx, setIIdx] = useState(0);
    const [doneSet, setDoneSet] = useState<Set<string>>(new Set());
    const [confetti, setConfetti] = useState(false);
    const [stars, setStars] = useState(0);
    const [starAnim, setStarAnim] = useState(false);
    const [lessonFound, setLessonFound] = useState(false); // Track if we've already found the lesson

    // Fetch data from backend
    useEffect(() => {
        async function fetchData() {
            if (slug !== "qiraa" && slug !== "tamarin" && slug !== "riadiyat") return; // Allow math

            try {
                setLoading(true);
                const bookRes = await getBook(slug);
                if (bookRes) {
                    const unitsRes = await getUnits(bookRes.id);
                    if (unitsRes && Array.isArray(unitsRes)) {
                        // Fetch lessons and content blocks for each unit
                        const unitsWithLessons = await Promise.all(
                            unitsRes.map(async (unit: any) => {
                                const lessonsRes = await getLessons(unit.id);
                                const lessonsWithContent = await Promise.all(
                                    (lessonsRes || []).map(async (lesson: any) => {
                                        const contentRes = await getContentBlocks(lesson.id);
                                        return {
                                            ...lesson,
                                            contentBlocks: contentRes || [],
                                        };
                                    })
                                );
                                return {
                                    ...unit,
                                    lessons: lessonsWithContent,
                                };
                            })
                        );
                        const cleanUnits = unitsWithLessons.filter((u: any) => /[\u0600-\u06FF]/.test(u.title));
                        setUnits(cleanUnits);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch lesson data:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [slug]);

    useEffect(() => {
        const saved = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
        setStars(isNaN(saved) ? 0 : saved);
    }, []);

    // Update indices when units load
    useEffect(() => {
        if (units.length === 0) return;

        const lessonNumericId = parseInt(lessonId, 10);
        if (!isNaN(lessonNumericId)) {
            for (let u = 0; u < units.length; u++) {
                const lessonIndex = units[u].lessons?.findIndex(l => l.id === lessonNumericId);
                if (lessonIndex !== undefined && lessonIndex !== -1) {
                    setUIdx(u);
                    setLIdx(lessonIndex);
                    return;
                }
            }
        }
    }, [units.length, lessonId]);


    const unit = units[uIdx];
    const lesson = unit?.lessons?.[lIdx];
    const items = lesson?.contentBlocks ?? [];
    const item = items[iIdx];
    const itemKey = `${uIdx}-${lIdx}-${iIdx}`;
    const isDone = doneSet.has(itemKey);

    const markDone = useCallback(async () => {
        if (awardedRef.current.has(itemKey)) return;
        awardedRef.current.add(itemKey);

        const user = getUser();
        const studentId = user?.childStudentId;
        if (studentId && lesson && unit) {
            const unitTitle = `[${slug}] ${unit.title}`;
            // Save Session
            authFetch(`${API}/students/${studentId}/session`, {
                method: "POST",
                body: JSON.stringify({
                    unitTitle,
                    lessonTitle: lesson.title,
                    itemsCompleted: iIdx + 1,
                    totalItems: items.length,
                    starsEarned: 1,
                })
            }).catch(() => { });

            // If last item, save progress
            if (iIdx >= items.length - 1) {
                authFetch(`${API}/students/${studentId}/progress`, {
                    method: "POST",
                    body: JSON.stringify({
                        unitTitle,
                        lessonsCompleted: 1,
                        totalLessons: unit.lessons?.length || 1,
                    })
                }).catch(() => { });
            }
        }

        setStars((s) => {
            const next = s + 1;
            localStorage.setItem("vb_stars", String(next));
            return next;
        });

        setStarAnim(true);
        setTimeout(() => setStarAnim(false), 1200);

        setDoneSet((prev) => {
            const nextSet = new Set(prev);
            nextSet.add(itemKey);
            return nextSet;
        });
    }, [itemKey, lesson, unit, slug, iIdx, items.length]);

    const goNext = useCallback(() => {
        if (!isDone) markDone();
        if (iIdx < items.length - 1) { setIIdx((i) => i + 1); return; }
        if (lIdx < (unit?.lessons?.length ?? 1) - 1) { setLIdx((l) => l + 1); setIIdx(0); return; }
        if (uIdx < units.length - 1) { setUIdx((u) => u + 1); setLIdx(0); setIIdx(0); return; }
        setConfetti(true); setTimeout(() => setConfetti(false), 3000);
    }, [iIdx, lIdx, uIdx, items.length, unit, units.length, isDone, markDone]);

    const goPrev = useCallback(() => {
        if (iIdx > 0) { setIIdx((i) => i - 1); return; }
        if (lIdx > 0) { const pl = unit?.lessons?.[lIdx - 1]; setLIdx((l) => l - 1); setIIdx((pl?.contentBlocks?.length ?? 1) - 1); return; }
        if (uIdx > 0) { const pu = units[uIdx - 1]; const pl2 = pu?.lessons?.[(pu?.lessons?.length ?? 1) - 1]; setUIdx((u) => u - 1); setLIdx((pu?.lessons?.length ?? 1) - 1); setIIdx((pl2?.contentBlocks?.length ?? 1) - 1); }
    }, [iIdx, lIdx, uIdx, unit, units]);

    const isFirst = uIdx === 0 && lIdx === 0 && iIdx === 0;

    // Math book: render dedicated player
    if (slug === "riadiyat") {
        return <MathPlayer lessonId={lessonId} bookColor={bookColor} router={router} slug={slug} units={units} loading={loading} />;
    }

    // Tamarin book: render dedicated player
    if (slug === "tamarin") {
        return <TamarinPlayer lessonId={lessonId} bookColor={bookColor} router={router} slug={slug} />;
    }

    // Loading state
    if (loading) {
        return (
            <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
                <div style={{ textAlign: "center", color: "#fff" }}>
                    <div style={{ fontSize: "4rem", marginBottom: 20, animation: "pulse 1.5s ease-in-out infinite" }}>📚</div>
                    <p style={{ fontSize: "1.2rem", opacity: 0.8 }}>جاري تحميل الدرس...</p>
                    <style>{`@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
                </div>
            </main>
        );
    }

    // Other books: coming soon
    if (slug !== "qiraa") {
        return (
            <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f8fafc", direction: "rtl", fontFamily: "Amiri, serif" }}>
                <div style={{ fontSize: "4rem" }}>🚧</div>
                <h1 style={{ fontSize: "1.8rem", color: "#2d3748", marginTop: 16 }}>قريبًا!</h1>
                <p style={{ color: "#6b7280", marginTop: 8 }}>محتوى هذا الكتاب سيتوفر قريبًا</p>
                <button onClick={() => router.back()} style={{ marginTop: 24, padding: "10px 28px", borderRadius: 999, border: "none", background: bookColor, color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" }}>
                    ← رجوع
                </button>
            </main>
        );
    }

    if (!item) return null;

    const totalItems = units.flatMap((u: Unit) => u.lessons?.flatMap((l: Lesson) => l.contentBlocks ?? []) ?? []).length;
    const pct = Math.round(((doneSet.size) / Math.max(1, totalItems)) * 100);

    return (
        <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
            <button onClick={() => router.back()} style={{ position: "fixed", top: 16, right: 16, zIndex: 999, background: "#7C3AED", color: "white", border: "none", borderRadius: "12px", padding: "8px 18px", fontSize: "1.1rem", cursor: "pointer", fontWeight: 700, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>← Retour</button>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@700;800&family=Amiri:wght@400;700&display=swap');
        @keyframes bounce { from{transform:translateY(0)} to{transform:translateY(-12px)} }
        @keyframes starPop { 0%{transform:scale(0) translateY(0);opacity:1} 60%{transform:scale(1.6) translateY(-40px);opacity:1} 100%{transform:scale(1) translateY(-90px);opacity:0} }
        @keyframes starBadge { 0%{transform:scale(1)} 50%{transform:scale(1.35)} 100%{transform:scale(1)} }
      `}</style>

            {/* Star burst animation */}
            {starAnim && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998 }}>
                    {Array.from({ length: 10 }).map((_, i) => (
                        <span key={i} style={{ position: "absolute", left: `${20 + Math.random() * 60}%`, top: `${30 + Math.random() * 30}%`, fontSize: `${1.2 + Math.random()}rem`, animation: "starPop 1.1s ease forwards", animationDelay: `${i * 0.06}s` }}>⭐</span>
                    ))}
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#fbbf24", color: "#fff", borderRadius: 999, padding: "10px 28px", fontWeight: 800, fontSize: "1.3rem", fontFamily: '"Baloo Bhaijaan 2",sans-serif', boxShadow: "0 8px 24px rgba(251,191,36,0.6)", animation: "starBadge 0.5s ease" }}>
                        +1 ⭐
                    </div>
                </div>
            )}

            {/* Confetti */}
            {confetti && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
                    {["🎉", "⭐", "🌟", "✨", "🎊", "🏅", "🎈"].map((e, i) => (
                        <span key={i} style={{ position: "absolute", left: `${Math.random() * 95}%`, top: `${Math.random() * 80}%`, fontSize: "1.8rem", animation: "bounce 0.7s ease infinite alternate", animationDelay: `${i * 0.1}s` }}>{e}</span>
                    ))}
                </div>
            )}

            {/* Sticky header */}
            <div style={{ background: "rgba(0,0,0,0.25)", backdropFilter: "blur(10px)", padding: "14px 20px", position: "sticky", top: 0, zIndex: 100 }}>
                <div style={{ maxWidth: 700, margin: "0 auto" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                        <button onClick={() => router.push(`/grade1/books/${slug}/lessons`)}
                            style={{ padding: "7px 16px", borderRadius: 999, border: "2px solid rgba(255,255,255,0.4)", background: "rgba(255,255,255,0.12)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" }}>
                            ← رجوع
                        </button>
                        <div style={{ flex: 1 }}>
                            <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.78rem" }}>{unit.emoji} {unit.title}</div>
                            <div style={{ color: "#fff", fontWeight: 700, fontFamily: "Amiri, serif", fontSize: "1rem" }}>{lesson.title}</div>
                        </div>
                        <button onClick={async () => {
                            setIIdx(0);
                            setLIdx(0);
                            setUIdx(0);
                            setDoneSet(new Set());
                            localStorage.removeItem("vb_stars");
                            localStorage.removeItem("vb_stickers");
                            setStars(0);
                            awardedRef.current.clear();
                            await new Promise(resolve => setTimeout(resolve, 200));
                            window.location.reload();
                        }}
                            style={{ padding: "7px 16px", borderRadius: 999, border: "2px solid rgba(255,255,255,0.4)", background: "rgba(239,68,68,0.2)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.9rem" }}>
                            🔄 إعادة
                        </button>
                        {/* Star count badge */}
                        <div style={{ display: "flex", alignItems: "center", gap: 5, background: "rgba(251,191,36,0.22)", border: "2px solid #fbbf24", borderRadius: 999, padding: "5px 14px", animation: starAnim ? "starBadge 0.5s ease" : "none" }}>
                            <span style={{ fontSize: "1.2rem" }}>⭐</span>
                            <span style={{ color: "#fde68a", fontWeight: 800, fontSize: "1.1rem" }}>{stars}</span>
                        </div>
                    </div>
                    {/* Progress */}
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "rgba(255,255,255,0.75)", marginBottom: 4 }}>
                        <span>{iIdx + 1} / {items.length}</span><span>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: "rgba(255,255,255,0.25)", borderRadius: 999, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "#fff", borderRadius: 999, transition: "width 0.4s" }} />
                    </div>
                </div>
            </div>

            {/* Lesson tabs */}
            <div style={{ maxWidth: 700, margin: "0 auto", padding: "16px 16px 0" }}>
                <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                    {unit.lessons.map((les, li) => (
                        <button key={les.id} onClick={() => { setLIdx(li); setIIdx(0); }}
                            style={{ padding: "6px 14px", borderRadius: 999, border: "none", whiteSpace: "nowrap", background: li === lIdx ? bookColor : "rgba(255,255,255,0.2)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.8rem", boxShadow: li === lIdx ? "0 4px 12px rgba(0,0,0,0.2)" : "none" }}>
                            {li + 1}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: 700, margin: "0 auto", padding: "16px 16px 120px" }}>
                {item.type === "vocab" ? (
                    <div>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#10b981", color: "#fff", borderRadius: 999, padding: "6px 18px", fontWeight: 800, fontSize: "0.95rem", boxShadow: "0 2px 8px rgba(0,0,0,0.15)", marginBottom: 16 }}>🧩 الكلمات</span>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 14 }}>
                            {(item.items ?? []).map((v, i) => (
                                <VocabCard key={i} word={v.word} img={v.img} />
                            ))}
                        </div>
                        <div style={{ marginTop: 20, textAlign: "center" }}>
                            {!isDone
                                ? <button onClick={markDone} style={{ padding: "10px 28px", borderRadius: 999, border: "none", background: "#10b981", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" }}>✅ حفظت الكلمات!</button>
                                : <span style={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem" }}>✅ أحسنت!</span>
                            }
                        </div>
                    </div>
                ) : (
                    <TextCard item={item} bookColor={bookColor} isDone={isDone} onDone={markDone} isFirst={iIdx === 0} lessonImg={lesson?.image} blockIndex={slug === "qiraa" ? iIdx : undefined} slug={slug} />
                )}
            </div>

            {/* Bottom nav */}
            <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(10px)", padding: "14px 20px", borderTop: "1px solid rgba(0,0,0,0.1)", display: "flex", gap: 12, justifyContent: "center", alignItems: "center" }}>
                <button onClick={goPrev} disabled={isFirst}
                    style={{ padding: "11px 26px", borderRadius: 999, border: "2px solid #e5e7eb", background: "#fff", color: "#374151", fontWeight: 700, cursor: "pointer", fontSize: "1rem", opacity: isFirst ? 0.4 : 1 }}>
                    ← السابق
                </button>
                <div style={{ textAlign: "center", fontSize: "0.8rem", color: "#6b7280" }}>{iIdx + 1} / {items.length}</div>
                <button onClick={() => { if (!isDone) markDone(); goNext(); }}
                    style={{ padding: "11px 26px", borderRadius: 999, border: "none", background: `linear-gradient(135deg, ${bookColor}, #6366f1)`, color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}>
                    التالي →
                </button>
            </div>
            <PowerPause />
        </div>
    );
}

// Maps DB filenames (French names, wrong extensions, or renamed files) to actual files in /public/images/
const IMG_MAP: Record<string, string> = {
    // French → English
    "tableau.jpg": "blackboard.jpeg",
    "bureau.jpg": "desk.jpeg",
    "estrade.jpg": "bench.jpeg",
    "ordinateur.jpg": "computer.jpeg",
    "stylo.jpg": "pencil.jpeg",
    "drapeaux.jpg": "flags.jpeg",
    "trousse.jpg": "pens_in_pencil_case.jpeg",
    "drapeau.jpg": "flag_flying_high.jpeg",
    "cartable.jpg": "bag.jpeg",
    "chaise.jpg": "chair.jpeg",
    "ciseau.jpg": "scissors.jpeg",
    "coq.jpg": "rooster.jpeg",
    "couloir.jpg": "corridor.jpeg",
    "dindon.jpg": "turkey_rooster.jpeg",
    "escalier.jpg": "stairs.jpeg",
    "galerie.jpg": "school_corridor.jpeg",
    "gomme.jpg": "eraser.jpeg",
    "passage.jpg": "crosswalk.jpeg",
    "tablier.jpg": "red_ink.jpeg",
    "toupie.jpg": "spinning_top.jpeg",
    // English names with different disk names
    "tarbush.jpg": "tarboosh.jpeg",
    "apples.jpg": "apple.jpeg",
    "aquarium.jpg": "fish_tank.jpeg",
    "archery.jpg": "archery_sport.jpeg",
    "bouquet.jpg": "bouquet_of_flowers.jpeg",
    "bricks.jpg": "brick.webp",
    "brush_toothpaste.jpg": "brush_and_toothpaste.jpeg",
    "brushing_teeth.jpg": "brush_and_toothpaste.jpeg",
    "carrots.jpg": "carrot.jpeg",
    "chechia.jpg": "tarboosh.jpeg",
    "children_crosswalk.jpg": "crosswalk.jpeg",
    "children_flag.jpg": "children_around_flag.jpeg",
    "corn.jpg": "grain.webp",
    "cotton.jpg": "cotton_ball.jpeg",
    "dalal_pens.jpg": "pens_in_pencil_case.jpeg",
    "decorated_carpets.jpg": "embroidered_carpet.jpeg",
    "digital_classroom.jpg": "digital_board.jpeg",
    "dove.jpg": "pigeon.jpeg",
    "electric_plane.jpg": "electric_saw.jpeg",
    "engraved_stone.jpg": "carved_stones.jpeg",
    "exhibition.jpg": "art_exhibition.jpeg",
    "fireplace.jpg": "stove.jpeg",
    "fishing_rod.jpg": "hunting_reed.jpeg",
    "flavored_sugar.jpg": "perfumed_sugar.jpeg",
    "flower.jpg": "rose.jpeg",
    "flower_pot.jpg": "rose.jpeg",
    "fork.jpg": "pitchfork.jpeg",
    "fountain.jpg": "marble_fountain.jpeg",
    "garden_turkey.jpg": "turkey_rooster.jpeg",
    "horse_stable.jpg": "horse_track.jpeg",
    "kids_computer.jpg": "computer.jpeg",
    "lantern_hanging.jpg": "hanging_lantern.jpeg",
    "pruning_shears.jpg": "trimming_scissors.jpeg",
    "rubber_boots.jpg": "rubber_shoes.jpeg",
    "rug.jpg": "carpet.jpeg",
    "saluting_flag.jpg": "flag_flying_high.jpeg",
    "shade.jpg": "shadow.webp",
    "silver_candlestick.jpg": "silver_candelabra.jpeg",
    "snail_shell.jpg": "shell.webp",
    "snails.jpg": "shell.webp",
    "spring_harvest.jpg": "spring_fruits.jpeg",
    "stories.jpg": "amazing_stories.jpeg",
    "stretcher.jpg": "screen.jpeg",
    "tablet.jpg": "screen.jpeg",
    "three_hens.jpg": "three_chickens.webp",
    "towel.jpg": "clean_towel.jpeg",
    "white_daisy.jpg": "white_chamomile.jpeg",
    "wool_scarf.jpg": "wool_shawl.jpeg",
    // Scene/character images mapped to closest available
    "bee_queen.jpg": "drone_bee.jpeg",
    "bouthayna_hens.jpg": "three_chickens.webp",
    "car.jpg": "racing_car.jpeg",
    "chisel.jpg": "carved_stones.jpeg",
    "chokri_engraving.jpg": "engraved.jpeg",
    "clay_jar.jpg": "jar.jpeg",
    "closet.jpg": "cupboard.jpeg",
    "dhikra_fly.jpg": "fly.webp",
    "grandfather_fireplace.jpg": "stove.jpeg",
    "hoe.jpg": "pitchfork.jpeg",
    "manager_desk_roses.jpg": "bouquet_of_flowers.jpeg",
    "maram_writing.jpg": "notebook.jpeg",
    "mom_reading.jpg": "reading_book.jpeg",
    "pine_tree.jpg": "pine_cone.jpeg",
    "pond.jpg": "stream.jpeg",
    "porcupine.jpg": "hedgehog.jpeg",
    "rainy_season.jpg": "storm.webp",
    "rami_playing.jpg": "racing_car.jpeg",
    "room_organized.jpg": "cupboard.jpeg",
    "sms.jpg": "short_letter.jpeg",
    "soussan_story.jpg": "amazing_stories.jpeg",
    "sparrows_window.jpg": "open_window.jpeg",
    "trainer_leopard.jpg": "lion.jpeg",
    "vegetable_farm.jpg": "green_farm.jpeg",
    "zafir_shadows.jpg": "shadow.webp",
};

function resolveImg(img: string, slug?: string): string {
    // For qiraa book, check the lessons folder first
    if (slug === "qiraa") {
        return `/grade1/books/qiraa/lessons/${img}`;
    }
    // Direct map lookup first
    if (IMG_MAP[img]) return `/images/${IMG_MAP[img]}`;
    // Try swapping .jpg -> .jpeg for any unmapped file
    if (img.endsWith(".jpg")) return `/images/${img.slice(0, -4)}.jpeg`;
    return `/images/${img}`;
}

function VocabCard({ word, img }: { word: string; img?: string | null }) {
    const [rev, setRev] = useState(false);
    const src = img ? resolveImg(img) : null;
    return (
        <div style={{ borderRadius: 16, border: `2px solid ${rev ? "#10b981" : "#e5e7eb"}`, background: rev ? "#f0fdf4" : "#fff", transition: "all 0.2s", boxShadow: "0 2px 10px rgba(0,0,0,0.07)", transform: rev ? "scale(1.03)" : "scale(1)" }}>
            <div onClick={() => { setRev(true); speak(word); }}
                style={{ position: "relative", paddingBottom: "75%", background: "#f8fafc", cursor: "pointer", borderRadius: "14px 14px 0 0", overflow: "hidden" }}>
                {src ? (
                    <img src={src} alt={word}
                        onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/200x150/e2e8f0/64748b?text=${encodeURIComponent(word.slice(0, 4))}`; }}
                        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
                ) : (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem", background: "#e2e8f0", pointerEvents: "none" }}>📚</div>
                )}
                {!rev && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", pointerEvents: "none" }}>👁️</div>}
            </div>
            <div style={{ padding: "8px 6px", textAlign: "center" }}>
                {rev ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                        <span style={{ fontFamily: "Amiri, serif", fontSize: "1.5rem", fontWeight: 700, color: "#065f46", direction: "rtl" }}>{word}</span>
                        <button
                            onClick={(e) => { console.log("BTN CLICKED:", word); e.stopPropagation(); speak(word); }}
                            style={{ padding: "4px 10px", borderRadius: 999, border: "none", background: "#10b981", color: "#fff", cursor: "pointer", fontSize: "1rem", lineHeight: 1, position: "relative", zIndex: 10 }}>
                            🔊
                        </button>
                    </div>
                ) : (
                    <span style={{ fontSize: "0.78rem", color: "#9ca3af" }}>انقر لكشف الكلمة</span>
                )}
            </div>
        </div>
    );
}

// Returns the main lesson image path for القراءة blocks
function getQiraaImage(lessonImage: string | undefined): string {
    if (!lessonImage) return "";
    return `/grade1/books/qiraa/lessons/${lessonImage}`;
}

// Returns candidate image path for أتدرب blocks, with fallback chain via onError
function getAtadrabImage(lessonImage: string | undefined, blockIndex: number): string {
    if (!lessonImage) return "";
    const match = lessonImage.match(/page(\d+)/i);
    if (!match) return "";
    const basePage = parseInt(match[1]);
    return `/grade1/books/qiraa/lessons/page${basePage}_img${blockIndex + 1}.jpeg`;
}

function TextCard({ item, bookColor, isDone, onDone, isFirst, lessonImg, blockIndex, slug }: {
    item: { type: string; text?: string; text2?: string; img?: string };
    bookColor: string; isDone: boolean; onDone: () => void; isFirst: boolean; lessonImg?: string; blockIndex?: number; slug?: string;
}) {
    const [showAI, setShowAI] = useState(false);
    const label = item.type === "reading" ? "📖 القراءة" : item.type === "poem" ? "🎵 محفوظات" : "✏️ أتدرب";
    const bg = item.type === "reading" ? "#3b82f6" : item.type === "poem" ? "#8b5cf6" : "#f97316";
    const text = item.text ?? "";
    const img = item.img ? resolveImg(item.img, slug) : null;

    const isQiraa = blockIndex !== undefined;
    const isReading = item.type === "reading";
    const isExercise = item.type === "exercise";

    // القراءة: show main lesson image above text
    const qiraaImg = isQiraa && isReading ? getQiraaImage(lessonImg) : "";
    // أتدرب: show page-numbered image beside text only when item has no img
    const atadrabImg = isQiraa && isExercise && !img ? getAtadrabImage(lessonImg, blockIndex!) : "";

    return (
        <div style={{ background: "#fff", borderRadius: 28, boxShadow: "0 4px 24px rgba(0,0,0,0.07)", border: "1.5px solid #f1f5f9", overflow: "hidden" }}>
            {/* القراءة: main lesson image above text */}
            {qiraaImg && (
                <img src={qiraaImg} alt=""
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    style={{ width: "100%", maxHeight: 220, objectFit: "contain", display: "block", background: "#f8fafc" }} />
            )}
            {/* Fallback cover on first block for non-qiraa or poem */}
            {!qiraaImg && isFirst && lessonImg && (
                <img src={lessonImg} alt="" style={{ width: "100%", maxHeight: 200, objectFit: "cover" }}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            )}
            <div style={{ padding: "20px 22px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: bg, color: "#fff", borderRadius: 999, padding: "6px 18px", fontWeight: 800, fontSize: "0.95rem", marginBottom: 14, boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>{label}</span>

                {/* أتدرب: image left + text right */}
                {(atadrabImg || (isExercise && img)) ? (
                    <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 16 }}>
                        {(atadrabImg || img) && (
                            <img src={atadrabImg || img!}
                                onError={(e) => {
                                    const el = e.target as HTMLImageElement;
                                    if (atadrabImg) {
                                        const m = el.src.match(/_img(\d+)\.jpeg$/);
                                        if (m && parseInt(m[1]) < 6) {
                                            el.src = el.src.replace(/_img(\d+)\.jpeg$/, `_img${parseInt(m[1]) + 1}.jpeg`);
                                        } else { el.style.display = "none"; }
                                    } else { el.style.display = "none"; }
                                }}
                                style={{ width: 130, flexShrink: 0, borderRadius: 12, objectFit: "contain", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }} />
                        )}
                        <div style={{ flex: 1 }}>
                            <div style={{ background: "#fffbeb", borderBottom: "4px solid #fde68a", borderRadius: 18, padding: "18px 20px", direction: "rtl" }}>
                                {item.text2 ? (
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, fontFamily: "Amiri, serif", fontSize: "clamp(1.2rem,3.5vw,1.8rem)", lineHeight: 2, fontWeight: 700 }}>
                                        <span style={{ flex: 1, textAlign: "right" }}>{colorH(text)}</span>
                                        <span style={{ flex: 1, textAlign: "left" }}>{colorH(item.text2)}</span>
                                    </div>
                                ) : (
                                    <p style={{ fontFamily: "Amiri, serif", fontSize: "clamp(1.2rem,3.5vw,1.8rem)", lineHeight: 2, fontWeight: 700, margin: 0, textAlign: "right" }}>{colorH(text)}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div style={{ background: "#fffbeb", borderBottom: "4px solid #fde68a", borderRadius: 18, padding: "18px 20px", marginBottom: 16, direction: "rtl" }}>
                        {item.text2 ? (
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, fontFamily: "Amiri, serif", fontSize: "clamp(1.4rem,4vw,2rem)", lineHeight: 2, fontWeight: 700 }}>
                                <span style={{ flex: 1, textAlign: "right" }}>{colorH(text)}</span>
                                <span style={{ flex: 1, textAlign: "left" }}>{colorH(item.text2)}</span>
                            </div>
                        ) : (
                            <p style={{ fontFamily: "Amiri, serif", fontSize: "clamp(1.4rem,4vw,2rem)", lineHeight: 2, fontWeight: 700, margin: 0, textAlign: "right" }}>{colorH(text)}</p>
                        )}
                    </div>
                )}

                {/* item.img (from DB) — shown below text for non-exercise blocks */}
                {img && !isExercise && (
                    <div style={{ marginBottom: 14, borderRadius: 16, overflow: "hidden", maxHeight: 200, display: "flex", justifyContent: "center", alignItems: "center", background: "#f8fafc" }}>
                        <img src={img} alt="" style={{ maxWidth: "100%", maxHeight: 200, objectFit: "contain" }}
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                    </div>
                )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                    <button onClick={() => speak(text)} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: bookColor, color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" }}>🔊 استمع</button>
                    {(item.type === "reading" || item.type === "poem") && (
                        <button onClick={() => setShowAI(!showAI)} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" }}>
                            {showAI ? "✖️ إغلاق" : "🎤 اختبر نطقك"}
                        </button>
                    )}
                </div>

                {showAI && (
                    <div style={{ marginTop: 20, animation: "fadeIn 0.3s ease" }}>
                        <ReadAloudWidget referenceText={text} onResult={(res) => { if(res.score >= 70) onDone(); }} />
                    </div>
                )}
            </div>
        </div>
    );
}

// SECTION COLORS
const SECTION_COLORS: Record<string, { bg: string; header: string; emoji: string }> = {
  'أَحْضِرُ':        { bg: '#F0FDF4', header: '#4CAF50', emoji: '🎒' },
  'أَكْتَشِفُ':      { bg: '#EFF6FF', header: '#2196F3', emoji: '🔍' },
  'أَتَدَرَّبُ':     { bg: '#FFF7ED', header: '#FF9800', emoji: '✏️' },
  'أُوَظِّفُ':       { bg: '#FAF5FF', header: '#9C27B0', emoji: '🎯' },
  'أُقَيِّمُ':       { bg: '#FFF1F2', header: '#F44336', emoji: '⭐' },
  'أُحْسِبُ ذَهْنِيًّا': { bg: '#F0FDFA', header: '#009688', emoji: '🧠' },
};
const SECTION_NAMES = Object.keys(SECTION_COLORS);
// Map activity index (0,1,2) to section name
function getSectionForIndex(idx: number): string {
  const sections = ['أَحْضِرُ', 'أَتَدَرَّبُ', 'أُوَظِّفُ'];
  return sections[idx] || 'أَتَدَرَّبُ';
}

function MathPlayer({ lessonId, bookColor, router, slug, units, loading }: { lessonId: string; bookColor: string; router: any; slug: string; units: Unit[]; loading: boolean }) {
    const [uIdx, setUIdx] = useState(0);
    const [lIdx, setLIdx] = useState(0);
    const [iIdx, setIIdx] = useState(0);
    const [stars, setStars] = useState(0);
    const [starAnim, setStarAnim] = useState(false);
    const [confetti, setConfetti] = useState(false);
    const [doneSet, setDoneSet] = useState<Set<string>>(new Set());
    const awardedRef = useRef(new Set<string>());

    useEffect(() => {
        const saved = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
        setStars(isNaN(saved) ? 0 : saved);
    }, []);

    useEffect(() => {
        if (units.length === 0) return;
        const lessonNumericId = parseInt(lessonId, 10);
        for (let u = 0; u < units.length; u++) {
            const lessonIndex = units[u].lessons?.findIndex((l: any) => l.id === lessonNumericId || l.lessonId === lessonId);
            if (lessonIndex !== undefined && lessonIndex !== -1) {
                setUIdx(u); setLIdx(lessonIndex); break;
            }
        }
    }, [units, lessonId]);

    const unit = units[uIdx];
    const lesson = unit?.lessons[lIdx];
    const items: any[] = (lesson?.contentBlocks || []).map((cb: any) => ({
        type: cb.type === 'quiz' ? 'quiz' : 'quiz',
        question: cb.question || cb.text || '',
        choices: cb.choices || [],
        answer: cb.answer || '',
        emoji: cb.text || '⭐',
        hint: cb.text2 || '',
        image: cb.image || '',
        display: cb.text || '',
    }));

    const item = items[iIdx];
    const itemKey = `math-${uIdx}-${lIdx}-${iIdx}`;
    const isDone = doneSet.has(itemKey);
    const sectionName = getSectionForIndex(iIdx);
    const sectionStyle = SECTION_COLORS[sectionName] || SECTION_COLORS['أَتَدَرَّبُ'];

    const markDone = useCallback(() => {
        if (awardedRef.current.has(itemKey)) return;
        awardedRef.current.add(itemKey);
        setStars((s) => { const next = s + 1; localStorage.setItem("vb_stars", String(next)); return next; });
        setStarAnim(true);
        setTimeout(() => setStarAnim(false), 1200);
        setDoneSet((prev) => { const n = new Set(prev); n.add(itemKey); return n; });
    }, [itemKey]);

    const goNext = useCallback(() => {
        markDone();
        if (iIdx < items.length - 1) { setIIdx(iIdx + 1); return; }
        if (lIdx < (unit?.lessons?.length ?? 1) - 1) { setLIdx(lIdx + 1); setIIdx(0); return; }
        if (uIdx < units.length - 1) { setUIdx(uIdx + 1); setLIdx(0); setIIdx(0); return; }
        setConfetti(true); setTimeout(() => setConfetti(false), 3000);
    }, [iIdx, lIdx, uIdx, items.length, unit, units.length, markDone]);

    const goPrev = useCallback(() => {
        if (iIdx > 0) { setIIdx(iIdx - 1); return; }
        if (lIdx > 0) { const pl = unit?.lessons[lIdx - 1]; setLIdx(lIdx - 1); setIIdx((pl?.contentBlocks?.length ?? 1) - 1); return; }
        if (uIdx > 0) { const pu = units[uIdx - 1]; const pl = pu.lessons[pu.lessons.length - 1]; setUIdx(uIdx - 1); setLIdx(pu.lessons.length - 1); setIIdx((pl?.contentBlocks?.length ?? 1) - 1); }
    }, [iIdx, lIdx, uIdx, unit, units]);

    if (loading) return (
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F0FDF4", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
            <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "5rem", animation: "pulse 1.5s ease-in-out infinite" }}>🔢</div>
                <p style={{ fontSize: "1.4rem", color: "#4CAF50", fontWeight: 700, marginTop: 16 }}>جاري تحميل الدرس...</p>
                <style>{`@keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }`}</style>
            </div>
        </main>
    );

    if (!item) return null;

    const unitNum = uIdx + 1;
    const lessonNum = lIdx + 1;

    return (
        <div style={{ minHeight: "100vh", background: "#F8FAFC", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
            <style>{`
                @keyframes bounce { from{transform:translateY(0)} to{transform:translateY(-10px)} }
                @keyframes starPop { 0%{transform:scale(0) translateY(0);opacity:1} 60%{transform:scale(1.6) translateY(-40px);opacity:1} 100%{transform:scale(1) translateY(-90px);opacity:0} }
                @keyframes starBadge { 0%{transform:scale(1)} 50%{transform:scale(1.35)} 100%{transform:scale(1)} }
                @keyframes fadeIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
                @keyframes correctPop { 0%{transform:scale(1)} 40%{transform:scale(1.08)} 100%{transform:scale(1)} }
                @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
            `}</style>

            {/* Star burst */}
            {starAnim && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998 }}>
                    {Array.from({ length: 12 }).map((_, i) => (
                        <span key={i} style={{ position: "absolute", left: `${15 + Math.random() * 70}%`, top: `${20 + Math.random() * 40}%`, fontSize: `${1.2 + Math.random()}rem`, animation: `starPop 1.1s ease forwards`, animationDelay: `${i * 0.06}s` }}>⭐</span>
                    ))}
                    <div style={{ position: "absolute", top: "45%", left: "50%", transform: "translate(-50%,-50%)", background: "#4CAF50", color: "#fff", borderRadius: 999, padding: "12px 32px", fontWeight: 900, fontSize: "1.5rem", boxShadow: "0 8px 24px rgba(76,175,80,0.5)", animation: "starBadge 0.5s ease" }}>
                        أحسنت! +1 ⭐
                    </div>
                </div>
            )}

            {/* Confetti */}
            {confetti && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
                    {["🎉", "⭐", "🌟", "✨", "🎊", "🏅", "🎈", "🔢", "➕"].map((e, i) => (
                        <span key={i} style={{ position: "absolute", left: `${Math.random() * 95}%`, top: `${Math.random() * 80}%`, fontSize: "2rem", animation: "bounce 0.7s ease infinite alternate", animationDelay: `${i * 0.1}s` }}>{e}</span>
                    ))}
                </div>
            )}

            {/* TOP HEADER BAR */}
            <div style={{ background: sectionStyle.header, padding: "0", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                {/* Breadcrumb */}
                <div style={{ background: "rgba(0,0,0,0.15)", padding: "6px 20px", display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", color: "rgba(255,255,255,0.9)" }}>
                    <button onClick={() => router.push(`/grade1/books/${slug}/lessons`)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.9)", cursor: "pointer", fontWeight: 700, fontSize: "0.85rem", padding: 0 }}>← الدروس</button>
                    <span>›</span>
                    <span>{unit?.emoji} الوحدة {unitNum}</span>
                    <span>›</span>
                    <span>الدرس {lessonNum}</span>
                    <span>›</span>
                    <span style={{ color: "#fff", fontWeight: 700 }}>{lesson?.title}</span>
                </div>
                {/* Main header */}
                <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.9rem", fontWeight: 600 }}>الوحدة {unitNum}: {unit?.title}</div>
                        <div style={{ color: "#fff", fontWeight: 900, fontSize: "1.2rem", marginTop: 2 }}>{lesson?.title}</div>
                    </div>
                    <button onClick={() => { setIIdx(0); setLIdx(0); setUIdx(0); setDoneSet(new Set()); localStorage.removeItem("vb_stars"); setStars(0); awardedRef.current.clear(); }}
                        style={{ padding: "8px 14px", borderRadius: 999, border: "2px solid rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1rem" }}>🔄</button>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.5)", borderRadius: 999, padding: "6px 16px" }}>
                        <span style={{ fontSize: "1.3rem" }}>⭐</span>
                        <span style={{ color: "#fff", fontWeight: 900, fontSize: "1.2rem" }}>{stars}</span>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 16px 140px", animation: "fadeIn 0.4s ease" }}>

                {/* SECTION CARD */}
                <div style={{ background: "#fff", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.08)", border: `2px solid ${sectionStyle.header}20`, marginBottom: 20 }}>

                    {/* Section header bar */}
                    <div style={{ background: sectionStyle.header, padding: "14px 24px", display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: "1.8rem" }}>{sectionStyle.emoji}</span>
                        <span style={{ color: "#fff", fontWeight: 900, fontSize: "1.4rem", fontFamily: "Amiri, serif" }}>{sectionName}</span>
                        <div style={{ marginRight: "auto", background: "rgba(255,255,255,0.25)", borderRadius: 999, padding: "4px 14px", color: "#fff", fontWeight: 700, fontSize: "0.9rem" }}>
                            {iIdx + 1} / {items.length}
                        </div>
                    </div>

                    {/* Exercise content */}
                    <div style={{ padding: "28px 24px", background: sectionStyle.bg }}>
                        <MathQuizCard
                            item={item}
                            onCorrect={markDone}
                            isDone={isDone}
                            lessonId={lesson?.lessonId || lessonId}
                            sectionColor={sectionStyle.header}
                        />
                    </div>
                </div>

                {/* Progress dots */}
                <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 8 }}>
                    {items.map((_, i) => {
                        const k = `math-${uIdx}-${lIdx}-${i}`;
                        const done = doneSet.has(k);
                        const active = i === iIdx;
                        const sec = SECTION_COLORS[getSectionForIndex(i)] || SECTION_COLORS['أَتَدَرَّبُ'];
                        return (
                            <div key={i} onClick={() => setIIdx(i)} style={{
                                width: active ? 32 : 12, height: 12, borderRadius: 999,
                                background: done ? sec.header : active ? sec.header : "#CBD5E1",
                                opacity: active ? 1 : done ? 0.7 : 0.4,
                                cursor: "pointer", transition: "all 0.3s",
                                boxShadow: active ? `0 2px 8px ${sec.header}60` : "none"
                            }} />
                        );
                    })}
                </div>

                {/* Lesson progress bar */}
                <div style={{ marginTop: 20, background: "#E2E8F0", borderRadius: 999, height: 8, overflow: "hidden" }}>
                    <div style={{ height: "100%", background: `linear-gradient(90deg, ${sectionStyle.header}, ${sectionStyle.header}99)`, width: `${Math.round((doneSet.size / Math.max(1, items.length)) * 100)}%`, transition: "width 0.5s ease", borderRadius: 999 }} />
                </div>
                <div style={{ textAlign: "center", marginTop: 6, color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>
                    {doneSet.size} / {items.length} أنشطة مكتملة
                </div>
            </div>

            {/* BOTTOM NAV */}
            <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(12px)", padding: "14px 20px", borderTop: `3px solid ${sectionStyle.header}30`, display: "flex", gap: 12, justifyContent: "center", alignItems: "center", boxShadow: "0 -4px 20px rgba(0,0,0,0.08)" }}>
                <button onClick={goPrev} disabled={uIdx === 0 && lIdx === 0 && iIdx === 0}
                    style={{ padding: "14px 28px", borderRadius: 999, border: `2px solid ${sectionStyle.header}`, background: "#fff", color: sectionStyle.header, fontWeight: 800, cursor: "pointer", fontSize: "1rem", opacity: (uIdx === 0 && lIdx === 0 && iIdx === 0) ? 0.35 : 1, transition: "all 0.2s" }}>
                    ← الدرس السابق
                </button>
                <div style={{ color: "#94A3B8", fontWeight: 700, fontSize: "0.9rem", minWidth: 60, textAlign: "center" }}>
                    {iIdx + 1} / {items.length}
                </div>
                <button onClick={goNext}
                    style={{ padding: "14px 28px", borderRadius: 999, border: "none", background: sectionStyle.header, color: "#fff", fontWeight: 800, cursor: "pointer", fontSize: "1rem", boxShadow: `0 4px 16px ${sectionStyle.header}50`, transition: "all 0.2s" }}>
                    الدرس التالي →
                </button>
            </div>
            <PowerPause />
        </div>
    );
}


function MathNumberCard({ item, color }: { item: MathItem; color: string }) {
    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "40px 20px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.15)", border: `4px solid ${color}`, position: "relative" }}>
            <button onClick={() => speak(`${item.num} ${item.word || ''}`)} style={{ position: "absolute", top: 20, right: 20, padding: "8px 16px", borderRadius: 999, border: "none", background: color, color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1.2rem", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>🔊</button>
            <div style={{ fontSize: "7rem", fontWeight: 900, color: color, lineHeight: 1, marginBottom: 10 }}>{item.num}</div>
            <div style={{ fontSize: "3rem", fontWeight: 800, color: "#1e1b4b", fontFamily: "Amiri, serif", marginBottom: 20 }}>{item.word}</div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, fontSize: "2.5rem", marginBottom: 20 }}>
                {Array.from({ length: item.num ?? 0 }).map((_, i) => (
                    <span key={i} style={{ animation: `bounce 0.6s ease infinite alternate ${i * 0.1}s` }}>{item.emoji || "⭐"}</span>
                ))}
            </div>
            <p style={{ fontSize: "1.2rem", color: "#6b7280", fontWeight: 700 }}>{item.desc}</p>
        </div>
    );
}

function MathQuizCard({ item, onCorrect, isDone, lessonId, sectionColor }: { item: MathItem; onCorrect: () => void; isDone: boolean; lessonId: string; sectionColor?: string }) {
    const [selected, setSelected] = useState<number | string | null>(null);
    const [wrong, setWrong] = useState<number | string | null>(null);
    const startTimeRef = useRef(Date.now());

    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button onClick={() => speak(item.question || '')} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: sectionColor || "#3b82f6", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1.2rem", boxShadow: `0 4px 12px ${sectionColor || "#3b82f6"}40` }}>🔊</button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.question}</h3>
            </div>

            {item.image && (
                <div style={{ width: "100%", borderRadius: 24, overflow: "hidden", marginBottom: 24, boxShadow: "0 8px 24px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                    <img
                        src={`${process.env.NEXT_PUBLIC_BASE_URL || ''}${item.image}`}
                        alt="lesson scene"
                        style={{ width: "100%", height: "auto", display: "block", objectFit: "contain", maxHeight: 400 }}
                    />
                </div>
            )}

            {item.display && !item.image && (
                <div style={{ background: "#f8fafc", borderRadius: 24, padding: "20px", fontSize: "3.5rem", fontWeight: 900, textAlign: "center", color: "#6366f1", marginBottom: 30, letterSpacing: 5 }}>
                    {item.display}
                </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                {item.choices?.map((choice, i) => {
                    const isCorrect = choice === item.answer;
                    const isSelected = selected === choice;
                    const isWrong = wrong === choice;

                    let bg = "#f1f5f9";
                    let border = "2px solid #e2e8f0";
                    let color = "#475569";

                    if (isDone && isCorrect) { bg = "#dcfce7"; border = "2px solid #22c55e"; color = "#166534"; }
                    else if (isSelected && isCorrect) { bg = "#dcfce7"; border = "2px solid #22c55e"; color = "#166534"; }
                    else if (isWrong) { bg = "#fee2e2"; border = "2px solid #ef4444"; color = "#991b1b"; }

                    return (
                        <button
                            key={i}
                            disabled={isDone}
                            onClick={async () => {
                                const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);
                                if (isCorrect) {
                                    setSelected(choice);
                                    setWrong(null);
                                    onCorrect();
                                    speak("أحسنت! إجابة صحيحة");
                                } else {
                                    setWrong(choice);
                                    speak("حاول مرة أخرى");
                                    setTimeout(() => setWrong(null), 800);
                                }

                                // Record to backend
                                try {
                                    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/math-progress/answer`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            lessonId: lessonId || 'riadiyat-l1',
                                            correct: isCorrect,
                                            timeSpentSeconds: timeSpent
                                        })
                                    });
                                } catch (e) { console.error("Failed to record answer:", e); }
                            }}
                            style={{ padding: "18px", borderRadius: 20, border, background: bg, color, fontSize: "1.8rem", fontWeight: 800, cursor: isDone ? "default" : "pointer", transition: "all 0.2s", transform: isSelected ? "scale(0.98)" : isWrong ? "translateX(10px)" : "none" }}
                        >
                            {choice}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function MathShapeCard({ item }: { item: MathItem }) {
    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "40px 20px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", borderBottom: `8px solid ${item.shapeColor || "#6366f1"}`, position: "relative" }}>
            <button onClick={() => speak(`${item.shapeName || ''}. ${item.shapeDesc || ''}`)} style={{ position: "absolute", top: 20, right: 20, padding: "8px 16px", borderRadius: 999, border: "none", background: item.shapeColor || "#6366f1", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1.2rem", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>🔊</button>
            <div style={{ fontSize: "8rem", marginBottom: 20, display: "inline-block" }}>{item.shapeEmoji}</div>
            <h2 style={{ fontSize: "2.5rem", fontWeight: 900, color: "#1e1b4b", marginBottom: 16 }}>{item.shapeName}</h2>
            <div style={{ background: "#f8fafc", borderRadius: 20, padding: "20px", fontSize: "1.3rem", fontWeight: 700, color: "#475569", lineHeight: 1.6 }}>{item.shapeDesc}</div>
        </div>
    );
}

function MathCompareCard({ item, onDone, isDone }: { item: MathItem; onDone: () => void; isDone: boolean }) {
    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button onClick={() => speak(`${item.prompt || ''}. ${item.groupA || ''} و ${item.groupB || ''}`)} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: "#10b981", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "1.2rem", boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }}>🔊</button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.prompt}</h3>
            </div>
            <div style={{ display: "flex", gap: 20, marginBottom: 30 }}>
                <div style={{ flex: 1, background: "#fef3c7", borderRadius: 24, padding: "30px 10px", textAlign: "center", fontSize: "2.5rem", border: "3px dashed #f59e0b" }}>{item.groupA}</div>
                <div style={{ display: "flex", alignItems: "center", fontSize: "2rem" }}>🆚</div>
                <div style={{ flex: 1, background: "#e0f2fe", borderRadius: 24, padding: "30px 10px", textAlign: "center", fontSize: "2.5rem", border: "3px dashed #0284c7" }}>{item.groupB}</div>
            </div>
            {!isDone ? (
                <button onClick={onDone} style={{ display: "block", width: "100%", padding: "16px", borderRadius: 999, border: "none", background: "#10b981", color: "#fff", fontWeight: 800, fontSize: "1.2rem", cursor: "pointer" }}>رأيت الفرق! ✅</button>
            ) : (
                <div style={{ textAlign: "center", padding: "16px", background: "#dcfce7", borderRadius: 999, color: "#166534", fontWeight: 800, fontSize: "1.2rem", animation: "starBadge 0.5s ease" }}>
                    {item.answerText} ✨
                </div>
            )}
        </div>
    );
}

function TamarinPlayer({ lessonId, bookColor, router, slug }: { lessonId: string; bookColor: string; router: any; slug: string }) {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [uIdx, setUIdx] = useState(0);
    const [lIdx, setLIdx] = useState(0);

    const [iIdx, setIIdx] = useState(0);
    const [stars, setStars] = useState(0);
    const [starAnim, setStarAnim] = useState(false);
    const [confetti, setConfetti] = useState(false);
    const [doneSet, setDoneSet] = useState<Set<string>>(new Set());
    const awardedRef = useRef(new Set<string>());


    useEffect(() => {
        const saved = parseInt(localStorage.getItem("vb_stars") ?? "0", 10);
        setStars(isNaN(saved) ? 0 : saved);
    }, []);

    // Fetch data from backend
    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                const bookRes = await getBook(slug);
                if (bookRes) {
                    const unitsRes = await getUnits(bookRes.id);
                    if (unitsRes && Array.isArray(unitsRes)) {
                        const unitsWithLessons = await Promise.all(
                            unitsRes.map(async (unit: any) => {
                                const lessonsRes = await getLessons(unit.id);
                                const lessonsWithContent = await Promise.all(
                                    (lessonsRes || []).map(async (lesson: any) => {
                                        const contentRes = await getContentBlocks(lesson.id);
                                        return {
                                            ...lesson,
                                            contentBlocks: contentRes || [],
                                        };
                                    })
                                );
                                return {
                                    ...unit,
                                    lessons: lessonsWithContent,
                                };
                            })
                        );
                        const cleanUnits = unitsWithLessons.filter((u: any) => /[\u0600-\u06FF]/.test(u.title));
                        setUnits(cleanUnits);

                        // Find the lesson by ID
                        const lessonNumericId = parseInt(lessonId, 10);
                        if (!isNaN(lessonNumericId)) {
                            for (let u = 0; u < cleanUnits.length; u++) {
                                const lessonIndex = cleanUnits[u].lessons?.findIndex((l: any) => l.id === lessonNumericId);
                                if (lessonIndex !== undefined && lessonIndex !== -1) {
                                    setUIdx(u);
                                    setLIdx(lessonIndex);
                                    break;
                                }
                            }
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to fetch Tamarin lesson data:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [slug, lessonId]);

    const unit = units[uIdx];
    const lesson = unit?.lessons?.[lIdx];
    const items = lesson?.contentBlocks ?? [];
    const item = items[iIdx];
    const itemKey = `tamarin-${uIdx}-${lIdx}-${iIdx}`;
    const isDone = doneSet.has(itemKey);

    const markDone = useCallback(() => {
        if (awardedRef.current.has(itemKey)) return;
        awardedRef.current.add(itemKey);

        setStars((s) => {
            const next = s + 1;
            localStorage.setItem("vb_stars", String(next));
            return next;
        });

        setStarAnim(true);
        setTimeout(() => setStarAnim(false), 1200);

        setDoneSet((prev) => {
            const nextSet = new Set(prev);
            nextSet.add(itemKey);
            return nextSet;
        });
    }, [itemKey]);

    const goNext = useCallback(() => {
        markDone();
        if (iIdx < items.length - 1) { setIIdx(iIdx + 1); return; }
        if (lIdx < (unit?.lessons?.length ?? 1) - 1) { setLIdx(lIdx + 1); setIIdx(0); return; }
        if (uIdx < units.length - 1) { setUIdx(uIdx + 1); setLIdx(0); setIIdx(0); return; }
        setConfetti(true); setTimeout(() => setConfetti(false), 3000);
    }, [iIdx, lIdx, uIdx, items.length, unit, units.length, markDone]);

    const goPrev = useCallback(() => {
        if (iIdx > 0) { setIIdx(iIdx - 1); return; }
        if (lIdx > 0) { const pl = unit?.lessons?.[lIdx - 1]; setLIdx(lIdx - 1); setIIdx((pl?.contentBlocks?.length ?? 1) - 1); return; }
        if (uIdx > 0) { const pu = units[uIdx - 1]; const pl2 = pu?.lessons?.[(pu?.lessons?.length ?? 1) - 1]; setUIdx(uIdx - 1); setLIdx((pu?.lessons?.length ?? 1) - 1); setIIdx((pl2?.contentBlocks?.length ?? 1) - 1); }
    }, [iIdx, lIdx, uIdx, unit, units]);

    if (loading) {
        return (
            <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
                <div style={{ textAlign: "center", color: "#fff" }}>
                    <div style={{ fontSize: "4rem", marginBottom: 20, animation: "pulse 1.5s ease-in-out infinite" }}>📚</div>
                    <p style={{ fontSize: "1.2rem", opacity: 0.8 }}>جاري تحميل الدرس...</p>
                    <style>{`@keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }`}</style>
                </div>
            </main>
        );
    }

    if (!item) return null;

    return (
        <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)", direction: "rtl", fontFamily: '"Baloo Bhaijaan 2", sans-serif' }}>
            <style>{`
                @keyframes bounce { from{transform:translateY(0)} to{transform:translateY(-12px)} }
                @keyframes starPop { 0%{transform:scale(0) translateY(0);opacity:1} 60%{transform:scale(1.6) translateY(-40px);opacity:1} 100%{transform:scale(1) translateY(-90px);opacity:0} }
                @keyframes starBadge { 0%{transform:scale(1)} 50%{transform:scale(1.35)} 100%{transform:scale(1)} }
            `}</style>

            {/* Star burst animation */}
            {starAnim && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9998 }}>
                    {Array.from({ length: 10 }).map((_, i) => (
                        <span key={i} style={{ position: "absolute", left: `${20 + Math.random() * 60}%`, top: `${30 + Math.random() * 30}%`, fontSize: `${1.2 + Math.random()}rem`, animation: "starPop 1.1s ease forwards", animationDelay: `${i * 0.06}s` }}>⭐</span>
                    ))}
                    <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#f472b6", color: "#fff", borderRadius: 999, padding: "10px 28px", fontWeight: 800, fontSize: "1.3rem", boxShadow: "0 8px 24px rgba(244,114,182,0.6)", animation: "starBadge 0.5s ease" }}>
                        +1 ⭐
                    </div>
                </div>
            )}

            {/* Confetti */}
            {confetti && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999 }}>
                    {["🎉", "✏️", "🎨", "✨", "🎊", "🍎", "🎈"].map((e, i) => (
                        <span key={i} style={{ position: "absolute", left: `${Math.random() * 95}%`, top: `${Math.random() * 80}%`, fontSize: "1.8rem", animation: "bounce 0.7s ease infinite alternate", animationDelay: `${i * 0.1}s` }}>{e}</span>
                    ))}
                </div>
            )}

            {/* Header */}
            <div style={{ background: "rgba(255,255,255,0.8)", backdropFilter: "blur(10px)", padding: "16px 20px", position: "sticky", top: 0, zIndex: 100, borderBottom: `4px solid ${unit.color}` }}>
                <div style={{ maxWidth: 700, margin: "0 auto", display: "flex", alignItems: "center", gap: 12 }}>
                    <button onClick={() => router.push(`/grade1/books/${slug}/lessons`)} style={{ padding: "8px 18px", borderRadius: 999, border: `2px solid ${unit.color}`, background: "#fff", color: unit.color, fontWeight: 700, cursor: "pointer" }}>←</button>
                    <div style={{ flex: 1 }}>
                        <div style={{ color: "#6b7280", fontSize: "0.8rem" }}>{unit.emoji} {unit.title}</div>
                        <div style={{ color: "#1e1b4b", fontWeight: 700, fontSize: "1.1rem" }}>{lesson.title}</div>
                    </div>
                    <button onClick={async () => {
                        console.log('🔄 Resetting all progress...');
                        // Reset all progress
                        setIIdx(0);
                        setLIdx(0);
                        setUIdx(0);
                        setDoneSet(new Set());
                        localStorage.removeItem("vb_stars");
                        localStorage.removeItem("vb_stickers");
                        setStars(0);
                        awardedRef.current.clear();
                        console.log('✅ Cleared stars and stickers from localStorage');
                        // Wait a moment for state updates, then reload
                        await new Promise(resolve => setTimeout(resolve, 200));
                        console.log('🔄 Reloading page...');
                        window.location.reload();
                    }}
                        style={{ padding: "8px 18px", borderRadius: 999, border: `2px solid ${unit.color}`, background: "rgba(239,68,68,0.1)", color: "#ef4444", fontWeight: 700, cursor: "pointer" }}>🔄</button>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(244,114,182,0.1)", border: "2px solid #f472b6", borderRadius: 999, padding: "6px 16px" }}>
                        <span style={{ fontSize: "1.3rem" }}>⭐</span>
                        <span style={{ color: "#db2777", fontWeight: 800, fontSize: "1.2rem" }}>{stars}</span>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: 700, margin: "0 auto", padding: "24px 16px 120px" }}>
                {item.type === "quiz" && <TamarinQuizCard item={item as any} onCorrect={markDone} isDone={isDone} />}
                {item.type === "match" && <TamarinMatchCard item={item as any} onDone={markDone} isDone={isDone} />}
                {item.type === "syllable" && <TamarinSyllableCard item={item as any} onDone={markDone} isDone={isDone} />}
                {item.type === "order" && <TamarinOrderCard item={item as any} onDone={markDone} isDone={isDone} />}
            </div>

            {/* Nav */}
            <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", padding: "16px 20px", borderTop: "1px solid rgba(0,0,0,0.1)", display: "flex", gap: 12, justifyContent: "center", alignItems: "center" }}>
                <button onClick={goPrev} disabled={uIdx === 0 && lIdx === 0 && iIdx === 0} style={{ padding: "12px 28px", borderRadius: 999, border: "2px solid #e5e7eb", background: "#fff", color: "#374151", fontWeight: 800, cursor: "pointer", opacity: (uIdx === 0 && lIdx === 0 && iIdx === 0) ? 0.4 : 1 }}>السابق</button>
                <div style={{ color: "#6b7280", fontWeight: 700 }}>{iIdx + 1} / {items.length}</div>
                <button onClick={goNext} style={{ padding: "12px 28px", borderRadius: 999, border: "none", background: `linear-gradient(135deg, ${unit.color}, #f472b6)`, color: "#fff", fontWeight: 800, cursor: "pointer", boxShadow: `0 4px 14px ${unit.color}50` }}>التالي</button>
            </div>
            <PowerPause />
        </div>
    );
}

function TamarinQuizCard({ item, onCorrect, isDone }: { item: TamarinItem; onCorrect: () => void; isDone: boolean }) {
    const [selected, setSelected] = useState<string | null>(null);
    const [wrong, setWrong] = useState<string | null>(null);
    const [playing, setPlaying] = useState<string | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [attemptCount, setAttemptCount] = useState(0);

    const handleSpeak = async (text: string, id: string) => {
        if (playing === id) return;
        setPlaying(id);
        try {
            await speak(text);
        } catch (error) {
            console.error('TTS error:', error);
        } finally {
            setPlaying(null);
        }
    };

    // Detect question type for special handling
    const isYesNoQuestion = item.question?.includes('(نَعَمْ) أَوْ (لَا)') ||
        item.question?.includes('(نعم) أو (لا)');

    // For Yes/No questions, we need to determine what the actual answer format is
    // If choices are sentences, the answer is a sentence
    // If choices are ["نَعَمْ", "لَا"], the answer is one of those
    const hasYesNoChoices = item.choices?.some(c => c === 'نَعَمْ' || c === 'لَا');
    const yesNoButtons = isYesNoQuestion && !hasYesNoChoices;

    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button
                    onClick={() => handleSpeak(item.question, 'question')}
                    disabled={playing !== null}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        border: "none",
                        background: playing === 'question' ? "#10b981" : "#3b82f6",
                        color: "#fff",
                        fontWeight: 700,
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        fontSize: "1.2rem",
                        opacity: playing !== null && playing !== 'question' ? 0.5 : 1
                    }}
                >
                    🔊
                </button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.question}</h3>
            </div>

            {/* Special Yes/No buttons for specific question types */}
            {yesNoButtons && (
                <div style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 20,
                    marginBottom: 24,
                    padding: "20px",
                    background: "#f8fafc",
                    borderRadius: 24,
                    border: "3px dashed #cbd5e1"
                }}>
                    {['نَعَمْ', 'لَا'].map((choice) => {
                        const isCorrect = choice === item.answer;
                        const isSelected = selected === choice;
                        const isWrong = wrong === choice;

                        let bg = "#fff";
                        let border = "3px solid #e2e8f0";
                        let color = "#475569";
                        let size = "2.5rem";

                        if (isDone && isCorrect) { bg = "#dcfce7"; border = "3px solid #22c55e"; color = "#166534"; }
                        else if (isSelected && isCorrect) { bg = "#dcfce7"; border = "3px solid #22c55e"; color = "#166534"; }
                        else if (isWrong) { bg = "#fee2e2"; border = "3px solid #ef4444"; color = "#991b1b"; size = "2.3rem"; }

                        return (
                            <button
                                key={choice}
                                disabled={isDone} // Disable after completed
                                onClick={async () => {
                                    await handleSpeak(choice, `choice-${choice}`);
                                    if (isCorrect && !isDone) { // Only award once
                                        setSelected(choice);
                                        setWrong(null);
                                        onCorrect(); // This awards +1 star
                                        setTimeout(() => speak("أحسنت! إجابة صحيحة 🌟"), 300);
                                    } else if (isCorrect && isDone) {
                                        speak("ممتاز! 👏");
                                    } else {
                                        setWrong(choice);
                                        setAttemptCount(prev => prev + 1);
                                        setTimeout(() => setWrong(null), 800);
                                        const encouragements = ["حاول مرة أخرى 💪", "أنت تستطيع! ✨", "فكّر جيدًا 🤔", "لا بأس، حاول مجددًا! 🌟"];
                                        const randomMsg = encouragements[Math.floor(Math.random() * encouragements.length)];
                                        speak(randomMsg);
                                    }
                                }}
                                style={{
                                    padding: "24px 48px",
                                    borderRadius: 20,
                                    border,
                                    background: bg,
                                    color,
                                    fontSize: size,
                                    fontWeight: 900,
                                    cursor: "pointer",
                                    transition: "all 0.2s",
                                    transform: isSelected ? "scale(1.1)" : isWrong ? "scale(0.95) translateX(-5px)" : "scale(1)",
                                    boxShadow: isSelected ? "0 8px 20px rgba(0,0,0,0.15)" : "0 4px 12px rgba(0,0,0,0.1)",
                                    minWidth: "180px"
                                }}
                            >
                                {choice}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Hint for difficult questions */}
            {!isDone && showHint && item.choices && item.answer && (
                <div style={{
                    background: "#fef3c7",
                    border: "2px dashed #f59e0b",
                    borderRadius: 16,
                    padding: "12px 16px",
                    marginBottom: 16,
                    color: "#92400e",
                    fontSize: "1rem",
                    fontWeight: 700,
                    textAlign: "center"
                }}>
                    💡 تلميح: فكّر جيدًا في الإجابة الصحيحة!
                </div>
            )}

            {/* Regular choices (if any) */}
            {item.choices && !isYesNoQuestion && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                    {item.choices.map((choice, i) => {
                        const isCorrect = choice === item.answer;
                        const isSelected = selected === choice;
                        const isWrong = wrong === choice;

                        let bg = "#f1f5f9";
                        let border = "2px solid #e2e8f0";
                        let color = "#475569";

                        if (isDone && isCorrect) { bg = "#dcfce7"; border = "2px solid #22c55e"; color = "#166534"; }
                        else if (isSelected && isCorrect) { bg = "#dcfce7"; border = "2px solid #22c55e"; color = "#166534"; }
                        else if (isWrong) { bg = "#fee2e2"; border = "2px solid #ef4444"; color = "#991b1b"; }

                        return (
                            <button
                                key={i}
                                disabled={isDone} // Disable after completed
                                onClick={async () => {
                                    await handleSpeak(choice, `choice-${i}`);
                                    if (isCorrect && !isDone) { // Only award once
                                        setSelected(choice);
                                        setWrong(null);
                                        onCorrect(); // This awards +1 star
                                        setTimeout(() => speak("أحسنت! إجابة صحيحة 🌟"), 300);
                                    } else if (isCorrect && isDone) {
                                        speak("ممتاز! 👏");
                                    } else {
                                        setWrong(choice);
                                        setAttemptCount(prev => prev + 1);
                                        setTimeout(() => setWrong(null), 800);
                                        const encouragements = ["حاول مرة أخرى 💪", "أنت تستطيع! ✨", "فكّر جيدًا 🤔", "لا بأس، حاول مجددًا! 🌟"];
                                        const randomMsg = encouragements[Math.floor(Math.random() * encouragements.length)];
                                        speak(randomMsg);
                                    }
                                }}
                                style={{
                                    padding: "18px",
                                    borderRadius: 20,
                                    border,
                                    background: bg,
                                    color,
                                    fontSize: "1.4rem",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 12,
                                    transition: "all 0.2s",
                                    transform: isSelected ? "scale(0.98)" : isWrong ? "translateX(10px)" : "none",
                                    opacity: isWrong ? 0.7 : 1
                                }}
                            >
                                <span style={{ flex: 1, textAlign: "right" }}>{choice}</span>
                                <span style={{
                                    opacity: playing === `choice-${i}` ? 1 : 0,
                                    transition: "opacity 0.2s"
                                }}>🔊</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Try again button if stuck */}
            {!isDone && wrong && (
                <button
                    onClick={() => {
                        setWrong(null);
                        setShowHint(true);
                        setAttemptCount(0);
                        speak("اقرأ السؤال مرة أخرى وتركز جيدًا!");
                    }}
                    style={{
                        width: "100%",
                        marginTop: 16,
                        padding: "12px",
                        background: "#fbbf24",
                        color: "#92400e",
                        borderRadius: 999,
                        border: "none",
                        fontWeight: 800,
                        fontSize: "1.1rem",
                        cursor: "pointer"
                    }}
                >
                    🔄 أريد محاولة أخرى!
                </button>
            )}
        </div>
    );
}

function TamarinMatchCard({ item, onDone, isDone }: { item: TamarinItem; onDone: () => void; isDone: boolean }) {
    const [playing, setPlaying] = useState<string | null>(null);

    const handleSpeak = async (text: string, id: string) => {
        if (playing === id) return;
        setPlaying(id);
        try {
            await speak(text);
        } catch (error) {
            console.error('TTS error:', error);
        } finally {
            setPlaying(null);
        }
    };

    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button
                    onClick={() => handleSpeak(item.question, 'question')}
                    disabled={playing !== null}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        border: "none",
                        background: playing === 'question' ? "#10b981" : "#8b5cf6",
                        color: "#fff",
                        fontWeight: 700,
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        fontSize: "1.2rem",
                        opacity: playing !== null && playing !== 'question' ? 0.5 : 1
                    }}
                >
                    🔊
                </button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.question}</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {item.pairs?.map((pair, i) => (
                    <div
                        key={i}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            background: "#f8fafc",
                            padding: "16px",
                            borderRadius: 20,
                            border: "2px solid #e2e8f0",
                            cursor: "pointer"
                        }}
                        onClick={() => handleSpeak(`${pair.left} ${pair.right}`, `pair-${i}`)}
                    >
                        <div style={{ flex: 1, fontSize: "1.2rem", fontWeight: 700, color: "#1e1b4b" }}>{pair.left}</div>
                        <div style={{ color: "#94a3b8", fontSize: "1.2rem" }}>⬅️</div>
                        <div style={{
                            background: playing === `pair-${i}` ? "#ec4899" : "#ec4899",
                            color: "#fff",
                            padding: "6px 14px",
                            borderRadius: 99,
                            fontWeight: 800,
                            display: "flex",
                            alignItems: "center",
                            gap: 6
                        }}>
                            {pair.right}
                            <span style={{ fontSize: "0.9rem" }}>🔊</span>
                        </div>
                    </div>
                ))}
            </div>
            {!isDone && (
                <button
                    onClick={async () => {
                        await handleSpeak('رأيت الحل! صحيح!', 'done');
                        onDone();
                        setTimeout(() => speak("ممتاز! طابقت بشكل صحيح 🌟"), 300);
                    }}
                    style={{
                        width: "100%",
                        marginTop: 24,
                        padding: "16px",
                        background: playing === 'done' ? "#059669" : "#10b981",
                        color: "#fff",
                        borderRadius: 999,
                        border: "none",
                        fontWeight: 800,
                        fontSize: "1.2rem",
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        opacity: playing !== null && playing !== 'done' ? 0.5 : 1
                    }}
                >
                    {playing === 'done' ? '🔊 جاري القراءة...' : 'رأيت الحل! ✅'}
                </button>
            )}
        </div>
    );
}

function TamarinSyllableCard({ item, onDone, isDone }: { item: TamarinItem; onDone: () => void; isDone: boolean }) {
    const [wrong, setWrong] = useState<string | null>(null);
    const [playing, setPlaying] = useState<string | null>(null);
    const [attemptCount, setAttemptCount] = useState(0);

    const handleSpeak = async (text: string, id: string) => {
        if (playing === id) return;
        setPlaying(id);
        try {
            await speak(text);
        } catch (error) {
            console.error('TTS error:', error);
        } finally {
            setPlaying(null);
        }
    };

    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button
                    onClick={() => handleSpeak(item.question, 'question')}
                    disabled={playing !== null}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        border: "none",
                        background: playing === 'question' ? "#10b981" : "#f59e0b",
                        color: "#fff",
                        fontWeight: 700,
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        fontSize: "1.2rem",
                        opacity: playing !== null && playing !== 'question' ? 0.5 : 1
                    }}
                >
                    🔊
                </button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.question}</h3>
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, fontSize: "3rem", fontWeight: 900, color: "#1e1b4b", marginBottom: 40, background: "#f1f5f9", padding: "20px", borderRadius: 24 }}>
                <span style={{ color: "#ec4899", borderBottom: "4px solid #f9a8d4", minWidth: 60, textAlign: "center" }}>{(isDone && item.answer) || "?"}</span>
                <span>{item.wordPart}</span>
                <button
                    onClick={() => handleSpeak(`${item.wordPart}${item.answer || ''}`, 'complete')}
                    disabled={playing !== null}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        border: "none",
                        background: playing === 'complete' ? "#10b981" : "#3b82f6",
                        color: "#fff",
                        fontWeight: 700,
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        fontSize: "1.2rem",
                        opacity: playing !== null && playing !== 'complete' ? 0.5 : 1
                    }}
                >
                    🔊
                </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {item.syllables?.map((s, i) => {
                    const isCorrect = s === item.answer;
                    const isWrong = wrong === s;
                    return (
                        <button
                            key={i}
                            disabled={false}
                            onClick={async () => {
                                await handleSpeak(s, `syllable-${i}`);
                                if (!isDone) {
                                    if (isCorrect) {
                                        onDone();
                                        setTimeout(() => speak("ممتاز! أحسنت 🌟"), 300);
                                    } else {
                                        setWrong(s);
                                        setAttemptCount(prev => prev + 1);
                                        setTimeout(() => setWrong(null), 800);
                                        // Gentle feedback based on attempts
                                        if (attemptCount === 0) {
                                            speak("حاول مرة أخرى، أنت تستطيع!");
                                        } else if (attemptCount < 3) {
                                            speak("فكّر جيدًا في الصوت الصحيح!");
                                        } else {
                                            speak("لا بأس، ركز أكثر في المرة القادمة!");
                                        }
                                    }
                                } else {
                                    speak("صحيح! 👏");
                                }
                            }}
                            style={{
                                padding: "12px",
                                background: isWrong ? "#fee2e2" : "#fff",
                                border: `3px solid ${isWrong ? "#ef4444" : "#e2e8f0"}`,
                                borderRadius: 16,
                                fontSize: "2rem",
                                fontWeight: 800,
                                color: "#1e1b4b",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                                transition: "all 0.2s",
                                transform: isWrong ? "scale(0.95)" : "scale(1)",
                                opacity: isWrong ? 0.8 : 1
                            }}
                        >
                            <span>{s}</span>
                            <span style={{ opacity: playing === `syllable-${i}` ? 1 : 0 }}>🔊</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function TamarinOrderCard({ item, onDone, isDone }: { item: TamarinItem; onDone: () => void; isDone: boolean }) {
    const [playing, setPlaying] = useState<string | null>(null);

    const handleSpeak = async (text: string, id: string) => {
        if (playing === id) return;
        setPlaying(id);
        try {
            await speak(text);
        } catch (error) {
            console.error('TTS error:', error);
        } finally {
            setPlaying(null);
        }
    };

    return (
        <div style={{ background: "#fff", borderRadius: 32, padding: "30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                <button
                    onClick={() => handleSpeak(item.question, 'question')}
                    disabled={playing !== null}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 999,
                        border: "none",
                        background: playing === 'question' ? "#10b981" : "#f97316",
                        color: "#fff",
                        fontWeight: 700,
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        fontSize: "1.2rem",
                        opacity: playing !== null && playing !== 'question' ? 0.5 : 1
                    }}
                >
                    🔊
                </button>
                <h3 style={{ flex: 1, fontSize: "1.6rem", fontWeight: 800, color: "#1e1b4b", textAlign: "center", fontFamily: "Amiri, serif", margin: 0 }}>{item.question}</h3>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginBottom: 30 }}>
                {item.words?.map((w, i) => (
                    <div
                        key={i}
                        style={{
                            background: "#f1f5f9",
                            padding: "10px 20px",
                            borderRadius: 12,
                            border: "2px solid #e2e8f0",
                            fontWeight: 700,
                            fontSize: "1.2rem",
                            cursor: "pointer"
                        }}
                        onClick={() => handleSpeak(w, `word-${i}`)}
                    >
                        {w} <span style={{ fontSize: "0.8rem", marginLeft: 4 }}>🔊</span>
                    </div>
                ))}
            </div>
            {isDone ? (
                <div
                    style={{
                        background: "#dcfce7",
                        color: "#166534",
                        padding: "20px",
                        borderRadius: 24,
                        fontSize: "1.4rem",
                        fontWeight: 800,
                        textAlign: "center",
                        border: "3px solid #22c55e",
                        cursor: "pointer"
                    }}
                    onClick={() => handleSpeak(item.correctOrder || '', 'answer')}
                >
                    {item.correctOrder} <span style={{ fontSize: "1rem" }}>🔊</span>
                </div>
            ) : (
                <button
                    onClick={async () => {
                        await handleSpeak('رتبت الجملة! صحيح!', 'done');
                        onDone();
                        setTimeout(() => speak("أحسنت! رتبت الكلمات بشكل صحيح 🌟"), 300);
                    }}
                    style={{
                        width: "100%",
                        padding: "16px",
                        background: playing === 'done' ? "#059669" : "#ec4899",
                        color: "#fff",
                        borderRadius: 999,
                        border: "none",
                        fontWeight: 800,
                        fontSize: "1.2rem",
                        cursor: playing !== null ? "not-allowed" : "pointer",
                        opacity: playing !== null && playing !== 'done' ? 0.5 : 1
                    }}
                >
                    {playing === 'done' ? '🔊 جاري القراءة...' : 'رتبت الجملة! ✅'}
                </button>
            )}
        </div>
    );
}



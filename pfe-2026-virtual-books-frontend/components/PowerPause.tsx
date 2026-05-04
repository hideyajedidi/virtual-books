"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { speakText } from "@/lib/api";

type ActivityType = "breathing" | "frogs" | "stretching" | "colors" | "happyface";

export default function PowerPause() {
    const [show, setShow] = useState(false);
    const [studyTime, setStudyTime] = useState(600); // Countdown from 10 minutes
    const [breakTime, setBreakTime] = useState(180); // 3 minutes = 180s
    const [currentActivity, setCurrentActivity] = useState<ActivityType>("happyface");

    // Game states
    const [jumpCount, setJumpCount] = useState(0);
    const [breathePhase, setBreathePhase] = useState<"in" | "out" | "hold">("in");
    const [breatheCycle, setBreatheCycle] = useState(0);
    const [gameEmojis, setGameEmojis] = useState<string[]>([]);
    const [happyIndex, setHappyIndex] = useState(-1);
    const [colorTarget, setColorTarget] = useState("");
    const [colorOptions, setColorOptions] = useState<string[]>([]);
    const [activityDone, setActivityDone] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    // Constants
    const STUDY_GOAL = 600;
    const BREAK_DURATION = 180;

    // Reset on unmount (quitter la page livre)
    useEffect(() => {
        return () => {
            setShow(false);
            setStudyTime(STUDY_GOAL);
            setBreakTime(BREAK_DURATION);
        };
    }, []);

    // 1. Study Timer Logic (Visible Countdown)
    useEffect(() => {
        if (show) return;

        const timer = setInterval(() => {
            setStudyTime((prev) => {
                if (prev <= 1) {
                    triggerPause();
                    return STUDY_GOAL;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [show]);

    // 2. Break Timer Logic
    useEffect(() => {
        if (!show) return;

        if (breakTime <= 0) {
            setShow(false);
            setStudyTime(STUDY_GOAL);
            setBreakTime(BREAK_DURATION);
            return;
        }

        const timer = setInterval(() => {
            setBreakTime((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [show, breakTime]);

    // Auto-switch activities every 20-30 seconds to keep kids engaged
    useEffect(() => {
        if (activityDone && show && breakTime > 5) {
            const timeout = setTimeout(() => {
                switchActivity();
            }, Math.random() * 10000 + 20000); // 20-30 seconds
            return () => clearTimeout(timeout);
        }
    }, [activityDone, show, breakTime]);

    const switchActivity = () => {
        const activities: ActivityType[] = ["breathing", "frogs", "stretching", "colors", "happyface"];
        // Filter out the current one to ensure it changes
        const others = activities.filter(a => a !== currentActivity);
        const picked = others[Math.floor(Math.random() * others.length)];

        setCurrentActivity(picked);
        setActivityDone(false);
        setShowConfetti(false);

        if (picked === "happyface") generateHappyFace();
        if (picked === "colors") generateColors();
        if (picked === "frogs") setJumpCount(0);
        if (picked === "breathing") {
            setBreatheCycle(0);
            setBreathePhase("in");
        }

        // Speak instructions after a short delay
        setTimeout(() => speakInstructions(picked), 500);
    };

    const triggerPause = () => {
        setBreakTime(BREAK_DURATION);
        setShow(true);
        // Start with a random activity
        switchActivity();
    };

    const speakInstructions = async (act: ActivityType) => {
        let text = "";
        switch (act) {
            case "breathing": text = "حان وقت التنفس العميق. خذ نفساً عميقاً ثم أخرجه ببطء، سنفعل هذا ثلاث مرات."; break;
            case "frogs": text = "لنقفز مثل الضفدع! اضغط على الزر عشر مرات وأنت تقفز."; break;
            case "stretching": text = "وقت التمدد! ارفع ذراعيك عالياً نحو السماء وابق هكذا قليلاً."; break;
            case "colors": text = "لعبة الألوان! اضغط على اللون الذي سأطلبه منك."; break;
            case "happyface": text = "ابحث عن الوجه المبتسم وسط هذه الأشكال الضاحكة."; break;
        }
        await speak(text);
    };

    const generateHappyFace = () => {
        const emojis = ["🍎", "🍋", "🍊", "🍓", "🍇", "🍉", "🍒", "🥝", "🍍", "🥑", "🥕", "🥦"];
        const grid = Array.from({ length: 24 }, () => emojis[Math.floor(Math.random() * emojis.length)]);
        const hIdx = Math.floor(Math.random() * 24);
        grid[hIdx] = "🙂";
        setGameEmojis(grid);
        setHappyIndex(hIdx);
    };

    const triggerConfetti = () => {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
    };

    const generateColors = () => {
        const colors = ["Red", "Blue", "Green", "Yellow", "Orange", "Purple"];
        const arabicColors: Record<string, string> = {
            Red: "الأحمر", Blue: "الأزرق", Green: "الأخضر", Yellow: "الأصفر", Orange: "البرتقالي", Purple: "البنفسجي"
        };
        const shuffled = [...colors].sort(() => Math.random() - 0.5).slice(0, 4);
        const target = shuffled[Math.floor(Math.random() * 4)];
        setColorOptions(shuffled);
        setColorTarget(target);
        // Speak color instruction after a short delay
        setTimeout(() => speak("اضغط على اللون " + arabicColors[target]), 500);
    };

    useEffect(() => {
        if (show && currentActivity === "breathing" && !activityDone) {
            const duration = breathePhase === "hold" ? 1000 : 3000;
            const t = setTimeout(() => {
                if (breathePhase === "in") setBreathePhase("hold");
                else if (breathePhase === "hold") setBreathePhase("out");
                else {
                    if (breatheCycle >= 2) {
                        setActivityDone(true);
                        // Speak completion message
                        setTimeout(() => speak("أحسنت! تذكر دائماً أن تتنفس بهدوء."), 100);
                    } else {
                        setBreatheCycle(prev => prev + 1);
                        setBreathePhase("in");
                    }
                }
            }, duration);
            return () => clearTimeout(t);
        }
    }, [show, currentActivity, breathePhase, breatheCycle, activityDone]);

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, "0")}`;
    };

    return (
        <>
            {/* 1. Visible Work Timer Badge */}
            {!show && (
                <div style={{
                    position: "fixed",
                    top: 20,
                    left: 20,
                    zIndex: 999,
                    background: "rgba(30, 41, 59, 0.8)",
                    backdropFilter: "blur(8px)",
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: "2px solid rgba(56, 189, 248, 0.4)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontFamily: '"Baloo Bhaijaan 2", sans-serif',
                    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                    animation: studyTime < 60 ? "pulse-red 1s infinite" : "none"
                }}>
                    <style>{`
            @keyframes pulse-red { 0% { border-color: rgba(56,189,248,0.4); } 50% { border-color: #ef4444; transform: scale(1.05); } 100% { border-color: rgba(56,189,248,0.4); } }
            @keyframes float { 0% { transform: translateY(0); } 50% { transform: translateY(-5px); } 100% { transform: translateY(0); } }
          `}</style>
                    <span style={{ fontSize: "1.2rem", animationName: "float", animationDuration: "2s", animationIterationCount: "infinite", animationTimingFunction: "ease-in-out" }}>⏳</span>
                    <span style={{ fontWeight: 800, fontSize: "1.1rem" }}>{formatTime(studyTime)}</span>
                    <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)", marginRight: 5 }}>وقت العمل</span>
                </div>
            )}

            {/* 2. Break Modal Overlay */}
            {show && (
                <div style={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 10000,
                    background: "rgba(15, 23, 42, 0.98)",
                    backdropFilter: "blur(25px)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    direction: "rtl",
                    fontFamily: '"Baloo Bhaijaan 2", sans-serif'
                }}>
                    <style>{`
            .breathe-circle {
              width: 160px; height: 160px; border-radius: 50%;
              display: flex; alignItems: center; justifyContent: center;
              transition: transform 3s ease-in-out, background 3s ease-in-out;
              border: 5px solid #38bdf8;
              box-shadow: 0 0 30px rgba(56, 189, 248, 0.3);
            }
            .activity-card {
                animation: slide-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
            }
            @keyframes slide-in { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
            @keyframes pulse-red { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
            @keyframes pulse-text { from { opacity: 1; } to { opacity: 0.6; } }
          `}</style>

                    <div className="activity-card" style={{ textAlign: "center", maxWidth: 650, width: "90%", padding: 40, background: "rgba(255,255,255,0.03)", borderRadius: 50, border: "2px solid rgba(255,255,255,0.08)" }}>

                        {/* Break Header */}
                        <div style={{ marginBottom: 40 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 15, marginBottom: 10 }}>
                                <span style={{ fontSize: "2rem", animationName: "bounce-slow", animationDuration: "2s", animationIterationCount: "infinite" }}>🎈</span>
                                <span style={{ color: "#38bdf8", fontWeight: 800, fontSize: "1.4rem" }}>استراحة ممتعة!</span>
                                <span style={{ fontSize: "2rem", animationName: "bounce-slow", animationDuration: "2s", animationIterationCount: "infinite", animationDirection: "reverse" }}>✨</span>
                            </div>
                            <h1 style={{ fontSize: "3.5rem", margin: 0, fontWeight: 900, textShadow: "0 0 20px rgba(56,189,248,0.5)", animation: breakTime <= 10 ? "pulse-red 1s infinite" : "none" }}>{formatTime(breakTime)}</h1>
                            {breakTime <= 10 && (
                                <p style={{ color: "#fbbf24", fontSize: "1rem", fontWeight: 700, marginTop: 10, animation: "pulse-text 0.5s infinite alternate" }}>
                                    ⏰ عد للدرس قريباً!
                                </p>
                            )}
                        </div>

                        {/* Activity Area - Fun Games! */}
                        <div style={{ minHeight: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                            {currentActivity === "breathing" && !activityDone && (
                                <div style={{ textAlign: "center" }}>
                                    <div className="breathe-circle" style={{
                                        margin: "0 auto 20px",
                                        background: breathePhase === "in" ? "rgba(56,189,248,0.3)" : breathePhase === "hold" ? "rgba(251,191,36,0.3)" : "rgba(34,197,94,0.3)",
                                        transform: breathePhase === "in" ? "scale(1.3)" : breathePhase === "hold" ? "scale(1)" : "scale(0.7)",
                                    }}>
                                        <span style={{ fontSize: "3rem", fontWeight: 800 }}>
                                            {breathePhase === "in" ? "🌬️ شهيق" : breathePhase === "hold" ? "⏸️ حبس" : "💨 زفير"}
                                        </span>
                                    </div>
                                    <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#38bdf8", marginBottom: 10 }}>دورة {breatheCycle + 1} من 3</h2>
                                    <p style={{ fontSize: "1.1rem", color: "rgba(255,255,255,0.8)", marginBottom: 10 }}>
                                        {breathePhase === "in" ? "خذ نفساً عميقاً من الأنف..." : breathePhase === "hold" ? "احبس النفس قليلاً..." : "أخرج الهواء ببطء..."}
                                    </p>
                                </div>
                            )}

                            {currentActivity === "frogs" && (
                                <div style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: "6rem", marginBottom: 20, animationName: "bounce-slow", animationDuration: "0.5s", animationIterationCount: "infinite" }}>🐸</div>
                                    <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#4ade80", marginBottom: 15 }}>اقفز مثل الضفدع!</h2>
                                    <button onClick={() => {
                                        const newCount = jumpCount + 1;
                                        setJumpCount(newCount);
                                        if (newCount >= 10) {
                                            setActivityDone(true);
                                            triggerConfetti();
                                            setTimeout(() => speak("أحسنت! قفزت مثل الضفدع البطل!"), 100);
                                        }
                                    }} style={{
                                        padding: "16px 40px",
                                        fontSize: "1.4rem",
                                        fontWeight: 800,
                                        borderRadius: 999,
                                        border: "none",
                                        background: "linear-gradient(135deg, #4ade80, #22c55e)",
                                        color: "#fff",
                                        cursor: "pointer",
                                        boxShadow: "0 6px 20px rgba(74,222,128,0.4)",
                                        transition: "transform 0.1s",
                                    }} onMouseDown={(e) => e.currentTarget.style.transform = "scale(0.95)"} onMouseUp={(e) => e.currentTarget.style.transform = "scale(1)"}>
                                        🦘 اقفز! ({jumpCount}/10)
                                    </button>
                                </div>
                            )}

                            {currentActivity === "stretching" && (
                                <div style={{ textAlign: "center" }}>
                                    <div style={{ fontSize: "6rem", marginBottom: 20, animationName: "float", animationDuration: "2s", animationIterationCount: "infinite", animationTimingFunction: "ease-in-out" }}>🙆</div>
                                    <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#f472b6", marginBottom: 15 }}>تمدد نحو السماء!</h2>
                                    <button onClick={() => {
                                        setActivityDone(true);
                                        triggerConfetti();
                                        setTimeout(() => speak("ممتاز! أنت قوي جداً!"), 100);
                                    }} style={{
                                        padding: "16px 40px",
                                        fontSize: "1.4rem",
                                        fontWeight: 800,
                                        borderRadius: 999,
                                        border: "none",
                                        background: "linear-gradient(135deg, #f472b6, #ec4899)",
                                        color: "#fff",
                                        cursor: "pointer",
                                        boxShadow: "0 6px 20px rgba(244,114,182,0.4)",
                                    }}>
                                        ✅ فعلتها! تمددت بالكامل
                                    </button>
                                </div>
                            )}

                            {currentActivity === "colors" && (
                                <div style={{ textAlign: "center" }}>
                                    <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fbbf24", marginBottom: 20 }}>اضغط على {colorTarget === "Red" ? "الأحمر" : colorTarget === "Blue" ? "الأزرق" : colorTarget === "Green" ? "الأخضر" : colorTarget === "Yellow" ? "الأصفر" : colorTarget === "Orange" ? "البرتقالي" : "البنفسجي"}</h2>
                                    <div style={{ display: "flex", gap: 15, justifyContent: "center", flexWrap: "wrap" }}>
                                        {colorOptions.map((color, idx) => (
                                            <button key={idx} onClick={() => {
                                                if (color === colorTarget) {
                                                    setActivityDone(true);
                                                    triggerConfetti();
                                                    setTimeout(() => speak("رائع! إجابة صحيحة!"), 100);
                                                } else {
                                                    setTimeout(() => speak("حاول مرة أخرى"), 100);
                                                }
                                            }} style={{
                                                width: 80,
                                                height: 80,
                                                borderRadius: 16,
                                                border: "3px solid rgba(255,255,255,0.3)",
                                                background: color === "Red" ? "#ef4444" : color === "Blue" ? "#3b82f6" : color === "Green" ? "#22c55e" : color === "Yellow" ? "#eab308" : color === "Orange" ? "#f97316" : "#a855f7",
                                                cursor: "pointer",
                                                transition: "transform 0.2s",
                                            }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.1)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {currentActivity === "happyface" && (
                                <div style={{ textAlign: "center" }}>
                                    <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#fbbf24", marginBottom: 20 }}>أين الوجه المبتسم؟ 🙂</h2>
                                    <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, maxWidth: 400, margin: "0 auto" }}>
                                        {gameEmojis.map((emoji, idx) => (
                                            <button key={idx} onClick={() => {
                                                if (idx === happyIndex) {
                                                    setActivityDone(true);
                                                    triggerConfetti();
                                                    setTimeout(() => speak("ممتاز! وجدته بسرعة!"), 100);
                                                } else {
                                                    setTimeout(() => speak("ليس هذا، حاول مرة أخرى"), 100);
                                                }
                                            }} style={{
                                                fontSize: "2rem",
                                                padding: "8px",
                                                borderRadius: 12,
                                                border: "none",
                                                background: "rgba(255,255,255,0.1)",
                                                cursor: "pointer",
                                                transition: "transform 0.15s",
                                            }} onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.2)"} onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Bottom Status */}
                        <div style={{ marginTop: 40 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10 }}>
                                {["breathing", "frogs", "stretching", "colors", "happyface"].map((activity, idx) => (
                                    <div key={idx} style={{ 
                                        width: 12, 
                                        height: 12, 
                                        borderRadius: "50%", 
                                        background: currentActivity === activity ? "#38bdf8" : "rgba(255,255,255,0.2)",
                                        transition: "all 0.3s",
                                        transform: currentActivity === activity ? "scale(1.3)" : "scale(1)"
                                    }} />
                                ))}
                            </div>
                            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.85rem" }}>
                                النشاط الحالي: {currentActivity === "breathing" ? "🌬️ التنفس" : currentActivity === "frogs" ? "🐸 القفز" : currentActivity === "stretching" ? "🙆 التمدد" : currentActivity === "colors" ? "🎨 الألوان" : "🙂 الابتسامة"}
                            </div>
                            <button onClick={() => { setShow(false); setStudyTime(STUDY_GOAL); setBreakTime(BREAK_DURATION); }}
                                style={{ marginTop:16, padding:"10px 28px", borderRadius:999, border:"1px solid rgba(255,255,255,0.2)", background:"rgba(255,255,255,0.08)", color:"rgba(255,255,255,0.6)", fontWeight:700, fontSize:"0.88rem", cursor:"pointer", fontFamily:"inherit" }}>
                                تخطي الاستراحة ⏭️
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* Confetti Animation */}
            {showConfetti && (
                <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 99999 }}>
                    {["🎉", "⭐", "🌟", "✨", "🎊", "🏆", "🎈", "💫"].map((emoji, i) => (
                        <span key={i} style={{ 
                            position: "absolute", 
                            left: `${Math.random() * 100}%`, 
                            top: `-5%`, 
                            fontSize: `${1.5 + Math.random()}rem`, 
                            animation: `fall ${2 + Math.random() * 2}s linear forwards`,
                            animationDelay: `${i * 0.1}s`
                        }}>{emoji}</span>
                    ))}
                    <style>{`
                        @keyframes fall {
                            to {
                                transform: translateY(110vh) rotate(720deg);
                                opacity: 0;
                            }
                        }
                    `}</style>
                </div>
            )}
        </>
    );
}

async function speak(text: string) {
  try {
    // Try backend AI TTS first, fallback to browser TTS
    await speakText(text);
  } catch (error) {
    console.error('TTS error:', error);
  }
}

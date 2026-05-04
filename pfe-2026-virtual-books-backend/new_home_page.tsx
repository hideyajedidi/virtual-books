"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const GRADES = [
  {
    id: 1,"السنة الأولى", subtitle: "1ère Année", emoji: "🌱",
    href: "/grade1/books", accent: "#f43f5e", shadow: "rgba(244,63,94,0.35)",
    books: ["قراءة", "تماري, "رياضيات"],
    desc: "اكتشفوالأرقام والكلمات الأولى",
  },
  {
    id: 2, title: "السنة الثانية", i: "📚",
    href: "/grade2/books", accent: "#3b82f6", shadow: "rgba(59,130,246,0.35)",
    books: ["قراءة", "تمارين", "رياضيات"],
    desc: "طوّر مهاراتك في القراءة والحساب",
  },
  {
    id: 3, title: "السنة الثالثة", subtitle: "3ème Année", emoji: "🚀",
    href: "/grade3/books", accent: "#10b981", shadow: "rgba(16,185,129,0.35)",
    books: ["قراإيقاظ"],
    desc: "تعمّق في العلوم واللغات والرياضيات",
  },
];

const STATS = [
  { 1,   suffix: "",  label: "كتاباً تفاعلياً", icon: "📖" },
  {e: 526,  suffix: "",  label: "درساً متاحاً",    icon: "🎯" },
  { value:fix: "+", label: "تمريناً وسؤالاً", icon: "✏️" },
  { value: 3,    suffix: ""con: "🏆" },
];

// Fixed particle data — com
const PARTICLES = Arra0 }, (_, i) => ({
  id: i,
  left:     `${(i * 137.508) % 100}%`,
  size:     `${((i * 73.1)   % 6) + 2}px`,
  du
  0)}s`,
 % 40) / 100 + 0.1,
}));

function StatCard({ stat, index, visible }: { stat: typeof STATS[0]; boolean }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
ll;
    const duration = 1600;
    const step = (ts: number) => {
      if (!start) s
      const p = Math.mirt) / duration, 1);
      setCount(Math.floor(p * stat.value));
      if (p < 1) requestAnimationF
    };
    requestAnimationFrame(step);
  }, [visible, stat.value]);

  return (
    <div style={{
      background: "rgba(255,255,255,0.07)", backdropFilter: "blur(12px)",
      border: "ius: 20,
     padding: "28px 20px", textAlign: "center",
 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(30px)",
      transition: `all 0.6s cubic-bezier(.22,1,.36,1) ,
    }}>
      <div style={stat.icon}</div>
      <div style={{ fontSize: "2.4rem", fonneHeight: 1 }}>
        {count}{stat.suffix}
      </div>
      <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,inTop: 8, fontWeight: 700 }}>
        {stat.label}
      </div>
    </div>
  );
}

export default function Home() {
  const [moutMounted]      = useState(false);
  const [hovered,      setHovered]      = useState<number | null>(null);
  const [heroVisible useState(false);
  const [carisible, setCardsVisible] = useState(false);
  const [sle] = useState(false);
  coRef<HTMLDivElement>(null);

s
  useEffect(() => {
    setMounted(true);
    setTimeout(() => setHeroVisible(true),  80);
    setTimeout(() => setCardsVisible(true), 350);

    const obs = new IntersectionObserver(
ble(true); },
      { threshold: 0.2 }
    );
    if (statsRef.current) obs.observe(statsRef.current);

    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.in 0.5) * 50;
      const y = (e.clientY / window.inner50;
      documenerty("--mx", `${x}px`);
roperty("--my", `${y}px`);
    };
    window.addEventListener("mousemove", onMove);
    return () => { obs.disconnect(); window.removemove", onMove); };
  }, []);

  return (
    <main style={{
      minHeight: "100vh",
      background: "lineab4b 40%,#312e81 70%,#1e1b4b 100%)",
      if',
      direction: "rtl", overflowX: "hidden", position: "relative",
    }}>
      <style>{`

        :root{--mx:0px;--my:0px}
        *{box-sizing:border-box;marding:0}
        @keyframes floatUp{from{transform:translateY(100vh)m:translateY(-10vh) scale(1);opacity:0}}
        @keyframes blobFloat{0%{transform:translate(var(--mx,var(--my)) scale(1)}}
        @keyframes shimmer{0%{background-position:-200% center}100%er}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,2555,255,255,0)}}
      lateY(-8px)}}
        @keyframes cardIn{from{opacity:0;tranorm:translateY(0) scale(1)}}
        @keyframes scrollDot{0%,100%{transform:translateY(0);slateY(10px);opacity:.3}}
        .orm:translateX(-8px)!important}
        a{text-decoration:none;color:inherit}
      `}</style>

      {/* Blobs — static positions, no hydration issue */}
      <div style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none", overflow:"hiden" }}>
        {[
          { w:600, h:600, bg:"#4f46e5", top:"-150px", left:"-150px", dur:14 },
       00px", dur:17 },
          { w:3ur:20 },
          { w:250, h:250, bg:"#10b981", top:"60%", left:"8%", dur:12 },
        ].map((b, i) => (
          <div key={i} style={{
            position:"absolute", width:b.w, height:b.h,
            background:b.bg, borderRadius:"50%",
            filter:"blur(80px)", opacity:.45,
            top:(b as any).top, left:(b as any).left,
            bottom:(b as any).bottom, right:(b as any).right,
            animation:`blobFloat ${b.dur}s ease-in-out infinite`,
            animationDelay:`${-i*3}s`,
          }}/>
        ))}
      </div>

r */}
      {mounted && (
        <div style={{ position:"fixed", inset:0, zIndex:1, pointerEvents:"none" }}>
          p => (
            <div key={p.id} style={{
              position:"absolute", left:p.left, bottom:"-10px",
              width:p.size, height:p.size, background:"#fff",
              boxShadow:"0 0 8px #fff,0 0 16px #818cf8", borderRadius:"50%",
              animation:uration} linear infinite`,
              animationDelay:p.ity:p.opacity,
            }}/>
          ))}
        </div>
      )}

      <div style={{ position:"relative", zIndex:10, maxWidth:1100>

        {/* ─── */}
        <seyle={{
          te
Visible ? 1 : 0,
          transform: he)" : "translateY(-30px)",
          transition:"all .8s cubic-bezier(.22,1,.36,1)",
        }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:8
            background:"rgba(255,255,255,.1)", border:"1px solid rgba(255,255,255,.2)",
            borderRadius:999, padding:"8px 22px", fontight:700,
            color:"rgba(255,255Filter:"blur(8px)",
          }}>
            <span style={{ animation:"bounce 2s ease-i}}>✨</span>
            منائية
          <iv>

{
            fontSize:"clamp(3rem,7vw,5.2rem)", fontWeight:900, lineHeight:1.15, marginBottom:20,
100%)",
            backgroundSize:"200% auto",
            WebkitBackgrokgroundClip:"text",
            animation:"shimmer 4s linear infinite",
            filter:"drop-shadow(0 0 24p.5))",
          }}>
            الكتب الافتراضية
          </h1>

          <p style={{ fontSize:"clamp(1.05rem,2.5vw,1.35rem)",eight:1.75 }}>
            اختر مستواك الدراسي وابدأ رحلة التعلم الممتعة 🎓
          </p>
          <p style={{ fontSize:".9rem", color:"rgba(255,255,255,.38)", fontWet:600 }}>
            Plateforme pédagogique interactive — Primairre, 2ème &amp; 3ème année
          </p>

          <div style={{ marginTop:52, display:"flex>
            <divg:"6px 0" }}>
nite" }}/>
            </div>
            <span>اسحب للأسفل</span>
          </div>
        </section>

        {/* ── GRADE CARDS ── */}
        <section style={{ marginBottom:80 }}>
          <diridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))", gap:28 }}>
            {GRADES.map((g, i) => {
              const on = hovered === g.id;
              return (
                <Link key={g.id} href={g.href}
                  onMouseEnter={() => setHovered(g.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    display:"block",
              : cardsVisible ? 1 : 0,
                    animation: cardsVisible ? `cardIn .7s cubic-bezier(.22,1,.36,1) ${i*.",
                  }}
                >
{
                    background: on5,255,255,.05)",
                    backdropFilter:"blur(16px)",
                    border:`1.5px solid ${on ? g.accent+"70" : "rgba(255,255,255,.1)"}`,
                    borderRadius:28, padding:"40px 32px", textAlign:"center", cursor:"pointer",
                  zier(.22,1,.36,1)",
                    transform: on ? le(1.03)" : "translateY(0) scale(1)",
                 4px 24px rgba(0,0,0,.2)",
                  hidden",
      }}>
                    <div style={{opacity .4s" }}/>
                    <div style={{ position:"ants:"none" }}/>

                    <div style={{ faccent}90)`:"none" }}>{g.emoji}</div>

                    <d}</div>

                    <h2 style={{ fontSize:"1.85rem", foe}</h2>
                    <p style={{ fontSize:".88rem", coloht:700, marginBottom:14 }}>{g.subtitle}</p>
                    <p sty00, lineHeight:1.65, marginBottom:22 }}>{g.desc}</p>

                    <div style={{ display:"flex", enter", marginBottom:28 }}>
                      {g.books.map(b => (
                    pan>
                      ))}
                    </div>

                    <div style={{ display:"inlin, animation:on?"none":"pulse 2.5s infinite" }}>
                      <span>تصفح الكتب</span>
                      <span className="vb-arrow" style={{ transition:"transfo>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── STATS ── */}
        <section ref={statsRef} style={{ marginBottom:80 }}>
          <div style={{ textAlign:"center", marginBottom:36, opacity:statsVisible?1:0, transforansition:"all .6s ease" }}>
            <h2 style={{ fontSize:"1.55rem", fontWeight:800, color:" بالأرقام 📊</h2>
            <p style={{ </p>
          </div>
          <div style={{ display:"repeat(auto-fit,minmax(180px,1fr))", gap:20 }}>
            {STATS.map((s, i) => <StatCard key={i} )}
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section style={{ marginBottom:60 }}>
          <div style={{ backgroun255,255,.09)", borderRadius:28, padding:"40px 36px" }}>
            <h2 style={{ textAlign:"center", fontSize:"1.45rem", fontWeight:800, 2>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-p:20 }}>
              {[
                { icon:"🎮", title:"تعلم تفاعلي",   desc:"تمارين وألعاب تعليمية ممتع
                { icon:"🔊", title:"قرلنصوص بصوت واضح" },
 بدرس" },
                { icon:"🤖", title:"ذكاءواك" },
              ].map((f, i) => (
                <div key={i} style={{ textAlign:"center", padding:"24px 16px", background:}>
                  <div style={{ fontSize:"2.4rem", marginBottoiv>
                  <h3 style={{ fontSize:"1rem", fontWeight:800, color:"#fff", marginBotto</h3>
                  <p style={{ fontSize:".83rem", color:"rgba(255,255,255,.}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ textAlign:"center", color:"rgba(255,255,255,.28)", fontSize:".83rem", fontWeight:600, padding07)" }}>
          <p>© 2026 الكتب الافتراضية — جمقوق محفوظة</p>
          <p style={{ marginTop:6, color:"rgba>
        </footer>

      </div>
    </main>
  );
}

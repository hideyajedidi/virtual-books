"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const GRADES = [
  { id:1, title:"السنة الأولى",  subtitle:"1ère Année", emoji:"🌱", href:"/grade1/books", accent:"#f43f5e", shadow:"rgba(244,63,94,0.35)",   books:["قراءة","تمارين","رياضيات"],                  desc:"اكتشف الحروف والأرقام والكلمات الأولى" },
  { id:2, title:"السنة الثانية", subtitle:"2ème Année", emoji:"", href:"/grade2/books", accent:"#3b82f6", shadow:"rgba(59,130,246,0.35)",   books:["قراءة","تمارين","رياضيات"],                  desc:"طور مهاراتك في القراءة والحساب" },
  { id:3, title:"السنة الثالثة",subtitle:"3ème Année", emoji:"", href:"/grade3/books", accent:"#10b981", shadow:"rgba(16,185,129,0.35)",   books:["قراءة","تمارين","رياضيات","فرنسية","إيقاظ"],desc:"تعمق في العلوم واللغات والرياضيات" },
];
const STATS = [
  { value:11,   suffix:"",  label:"كتابا تفاعليا", icon:"" },
  { value:526,  suffix:"",  label:"درسا متاحا",    icon:"" },
  { value:1410, suffix:"+", label:"تمرينا وسؤالا", icon:"" },
  { value:3,    suffix:"",  label:"مستويات دراسية",  icon:"" },
];
// Deterministic  no Math.random, safe for SSR
const PARTICLES = Array.from({length:30},(_,i)=>({
  id:i,
  left:`${(i*137.508)%100}%`,
  size:`${((i*73.1)%6)+2}px`,
  duration:`${((i*51.3)%14)+8}s`,
  delay:`${((i*29.7)%10)}s`,
  opacity:((i*11.9)%40)/100+0.1,
}));

function StatCard({stat,index,visible}:{stat:typeof STATS[0];index:number;visible:boolean}){
  const [count,setCount]=useState(0);
  useEffect(()=>{
    if(!visible)return;
    let start:number|null=null;
    const step=(ts:number)=>{
      if(!start)start=ts;
      const p=Math.min((ts-start)/1600,1);
      setCount(Math.floor(p*stat.value));
      if(p<1)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },[visible,stat.value]);
  return(
    <div style={{background:"rgba(255,255,255,0.07)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:20,padding:"28px 20px",textAlign:"center",opacity:visible?1:0,transform:visible?"translateY(0)":"translateY(30px)",transition:`all 0.6s cubic-bezier(.22,1,.36,1) ${index*0.1}s`}}>
      <div style={{fontSize:"2rem",marginBottom:10}}>{stat.icon}</div>
      <div style={{fontSize:"2.4rem",fontWeight:900,color:"#fff",lineHeight:1}}>{count}{stat.suffix}</div>
      <div style={{fontSize:"0.82rem",color:"rgba(255,255,255,0.55)",marginTop:8,fontWeight:700}}>{stat.label}</div>
    </div>
  );
}

export default function Home(){
  const [mounted,setMounted]=useState(false);
  const [hovered,setHovered]=useState<number|null>(null);
  const [heroVisible,setHeroVisible]=useState(false);
  const [cardsVisible,setCardsVisible]=useState(false);
  const [statsVisible,setStatsVisible]=useState(false);
  const statsRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    setMounted(true);
    setTimeout(()=>setHeroVisible(true),80);
    setTimeout(()=>setCardsVisible(true),350);
    const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting)setStatsVisible(true);},{threshold:0.2});
    if(statsRef.current)obs.observe(statsRef.current);
    const onMove=(e:MouseEvent)=>{
      document.documentElement.style.setProperty("--mx",`${(e.clientX/window.innerWidth-0.5)*50}px`);
      document.documentElement.style.setProperty("--my",`${(e.clientY/window.innerHeight-0.5)*50}px`);
    };
    window.addEventListener("mousemove",onMove);
    return()=>{obs.disconnect();window.removeEventListener("mousemove",onMove);};
  },[]);

  return(
    <main style={{minHeight:"100vh",background:"linear-gradient(135deg,#0f172a 0%,#1e1b4b 40%,#312e81 70%,#1e1b4b 100%)",color:"#fff",fontFamily:'"Baloo 2","Nunito",Arial,sans-serif',direction:"rtl",overflowX:"hidden",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800;900&display=swap');
        :root{--mx:0px;--my:0px}*{box-sizing:border-box;margin:0;padding:0}
        @keyframes floatUp{from{transform:translateY(100vh) scale(0);opacity:0}20%{opacity:.5}80%{opacity:.5}to{transform:translateY(-10vh) scale(1);opacity:0}}
        @keyframes blobFloat{0%{transform:translate(var(--mx),var(--my)) scale(1)}50%{transform:translate(calc(var(--mx)*1.3),calc(var(--my)*1.3)) scale(1.1) rotate(10deg)}100%{transform:translate(var(--mx),var(--my)) scale(1)}}
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.3)}50%{box-shadow:0 0 0 14px rgba(255,255,255,0)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes cardIn{from{opacity:0;transform:translateY(60px) scale(.92)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes scrollDot{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(10px);opacity:.3}}
        .vb-card:hover .vb-arrow{transform:translateX(-8px)!important}
        a{text-decoration:none;color:inherit}
      `}</style>

      {/* Blobs */}
      <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden"}}>
        {[{w:600,h:600,bg:"#4f46e5",top:"-150px",left:"-150px",dur:14},{w:500,h:500,bg:"#ec4899",bottom:"-100px",right:"-100px",dur:17},{w:350,h:350,bg:"#f59e0b",top:"35%",right:"15%",dur:20},{w:250,h:250,bg:"#10b981",top:"60%",left:"8%",dur:12}].map((b,i)=>(
          <div key={i} style={{position:"absolute",width:b.w,height:b.h,background:b.bg,borderRadius:"50%",filter:"blur(80px)",opacity:.45,top:(b as any).top,left:(b as any).left,bottom:(b as any).bottom,right:(b as any).right,animation:`blobFloat ${b.dur}s ease-in-out infinite`,animationDelay:`${-i*3}s`}}/>
        ))}
      </div>

      {/* Particles  client only */}
      {mounted&&(
        <div style={{position:"fixed",inset:0,zIndex:1,pointerEvents:"none"}}>
          {PARTICLES.map(p=>(
            <div key={p.id} style={{position:"absolute",left:p.left,bottom:"-10px",width:p.size,height:p.size,background:"#fff",boxShadow:"0 0 8px #fff,0 0 16px #818cf8",borderRadius:"50%",animation:`floatUp ${p.duration} linear infinite`,animationDelay:p.delay,opacity:p.opacity}}/>
          ))}
        </div>
      )}

      <div style={{position:"relative",zIndex:10,maxWidth:1100,margin:"0 auto",padding:"0 24px 80px"}}>

        {/* HERO */}
        <section style={{textAlign:"center",padding:"80px 20px 64px",opacity:heroVisible?1:0,transform:heroVisible?"translateY(0)":"translateY(-30px)",transition:"all .8s cubic-bezier(.22,1,.36,1)"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,255,255,.1)",border:"1px solid rgba(255,255,255,.2)",borderRadius:999,padding:"8px 22px",fontSize:".85rem",fontWeight:700,color:"rgba(255,255,255,.85)",marginBottom:28,backdropFilter:"blur(8px)"}}>
            <span style={{animation:"bounce 2s ease-in-out infinite",display:"inline-block"}}></span>
            منصة تعليمية تفاعلية للمرحلة الابتدائية
          </div>
          <h1 style={{fontSize:"clamp(3rem,7vw,5.2rem)",fontWeight:900,lineHeight:1.15,marginBottom:20,background:"linear-gradient(135deg,#fff 0%,#c7d2fe 30%,#a78bfa 60%,#f9a8d4 100%)",backgroundSize:"200% auto",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text",animation:"shimmer 4s linear infinite",filter:"drop-shadow(0 0 24px rgba(139,92,246,.5))"}}>
            الكتب الافتراضية
          </h1>
          <p style={{fontSize:"clamp(1.05rem,2.5vw,1.35rem)",color:"rgba(255,255,255,.72)",fontWeight:600,maxWidth:560,margin:"0 auto 12px",lineHeight:1.75}}>اختر مستواك الدراسي وابدأ رحلة التعلم الممتعة </p>
          <p style={{fontSize:".9rem",color:"rgba(255,255,255,.38)",fontWeight:600}}>Plateforme pédagogique interactive  Primaire 1ère, 2ème &amp; 3ème année</p>
          <div style={{marginTop:52,display:"flex",flexDirection:"column",alignItems:"center",gap:8,color:"rgba(255,255,255,.35)",fontSize:".78rem",fontWeight:700}}>
            <div style={{width:26,height:42,border:"2px solid rgba(255,255,255,.2)",borderRadius:13,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"6px 0"}}>
              <div style={{width:4,height:8,background:"rgba(255,255,255,.5)",borderRadius:2,animation:"scrollDot 1.6s ease-in-out infinite"}}/>
            </div>
            <span>اسحب للأسفل</span>
          </div>
        </section>

        {/* GRADE CARDS */}
        <section style={{marginBottom:80}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:28}}>
            {GRADES.map((g,i)=>{
              const on=hovered===g.id;
              return(
                <Link key={g.id} href={g.href} onMouseEnter={()=>setHovered(g.id)} onMouseLeave={()=>setHovered(null)} style={{display:"block",opacity:cardsVisible?1:0,animation:cardsVisible?`cardIn .7s cubic-bezier(.22,1,.36,1) ${i*.15}s both`:"none"}}>
                  <div className="vb-card" style={{background:on?`linear-gradient(135deg,${g.accent}20,${g.accent}0a)`:"rgba(255,255,255,.05)",backdropFilter:"blur(16px)",border:`1.5px solid ${on?g.accent+"70":"rgba(255,255,255,.1)"}`,borderRadius:28,padding:"40px 32px",textAlign:"center",cursor:"pointer",transition:"all .4s cubic-bezier(.22,1,.36,1)",transform:on?"translateY(-14px) scale(1.03)":"translateY(0) scale(1)",boxShadow:on?`0 32px 64px ${g.shadow},0 0 0 1px ${g.accent}30`:"0 4px 24px rgba(0,0,0,.2)",position:"relative",overflow:"hidden"}}>
                    <div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:"60%",height:2,background:`linear-gradient(90deg,transparent,${g.accent},transparent)`,opacity:on?1:0,transition:"opacity .4s"}}/>
                    <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(255,255,255,.07) 0%,transparent 60%)",opacity:on?1:0,transition:"opacity .4s",pointerEvents:"none"}}/>
                    <div style={{fontSize:"4.5rem",marginBottom:18,display:"inline-block",transition:"transform .4s cubic-bezier(.22,1,.36,1)",transform:on?"scale(1.3) rotate(10deg)":"scale(1)",filter:on?`drop-shadow(0 8px 20px ${g.accent}90)`:"none"}}>{g.emoji}</div>
                    <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:36,height:36,borderRadius:"50%",background:g.accent,color:"#fff",fontWeight:900,fontSize:"1rem",marginBottom:12,boxShadow:`0 4px 14px ${g.shadow}`}}>{g.id}</div>
                    <h2 style={{fontSize:"1.85rem",fontWeight:900,color:"#fff",marginBottom:4,lineHeight:1.2}}>{g.title}</h2>
                    <p style={{fontSize:".88rem",color:"rgba(255,255,255,.45)",fontWeight:700,marginBottom:14}}>{g.subtitle}</p>
                    <p style={{fontSize:".9rem",color:"rgba(255,255,255,.62)",fontWeight:600,lineHeight:1.65,marginBottom:22}}>{g.desc}</p>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",marginBottom:28}}>
                      {g.books.map(b=><span key={b} style={{background:`${g.accent}1a`,border:`1px solid ${g.accent}40`,color:on?"#fff":"rgba(255,255,255,.65)",borderRadius:999,padding:"4px 12px",fontSize:".76rem",fontWeight:700,transition:"all .3s"}}>{b}</span>)}
                    </div>
                    <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"12px 28px",borderRadius:999,background:on?g.accent:"rgba(255,255,255,.1)",color:"#fff",fontWeight:800,fontSize:"1rem",transition:"all .3s cubic-bezier(.22,1,.36,1)",boxShadow:on?`0 8px 24px ${g.shadow}`:"none",animation:on?"none":"pulse 2.5s infinite"}}>
                      <span>تصفح الكتب</span>
                      <span className="vb-arrow" style={{transition:"transform .3s",display:"inline-block"}}></span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* STATS */}
        <section ref={statsRef} style={{marginBottom:80}}>
          <div style={{textAlign:"center",marginBottom:36,opacity:statsVisible?1:0,transform:statsVisible?"translateY(0)":"translateY(20px)",transition:"all .6s ease"}}>
            <h2 style={{fontSize:"1.55rem",fontWeight:800,color:"rgba(255,255,255,.9)",marginBottom:8}}>المنصة بالأرقام </h2>
            <p style={{color:"rgba(255,255,255,.4)",fontWeight:600,fontSize:".88rem"}}>محتوى تعليمي شامل لجميع المستويات</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:20}}>
            {STATS.map((s,i)=><StatCard key={i} stat={s} index={i} visible={statsVisible}/>)}
          </div>
        </section>

        {/* FEATURES */}
        <section style={{marginBottom:60}}>
          <div style={{background:"rgba(255,255,255,.04)",backdropFilter:"blur(12px)",border:"1px solid rgba(255,255,255,.09)",borderRadius:28,padding:"40px 36px"}}>
            <h2 style={{textAlign:"center",fontSize:"1.45rem",fontWeight:800,color:"rgba(255,255,255,.9)",marginBottom:32}}>لماذا الكتب الافتراضية </h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:20}}>
              {[{icon:"",title:"تعلم تفاعلي",desc:"تمارين وألعاب تعليمية ممتعة"},{icon:"",title:"قراءة صوتية",desc:"استمع إلى النصوص بصوت واضح"},{icon:"",title:"تتبع التقدم",desc:"راقب تطورك درسا بدرس"},{icon:"",title:"ذكاء اصطناعي",desc:"تكيف المحتوى مع مستواك"}].map((f,i)=>(
                <div key={i} style={{textAlign:"center",padding:"24px 16px",background:"rgba(255,255,255,.04)",borderRadius:20,border:"1px solid rgba(255,255,255,.07)"}}>
                  <div style={{fontSize:"2.4rem",marginBottom:12}}>{f.icon}</div>
                  <h3 style={{fontSize:"1rem",fontWeight:800,color:"#fff",marginBottom:8}}>{f.title}</h3>
                  <p style={{fontSize:".83rem",color:"rgba(255,255,255,.48)",fontWeight:600,lineHeight:1.65}}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer style={{textAlign:"center",color:"rgba(255,255,255,.28)",fontSize:".83rem",fontWeight:600,paddingTop:20,borderTop:"1px solid rgba(255,255,255,.07)"}}>
          <p> 2026 الكتب الافتراضية  جميع الحقوق محفوظة</p>
          <p style={{marginTop:6,color:"rgba(255,255,255,.18)"}}>Projet PFE  EDUCA  Développé avec </p>
        </footer>

      </div>
    </main>
  );
}

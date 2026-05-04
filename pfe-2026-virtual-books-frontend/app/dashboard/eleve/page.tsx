"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getUser, authFetch, API } from "@/lib/auth";
import Link from "next/link";

type Tab = "home" | "books" | "homeworks" | "progress";

const GRADE_NAMES: Record<number,string>  = { 1:"الأولى", 2:"الثانية", 3:"الثالثة" };
const GRADE_COLORS: Record<number,string> = { 1:"#f43f5e", 2:"#3b82f6", 3:"#10b981" };
const GRADE_EMOJI: Record<number,string>  = { 1:"", 2:"", 3:"" };

function ProgressBar({ value, color="#3d1f6e", height=8 }: any) {
  return (
    <div style={{ background:"rgba(61,31,110,0.15)", borderRadius:99, height }}>
      <div style={{ background:color, borderRadius:99, height, width:`${Math.min(value||0,100)}%`, transition:"width 0.6s ease" }} />
    </div>
  );
}

function StatusColor(daysLeft: number, status: string) {
  if (status === "expired") return "#ef4444";
  if (status === "urgent")  return "#ef4444";
  if (status === "soon")    return "#f59e0b";
  return "#10b981";
}


//  HOME TAB 
function HomeTab({ dashboard, studentId, onTabChange }: { dashboard:any; studentId:number; onTabChange:(t:Tab)=>void }) {
  if (!dashboard) return <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}></div>;
  const { student, stats, recentSessions, lastLesson } = dashboard;
  const gc = GRADE_COLORS[student.grade];

  return (
    <div>
      {/* Hero */}
      <div style={{ background:`linear-gradient(135deg,${gc}20,${gc}08)`, border:`1px solid ${gc}30`, borderRadius:20, padding:"24px 28px", marginBottom:24, display:"flex", alignItems:"center", gap:20 }}>
        <div style={{ width:64, height:64, borderRadius:18, background:`linear-gradient(135deg,${gc},${gc}99)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2rem", flexShrink:0 }}>
          🧒
        </div>
        <div>
          <h1 style={{ margin:"0 0 4px", fontSize:"1.4rem", fontWeight:900 }}>مرحبا {student.firstName}! </h1>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ background:`${gc}25`, color:gc, border:`1px solid ${gc}40`, borderRadius:20, padding:"3px 14px", fontSize:"0.82rem", fontWeight:800 }}>
              السنة {GRADE_NAMES[student.grade]}
            </span>
            {stats.unseenHomeworks > 0 && (
              <span style={{ background:"#ef4444", color:"#3d1f6e", borderRadius:20, padding:"3px 12px", fontSize:"0.78rem", fontWeight:800, cursor:"pointer" }} onClick={()=>onTabChange("homeworks")}>
                 {stats.unseenHomeworks} واجب جديد
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:14, marginBottom:24 }}>
        {[
          { label:"النجوم",   value:stats.totalStars,        icon:"⭐", color:"#fbbf24" },
          { label:"الإنجاز",  value:`${stats.avgCompletion}%`, icon:"📈", color:gc },
          { label:"الواجبات", value:stats.unseenHomeworks,   icon:"📝", color:"#f59e0b" },
        ].map(s=>(
          <div key={s.label} style={{ background:"#f3f1fb", border:`1px solid ${s.color}22`, borderRadius:16, padding:"18px 14px", textAlign:"center", cursor:"pointer" }} onClick={()=>s.label==="الواجبات"?onTabChange("homeworks"):undefined}>
            <div style={{ fontSize:"1.8rem" }}>{s.icon}</div>
            <div style={{ fontSize:"1.6rem", fontWeight:900, color:s.color, marginTop:4 }}>{s.value}</div>
            <div style={{ color:"#54595f", fontSize:"0.72rem", marginTop:3, fontWeight:700 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Last lesson */}
      {lastLesson && (
        <div style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.12)", borderRadius:16, padding:"18px 20px", marginBottom:20 }}>
          <div style={{ color:"#54595f", fontSize:"0.78rem", fontWeight:700, marginBottom:8 }}>آخر درس تعلمته </div>
          <div style={{ fontWeight:800, fontSize:"0.95rem" }}>{lastLesson.title}</div>
          <div style={{ color:"#54595f", fontSize:"0.8rem", marginTop:3 }}>{lastLesson.unit}</div>
          <button onClick={()=>onTabChange("books")} style={{ marginTop:12, background:`linear-gradient(135deg,${gc},${gc}cc)`, border:"none", color:"#3d1f6e", borderRadius:10, padding:"8px 20px", cursor:"pointer", fontWeight:800, fontSize:"0.85rem", fontFamily:"inherit" }}>
            متابعة التعلم 
          </button>
        </div>
      )}

      {/* Quick access */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <div onClick={()=>onTabChange("books")} style={{ background:`${gc}15`, border:`1px solid ${gc}30`, borderRadius:16, padding:"20px", cursor:"pointer", textAlign:"center", transition:"all 0.15s" }}
          onMouseEnter={e=>(e.currentTarget as HTMLDivElement).style.transform="translateY(-3px)"}
          onMouseLeave={e=>(e.currentTarget as HTMLDivElement).style.transform="none"}>
          <div style={{ fontSize:"2.5rem", marginBottom:8 }}></div>
          <div style={{ fontWeight:800, fontSize:"0.9rem" }}>كتبي</div>
          <div style={{ color:"#54595f", fontSize:"0.75rem", marginTop:3 }}>مكتبتي الشخصية</div>
        </div>
        <div onClick={()=>onTabChange("homeworks")} style={{ background:"rgba(245,158,11,0.12)", border:"1px solid rgba(245,158,11,0.25)", borderRadius:16, padding:"20px", cursor:"pointer", textAlign:"center", transition:"all 0.15s" }}
          onMouseEnter={e=>(e.currentTarget as HTMLDivElement).style.transform="translateY(-3px)"}
          onMouseLeave={e=>(e.currentTarget as HTMLDivElement).style.transform="none"}>
          <div style={{ fontSize:"2.5rem", marginBottom:8 }}></div>
          <div style={{ fontWeight:800, fontSize:"0.9rem" }}>واجباتي</div>
          <div style={{ color:"#54595f", fontSize:"0.75rem", marginTop:3 }}>
            {stats.unseenHomeworks > 0 ? <span style={{ color:"#ef4444", fontWeight:800 }}>{stats.unseenHomeworks} جديد </span> : "لا واجبات جديدة"}
          </div>
        </div>
      </div>
    </div>
  );
}


//  BOOKS TAB 
function BooksTab({ studentId, grade }: { studentId:number; grade:number }) {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const gc = GRADE_COLORS[grade];

  useEffect(() => {
    authFetch(`${API}/child/${studentId}/books`).then(r=>r.json()).then(d=>{ setBooks(Array.isArray(d)?d:[]); setLoading(false); }).catch(()=>setLoading(false));
  }, [studentId]);

  if (loading) return <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}> جاري التحميل...</div>;

  return (
    <div>
      <h1 style={{ margin:"0 0 6px", fontSize:"1.2rem", fontWeight:900 }}>مكتبتي </h1>
      <p style={{ margin:"0 0 24px", color:"#54595f", fontSize:"0.82rem" }}>
        السنة {GRADE_NAMES[grade]}  {books.length} {books.length === 1 ? "كتاب" : "كتب"}
      </p>

      {books.length === 0 ? (
        <div style={{ textAlign:"center", color:"#c8bde0", padding:"80px 0" }}>
          <div style={{ fontSize:"3rem", marginBottom:12 }}></div>
          لا توجد كتب لهذا المستوى
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:18 }}>
          {books.map((book:any)=>(
            <Link key={book.id} href={`/grade${grade}/books/${book.slug}/lessons`} style={{ textDecoration:"none" }}>
              <div style={{ background:"#f3f1fb", border:`1.5px solid ${gc}25`, borderRadius:20, padding:"24px 20px", cursor:"pointer", transition:"all 0.18s" }}
                onMouseEnter={e=>{ const el=e.currentTarget as HTMLDivElement; el.style.transform="translateY(-5px)"; el.style.borderColor=`${gc}55`; el.style.background="rgba(61,31,110,0.12)"; }}
                onMouseLeave={e=>{ const el=e.currentTarget as HTMLDivElement; el.style.transform="none"; el.style.borderColor=`${gc}25`; el.style.background="#f3f1fb"; }}
              >
                {/* Book cover / emoji */}
                <div style={{ width:"100%", height:100, borderRadius:14, background:`linear-gradient(135deg,${gc}30,${gc}10)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"3rem", marginBottom:16 }}>
                  {book.emoji || ""}
                </div>

                <div style={{ fontWeight:900, fontSize:"0.95rem", marginBottom:4 }}>{book.title}</div>
                {book.titleAr && <div style={{ color:"#54595f", fontSize:"0.78rem", marginBottom:12 }}>{book.titleAr}</div>}

                {/* Progress bar */}
                <div style={{ marginBottom:10 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ color:"#54595f", fontSize:"0.72rem", fontWeight:700 }}>التقدم</span>
                    <span style={{ color:gc, fontSize:"0.72rem", fontWeight:900 }}>{book.completionRate||0}%</span>
                  </div>
                  <ProgressBar value={book.completionRate||0} color={gc} height={6} />
                </div>

                {book.lastLesson && (
                  <div style={{ color:"#9e8fc0", fontSize:"0.72rem", marginBottom:12 }}>
                     {book.lastLesson}
                  </div>
                )}

                <div style={{ background:`${gc}20`, color:gc, borderRadius:10, padding:"8px 14px", textAlign:"center", fontWeight:800, fontSize:"0.82rem" }}>
                  {(book.completionRate||0) > 0 ? "متابعة " : "ابدأ الآن "}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}


//  HOMEWORKS TAB 
function HomeworksTab({ studentId }: { studentId:number }) {
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState<"active"|"expired">("active");

  useEffect(() => { load(); }, [studentId]);

  async function load() {
    const r = await authFetch(`${API}/child/${studentId}/homeworks`);
    if (r.ok) setHomeworks(await r.json());
    setLoading(false);
  }

  async function handleSeen(hw: any) {
    if (!hw.seen) {
      await authFetch(`${API}/child/${studentId}/homeworks/${hw.homeworkId}/seen`, { method:"PATCH" });
      setHomeworks(prev => prev.map(h => h.homeworkId===hw.homeworkId ? {...h, seen:true} : h));
    }
  }

  async function handleStart(hw: any) {
    await authFetch(`${API}/child/${studentId}/homeworks/${hw.homeworkId}/start`, { method:"PATCH" });
    setHomeworks(prev => prev.map(h => h.homeworkId===hw.homeworkId ? {...h, seen:true, startedAt:new Date()} : h));
  }

  const active  = homeworks.filter(h => h.status !== "expired");
  const expired = homeworks.filter(h => h.status === "expired");
  const shown   = filter === "active" ? active : expired;
  const unseen  = active.filter(h => !h.seen).length;

  if (loading) return <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}></div>;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h1 style={{ margin:"0 0 4px", fontSize:"1.2rem", fontWeight:900 }}>واجباتي </h1>
          <p style={{ margin:0, color:"#9e8fc0", fontSize:"0.82rem" }}>{active.length} واجب نشط</p>
        </div>
        {unseen > 0 && <span style={{ background:"#ef4444", color:"#3d1f6e", borderRadius:20, padding:"4px 14px", fontSize:"0.82rem", fontWeight:800 }}> {unseen} جديد</span>}
      </div>

      {/* Filter */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        <button onClick={()=>setFilter("active")} style={{ padding:"8px 18px", borderRadius:10, border:"none", background:filter==="active"?"linear-gradient(135deg,#3d1f6e,#5a2fa0)":"rgba(61,31,110,0.15)", color:"#3d1f6e", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>
           الحالية ({active.length})
        </button>
        <button onClick={()=>setFilter("expired")} style={{ padding:"8px 18px", borderRadius:10, border:"none", background:filter==="expired"?"rgba(239,68,68,0.3)":"rgba(61,31,110,0.15)", color:"#3d1f6e", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>
           المنتهية ({expired.length})
        </button>
      </div>

      {shown.length === 0 ? (
        <div style={{ textAlign:"center", color:"#c8bde0", padding:"60px 0" }}>
          <div style={{ fontSize:"3rem", marginBottom:12 }}></div>
          {filter==="active" ? "لا توجد واجبات حالية" : "لا توجد واجبات منتهية"}
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {shown.map((hw:any) => {
            const statusColor = StatusColor(hw.daysLeft, hw.status);
            const homework = hw.homework;
            return (
              <div key={hw.id} onClick={()=>handleSeen(hw)} style={{ background:!hw.seen?"rgba(99,102,241,0.1)":"#f8f7ff", border:`1.5px solid ${!hw.seen?"rgba(99,102,241,0.35)":"rgba(61,31,110,0.12)"}`, borderRadius:18, padding:"20px 22px", transition:"all 0.15s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                  <div style={{ flex:1 }}>
                    {/* Header */}
                    <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:8, flexWrap:"wrap" }}>
                      {!hw.seen && <span style={{ background:"#3d1f6e", color:"#3d1f6e", borderRadius:20, padding:"2px 10px", fontSize:"0.72rem", fontWeight:800 }}> جديد</span>}
                      <span style={{ background:"rgba(16,185,129,0.2)", color:"#f5c842", border:"1px solid rgba(16,185,129,0.3)", borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800 }}>{homework?.subject}</span>
                      <span style={{ background:`${statusColor}20`, color:statusColor, border:`1px solid ${statusColor}40`, borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800 }}>
                        {hw.status==="expired" ? " منتهي" : hw.status==="urgent" ? " عاجل" : hw.status==="soon" ? " قريبا" : " متاح"}
                      </span>
                    </div>

                    {/* Instruction */}
                    <p style={{ margin:"0 0 8px", fontWeight:700, fontSize:"0.95rem", lineHeight:1.5 }}>{homework?.instruction}</p>

                    {/* Target lesson */}
                    {homework?.targetLessonTitle && (
                      <div style={{ background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:10, padding:"8px 12px", marginBottom:8 }}>
                        <span style={{ color:"#f5c842", fontSize:"0.8rem", fontWeight:700 }}> الدرس المستهدف: {homework.targetLessonTitle}</span>
                      </div>
                    )}

                    {/* Class */}
                    <div style={{ color:"#54595f", fontSize:"0.78rem" }}> {homework?.classroom?.name}</div>
                  </div>

                  {/* Deadline */}
                  <div style={{ textAlign:"center", minWidth:70, marginRight:12 }}>
                    <div style={{ fontSize:"1.8rem" }}>{hw.status==="expired"?"":hw.status==="urgent"?"":hw.status==="soon"?"":""}</div>
                    <div style={{ color:statusColor, fontWeight:900, fontSize:"0.85rem", marginTop:4 }}>
                      {hw.status==="expired" ? "منتهي" : hw.daysLeft===0 ? "اليوم!" : hw.daysLeft===1 ? "غدا" : `${hw.daysLeft} أيام`}
                    </div>
                    <div style={{ color:"#9e8fc0", fontSize:"0.7rem" }}>
                      {new Date(homework?.dueDate).toLocaleDateString("ar-DZ")}
                    </div>
                  </div>
                </div>

                {/* Action */}
                {hw.status !== "expired" && (
                  <div style={{ display:"flex", justifyContent:"flex-end" }}>
                    {hw.startedAt
                      ? <span style={{ color:"#86efac", fontSize:"0.82rem", fontWeight:700 }}> تم البدء</span>
                      : <button onClick={(e)=>{ e.stopPropagation(); handleStart(hw); }} style={{ background:`linear-gradient(135deg,#3d1f6e,#5a2fa0)`, border:"none", color:"#3d1f6e", borderRadius:12, padding:"10px 24px", cursor:"pointer", fontWeight:800, fontSize:"0.88rem", fontFamily:"inherit", boxShadow:"0 4px 16px rgba(99,102,241,0.4)" }}>
                          ابدأ الآن 
                        </button>
                    }
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


//  PROGRESS TAB 
function ProgressTab({ studentId }: { studentId:number }) {
  const [progress, setProgress] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    authFetch(`${API}/child/${studentId}/progress`).then(r=>r.json()).then(d=>{ setProgress(Array.isArray(d)?d:[]); setLoading(false); }).catch(()=>setLoading(false));
  }, [studentId]);

  const avgCompletion = progress.length
    ? Math.round(progress.reduce((s,p)=>s+Number(p.unitCompletionRate||0),0)/progress.length)
    : 0;

  function pColor(pct: number) {
    if (pct >= 75) return "#10b981";
    if (pct >= 40) return "#f59e0b";
    return "#3d1f6e";
  }

  if (loading) return <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}></div>;

  return (
    <div>
      <h1 style={{ margin:"0 0 6px", fontSize:"1.2rem", fontWeight:900 }}>تقدمي </h1>
      <p style={{ margin:"0 0 24px", color:"#54595f", fontSize:"0.82rem" }}>{progress.length} وحدة  متوسط {avgCompletion}%</p>

      {/* Overall */}
      <div style={{ background:"#f3f1fb", borderRadius:16, padding:"20px", marginBottom:24 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
          <span style={{ fontWeight:800 }}>الإنجاز الإجمالي</span>
          <span style={{ color:pColor(avgCompletion), fontWeight:900, fontSize:"1.1rem" }}>{avgCompletion}%</span>
        </div>
        <ProgressBar value={avgCompletion} color={pColor(avgCompletion)} height={12} />
      </div>

      {progress.length === 0 ? (
        <div style={{ textAlign:"center", color:"#c8bde0", padding:"60px 0" }}>لا توجد بيانات بعد </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {progress.map((p:any)=>{
            const pct = Math.min(Number(p.unitCompletionRate)||0, 100);
            const c = pColor(pct);
            return (
              <div key={p.id} style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:14, padding:"16px 20px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontWeight:800, fontSize:"0.9rem" }}>{p.unitTitle}</span>
                  <span style={{ color:c, fontWeight:900 }}>{pct}%</span>
                </div>
                <ProgressBar value={pct} color={c} />
                <div style={{ display:"flex", gap:16, marginTop:8, color:"#9e8fc0", fontSize:"0.75rem", fontWeight:600 }}>
                  <span> {p.lessonsCompleted}/{p.totalLessons} درس</span>
                  {p.lastAccessedAt && <span> {new Date(p.lastAccessedAt).toLocaleDateString("ar-DZ")}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


//  MAIN 
export default function EleveDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [me, setMe]           = useState<any>(null);
  const [studentId, setStudentId] = useState<number|null>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [tab, setTab]         = useState<Tab>("home");

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== "parent") { router.push("/login"); return; }
    setMe(user);

    const sid = user.childStudentId;
    if (!sid) { router.push("/dashboard/parent"); return; }
    setStudentId(sid);

    // Lire le tab depuis l'URL
    const urlTab = searchParams.get("tab") as Tab | null;
    if (urlTab && ["home","books","homeworks","progress"].includes(urlTab)) setTab(urlTab);

    authFetch(`${API}/child/${sid}/dashboard`)
      .then(r => r.ok ? r.json() : null)
      .then(d => setDashboard(d))
      .catch(() => {});
  }, []);

  const student = dashboard?.student;
  const grade   = student?.grade || 1;
  const gc      = GRADE_COLORS[grade];
  const unseen  = dashboard?.stats?.unseenHomeworks || 0;

  const NAV = [
    { key:"home",      icon:"", label:"الرئيسية" },
    { key:"books",     icon:"", label:"كتبي" },
    { key:"homeworks", icon:"", label:"واجباتي", badge: unseen },
    { key:"progress",  icon:"", label:"تقدمي" },
  ];

  if (!studentId) return (
    <main style={{ minHeight:"100vh", background:"#ffffff", display:"flex", alignItems:"center", justifyContent:"center", color:"#3d1f6e", fontFamily:"Nunito, sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:"3rem", marginBottom:12 }}></div>
        <p>لم يتم ربط حساب بطالب</p>
        <button onClick={()=>router.push("/dashboard/parent")} style={{ background:"#3d1f6e", border:"none", color:"#3d1f6e", borderRadius:10, padding:"10px 24px", cursor:"pointer", fontFamily:"inherit", fontWeight:700, marginTop:12 }}>
          العودة
        </button>
      </div>
    </main>
  );

  return (
    <main style={{ minHeight:"100vh", background:"#ffffff", color:"#3d1f6e", fontFamily:"Nunito, sans-serif", direction:"rtl", display:"flex" }}>
      {/* Sidebar */}
      <aside style={{ width:220, background:"#3d1f6e", borderLeft:"1px solid rgba(61,31,110,0.15)", padding:"24px 14px", display:"flex", flexDirection:"column", gap:6, position:"sticky", top:0, height:"100vh" }}>
        {/* Avatar */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8, marginBottom:24, padding:"0 6px" }}>
          <div style={{ width:52, height:52, borderRadius:16, background:`linear-gradient(135deg,${gc},${gc}99)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.8rem" }}>
            🧒
          </div>
          <div style={{ textAlign:"center" }}>
            <div style={{ fontWeight:900, fontSize:"0.9rem" }}>{student?.firstName} {student?.lastName}</div>
            <div style={{ color:gc, fontSize:"0.72rem", fontWeight:800, marginTop:2 }}>السنة {GRADE_NAMES[grade]}</div>
          </div>
        </div>

        {NAV.map(item=>(
          <button key={item.key} onClick={()=>setTab(item.key as Tab)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:12, border:"none", background:tab===item.key?`${gc}20`:"transparent", outline:tab===item.key?`1px solid ${gc}40`:"1px solid transparent", color:tab===item.key?gc:"rgba(255,255,255,0.45)", fontWeight:700, fontSize:"0.88rem", cursor:"pointer", fontFamily:"inherit", textAlign:"right", position:"relative" }}>
            <span>{item.icon}</span>
            {item.label}
            {(item as any).badge > 0 && (
              <span style={{ marginRight:"auto", background:"#ef4444", color:"#3d1f6e", borderRadius:20, padding:"1px 7px", fontSize:"0.7rem", fontWeight:800 }}>{(item as any).badge}</span>
            )}
          </button>
        ))}

        <div style={{ marginTop:"auto" }}>
          <button onClick={()=>router.push("/dashboard/parent")} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:12, background:"#ede9f7", border:"none", color:"#54595f", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>
             حساب ولي الأمر
          </button>
        </div>
      </aside>

      {/* Content */}
      <div style={{ flex:1, padding:"28px 24px", overflowY:"auto" }}>
        {tab==="home"      && <HomeTab dashboard={dashboard} studentId={studentId} onTabChange={setTab} />}
        {tab==="books"     && student && <BooksTab studentId={studentId} grade={grade} />}
        {tab==="homeworks" && <HomeworksTab studentId={studentId} />}
        {tab==="progress"  && <ProgressTab studentId={studentId} />}
      </div>
    </main>
  );
}

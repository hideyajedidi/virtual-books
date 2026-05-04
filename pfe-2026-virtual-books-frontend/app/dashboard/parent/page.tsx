"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser, logout, authFetch, API } from "@/lib/auth";
import Link from "next/link";

export default function ParentDashboard() {
  const router = useRouter();
  const [me, setMe]           = useState<any>(null);
  const [child, setChild]     = useState<any>(null);
  const [progress, setProgress] = useState<any[]>([]);
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview"|"progress"|"homework">("overview");

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== "parent") { router.push("/login"); return; }
    setMe(user);
    if (user.childStudentId) {
      Promise.all([
        authFetch(`${API}/school/students`).then(r=>r.ok?r.json():[]).catch(()=>[]),
        authFetch(`${API}/child/${user.childStudentId}/progress`).then(r=>r.ok?r.json():[]).catch(()=>[]),
        authFetch(`${API}/child/${user.childStudentId}/homeworks`).then(r=>r.ok?r.json():[]).catch(()=>[]),
      ]).then(([students, prog, hw]) => {
        const found = Array.isArray(students) ? students.find((s:any)=>s.id===user.childStudentId) : null;
        setChild(found||null);
        setProgress(Array.isArray(prog)?prog:[]);
        setHomeworks(Array.isArray(hw)?hw:[]);
        setLoading(false);
      });
    } else { setLoading(false); }
  }, []);

  const avgCompletion = progress.length ? Math.round(progress.reduce((s:number,p:any)=>s+Number(p.unitCompletionRate||0),0)/progress.length) : 0;

  const tabs = [
    { key:"overview", label:"نظرة عامة", icon:"📊" },
    { key:"progress", label:"التقدم",    icon:"📈" },
    { key:"homework", label:"الواجبات",  icon:"📝" },
  ] as const;

  function hwStatus(hw: any) {
    const today = new Date(); today.setHours(0,0,0,0);
    const due = new Date(hw.homework?.dueDate||hw.dueDate);
    if (due < today) return { label:"منتهي", color:"#ef4444" };
    return { label:"جار", color:"#10b981" };
  }

  return (
    <main style={{ minHeight:"100vh", background:"#ffffff", color:"#3d1f6e", fontFamily:"Nunito, sans-serif", direction:"rtl" }}>
      <div style={{ display:"flex", minHeight:"100vh" }}>

        {/* Sidebar */}
        <aside style={{ width:240, background:"#3d1f6e", borderLeft:"1px solid rgba(61,31,110,0.15)", padding:"28px 16px", display:"flex", flexDirection:"column", gap:8, position:"sticky", top:0, height:"100vh" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28, padding:"0 8px" }}>
            <div style={{ width:42, height:42, borderRadius:12, background:"linear-gradient(135deg,#f59e0b,#d97706)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem" }}>👨‍👩‍👧</div>
            <div>
              <div style={{ fontWeight:900, fontSize:"0.9rem", color:"#ffffff", fontFamily:"Arial, Tahoma, sans-serif" }}>{me?.name}</div>
              <div style={{ color:"#fbbf24", fontSize:"0.72rem", fontWeight:600 }}>ولي أمر</div>
            </div>
          </div>

          {tabs.map(t=>(
            <button key={t.key} onClick={()=>setActiveTab(t.key)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:12, background:activeTab===t.key?"rgba(245,158,11,0.15)":"transparent", border:activeTab===t.key?"1px solid rgba(245,158,11,0.25)":"1px solid transparent", color:activeTab===t.key?"#fbbf24":"rgba(255,255,255,0.45)", fontWeight:700, fontSize:"0.88rem", cursor:"pointer", fontFamily:"inherit", textAlign:"right" }}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}

          {me?.childStudentId && (
            <Link href="/dashboard/eleve" style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 14px", borderRadius:12, background:"linear-gradient(135deg,rgba(245,158,11,0.25),rgba(245,158,11,0.1))", border:"1px solid rgba(245,158,11,0.4)", color:"#fbbf24", fontWeight:800, fontSize:"0.88rem", textDecoration:"none", marginTop:8 }}>
              🎒 فضاء الطالب
            </Link>
          )}

          <div style={{ marginTop:"auto", paddingTop:20 }}>
            <button onClick={logout} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:12, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", color:"#fca5a5", fontWeight:700, fontSize:"0.85rem", cursor:"pointer", fontFamily:"inherit" }}>
              🚪 خروج
            </button>
          </div>
        </aside>

        {/* Main */}
        <div style={{ flex:1, padding:"32px 28px", overflowY:"auto" }}>

          {/* Banner */}
          <div style={{ background:"linear-gradient(135deg,rgba(245,158,11,0.1),rgba(245,158,11,0.04))", border:"1px solid rgba(245,158,11,0.18)", borderRadius:18, padding:"18px 22px", marginBottom:28, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div style={{ display:"flex", alignItems:"center", gap:16 }}>
              <div style={{ fontSize:"2.8rem" }}>👨‍👩‍👧</div>
              <div>
                <div style={{ fontWeight:800, fontSize:"1rem", fontFamily:"Arial, Tahoma, sans-serif" }}>
                  {me?.name} — ولي أمر
                </div>
                <div style={{ color:"#f59e0b", fontSize:"0.88rem", marginTop:4, fontWeight:700, fontFamily:"Arial, Tahoma, sans-serif" }}>
                  {child ? `👦 ${child.firstName} ${child.lastName}` : me?.childStudentId ? `رقم الطالب: #${me.childStudentId}` : "لم يتم ربط حساب بطالب"}
                </div>
              </div>
            </div>
            {me?.childStudentId && (
              <Link href="/dashboard/eleve" style={{ background:"linear-gradient(135deg,#f59e0b,#d97706)", border:"none", color:"#3d1f6e", borderRadius:12, padding:"10px 22px", textDecoration:"none", fontWeight:800, fontSize:"0.88rem" }}>
                🎒 فضاء الطالب
              </Link>
            )}
          </div>

          {!me?.childStudentId ? (
            <div style={{ textAlign:"center", color:"#c8bde0", padding:"80px 0" }}>لا يوجد طالب مرتبط</div>
          ) : loading ? (
            <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}>جاري التحميل...</div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab==="overview" && (
                <>
                  {/* Stats */}
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:16, marginBottom:28 }}>
                    {[
                      { label:"متوسط الإنجاز", value:`${avgCompletion}%`, color:"#22d3ee" },
                      { label:"الواجبات",       value:homeworks.length,   color:"#f59e0b" },
                    ].map(s=>(
                      <div key={s.label} style={{ background:"#f3f1fb", border:`1px solid ${s.color}22`, borderRadius:18, padding:"22px 16px", textAlign:"center" }}>
                        <div style={{ fontSize:"1.9rem", fontWeight:900, color:s.color }}>{s.value}</div>
                        <div style={{ color:"#54595f", fontSize:"0.78rem", marginTop:6, fontWeight:700, fontFamily:"Arial, Tahoma, sans-serif" }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Last progress */}
                  {progress.length>0 && (
                    <div style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:18, padding:"22px 20px", marginBottom:20 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                        <h3 style={{ margin:0, fontSize:"0.95rem", fontWeight:800 }}>آخر الوحدات</h3>
                        <button onClick={()=>setActiveTab("progress")} style={{ background:"none", border:"none", color:"#fbbf24", fontSize:"0.82rem", cursor:"pointer", fontWeight:700, fontFamily:"inherit" }}>عرض الكل</button>
                      </div>
                      {progress.slice(0,3).map((p:any)=>{
                        const pct=Math.min(Number(p.unitCompletionRate)||0,100);
                        return (
                          <div key={p.id} style={{ marginBottom:14 }}>
                            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                              <span style={{ fontSize:"0.88rem", fontWeight:700, fontFamily:"Arial, Tahoma, sans-serif" }}>{p.unitTitle}</span>
                              <span style={{ fontSize:"0.82rem", fontWeight:800, color:pct>=80?"#86efac":pct>=40?"#fbbf24":"#fca5a5" }}>{pct}%</span>
                            </div>
                            <div style={{ background:"rgba(61,31,110,0.12)", borderRadius:99, height:7 }}>
                              <div style={{ background:pct>=80?"#10b981":pct>=40?"#f59e0b":"#3d1f6e", borderRadius:99, height:7, width:`${pct}%`, transition:"width 0.6s" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Last homeworks */}
                  {homeworks.length>0 && (
                    <div style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:18, padding:"22px 20px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                        <h3 style={{ margin:0, fontSize:"0.95rem", fontWeight:800 }}>آخر الواجبات</h3>
                        <button onClick={()=>setActiveTab("homework")} style={{ background:"none", border:"none", color:"#fbbf24", fontSize:"0.82rem", cursor:"pointer", fontWeight:700, fontFamily:"inherit" }}>عرض الكل</button>
                      </div>
                      {homeworks.slice(0,3).map((hw:any)=>{
                        const st = hwStatus(hw);
                        const h = hw.homework||hw;
                        return (
                          <div key={hw.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid rgba(61,31,110,0.08)" }}>
                            <div>
                              <div style={{ fontWeight:700, fontSize:"0.88rem", fontFamily:"Arial, Tahoma, sans-serif" }}>{h.instruction}</div>
                              <div style={{ color:"#9e8fc0", fontSize:"0.75rem", marginTop:3 }}>{h.subject} — {h.dueDate ? new Date(h.dueDate).toLocaleDateString("ar-DZ") : ""}</div>
                            </div>
                            <span style={{ background:`${st.color}20`, color:st.color, border:`1px solid ${st.color}40`, borderRadius:20, padding:"2px 10px", fontSize:"0.72rem", fontWeight:800 }}>{st.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {progress.length===0&&homeworks.length===0&&<div style={{ textAlign:"center", color:"#c8bde0", padding:"60px 0" }}>لا توجد بيانات بعد</div>}
                </>
              )}

              {/* PROGRESS */}
              {activeTab==="progress" && (
                <div>
                  <h2 style={{ fontSize:"1.1rem", fontWeight:900, marginBottom:20 }}>تقدم الوحدات</h2>
                  {progress.length===0 ? <div style={{ textAlign:"center", color:"#c8bde0", padding:"60px 0" }}>لا توجد بيانات</div> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                      {progress.map((p:any)=>{
                        const pct=Math.min(Number(p.unitCompletionRate)||0,100);
                        const c=pct>=80?"#10b981":pct>=40?"#f59e0b":"#3d1f6e";
                        return (
                          <div key={p.id} style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:16, padding:"18px 22px" }}>
                            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                              <span style={{ fontWeight:800, fontSize:"0.95rem", fontFamily:"Arial, Tahoma, sans-serif" }}>{p.unitTitle}</span>
                              <span style={{ fontWeight:900, fontSize:"0.9rem", color:c }}>{pct}%</span>
                            </div>
                            <div style={{ background:"rgba(61,31,110,0.12)", borderRadius:99, height:10 }}>
                              <div style={{ background:c, borderRadius:99, height:10, width:`${pct}%`, transition:"width 0.6s" }} />
                            </div>
                            <div style={{ display:"flex", gap:20, marginTop:10, color:"#54595f", fontSize:"0.78rem", fontWeight:600 }}>
                              <span>{p.lessonsCompleted}/{p.totalLessons} درس</span>
                              {p.lastAccessedAt&&<span>{new Date(p.lastAccessedAt).toLocaleDateString("ar-DZ")}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* HOMEWORK */}
              {activeTab==="homework" && (
                <div>
                  <h2 style={{ fontSize:"1.1rem", fontWeight:900, marginBottom:20 }}>الواجبات</h2>
                  {homeworks.length===0 ? <div style={{ textAlign:"center", color:"#c8bde0", padding:"60px 0" }}>لا توجد واجبات</div> : (
                    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                      {homeworks.map((hw:any)=>{
                        const st = hwStatus(hw);
                        const h = hw.homework||hw;
                        return (
                          <div key={hw.id} style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:16, padding:"18px 20px" }}>
                            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                                <span style={{ background:"rgba(61,31,110,0.1)", color:"#3d1f6e", borderRadius:20, padding:"2px 10px", fontSize:"0.72rem", fontWeight:800, fontFamily:"Arial, Tahoma, sans-serif" }}>{h.subject}</span>
                                <span style={{ background:`${st.color}20`, color:st.color, border:`1px solid ${st.color}40`, borderRadius:20, padding:"2px 10px", fontSize:"0.72rem", fontWeight:800 }}>{st.label}</span>
                              </div>
                              <span style={{ color:"#9e8fc0", fontSize:"0.75rem" }}>{h.dueDate ? new Date(h.dueDate).toLocaleDateString("ar-DZ") : ""}</span>
                            </div>
                            <p style={{ margin:"0 0 6px", fontWeight:700, fontSize:"0.92rem", fontFamily:"Arial, Tahoma, sans-serif" }}>{h.instruction}</p>
                            {h.targetLessonTitle && <div style={{ color:"#9e8fc0", fontSize:"0.78rem" }}>📖 {h.targetLessonTitle}</div>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

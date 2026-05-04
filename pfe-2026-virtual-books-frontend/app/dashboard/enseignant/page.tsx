"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser, logout, authFetch, API } from "@/lib/auth";
import Link from "next/link";

type Tab = "classes" | "students" | "homework";
const GRADE_NAMES: Record<number,string>  = { 1:"الأولى", 2:"الثانية", 3:"الثالثة" };
const GRADE_COLORS: Record<number,string> = { 1:"#f43f5e", 2:"#3b82f6", 3:"#10b981" };
const SUBJECTS = ["رياضيات","قراءة","تمارين","فرنسية","إيقاظ علمي","تربية إسلامية"];

function Badge({ label, color }: { label:string; color:string }) {
  return <span style={{ background:`${color}20`, color, border:`1px solid ${color}40`, borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800, fontFamily:"Arial, Tahoma, sans-serif" }}>{label}</span>;
}

function Modal({ title, onClose, children }: any) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:20, padding:"28px", width:"100%", maxWidth:560, maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h2 style={{ margin:0, fontSize:"1rem", fontWeight:900 }}>{title}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#54595f", fontSize:"1.3rem", cursor:"pointer" }}></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: any) {
  return (
    <div style={{ marginBottom:14 }}>
      <label style={{ color:"#54595f", fontSize:"0.8rem", fontWeight:700, display:"block", marginBottom:5 }}>{label}</label>
      {children}
    </div>
  );
}

function Inp({ value, onChange, type="text", placeholder="", required=false }: any) {
  return <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
    style={{ width:"100%", padding:"10px 14px", borderRadius:10, background:"rgba(61,31,110,0.15)", border:"1px solid rgba(61,31,110,0.15)", color:"#3d1f6e", fontSize:"0.9rem", outline:"none", boxSizing:"border-box", fontFamily:"inherit" }} />;
}

function Sel({ value, onChange, children }: any) {
  return <select value={value} onChange={onChange}
    style={{ width:"100%", padding:"10px 14px", borderRadius:10, background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", color:"#3d1f6e", fontSize:"0.9rem", outline:"none", boxSizing:"border-box", fontFamily:"inherit" }}>
    {children}
  </select>;
}

function Btn({ children, onClick, color="indigo", small=false, disabled=false, type="button" }: any) {
  const bg: Record<string,string> = { indigo:"linear-gradient(135deg,#3d1f6e,#5a2fa0)", green:"linear-gradient(135deg,#3d1f6e,#5a2fa0)", red:"rgba(239,68,68,0.15)", gray:"rgba(61,31,110,0.12)" };
  const tc: Record<string,string> = { indigo:"#fff", green:"#fff", red:"#fca5a5", gray:"rgba(255,255,255,0.7)" };
  return <button type={type} onClick={onClick} disabled={disabled} style={{ padding:small?"6px 14px":"10px 20px", borderRadius:10, border:color==="red"?"1px solid rgba(239,68,68,0.25)":"none", background:disabled?"#f3f1fb":bg[color], color:disabled?"rgba(255,255,255,0.2)":tc[color], fontWeight:700, fontSize:small?"0.78rem":"0.88rem", cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit" }}>{children}</button>;
}

function ProgressBar({ value, color="#3d1f6e" }: { value:number; color?:string }) {
  return (
    <div style={{ background:"rgba(61,31,110,0.12)", borderRadius:99, height:7 }}>
      <div style={{ background:color, borderRadius:99, height:7, width:`${Math.min(value,100)}%`, transition:"width 0.5s" }} />
    </div>
  );
}

function difficultyColor(pct: number) {
  if (pct >= 70) return "#10b981";
  if (pct >= 40) return "#f59e0b";
  return "#ef4444";
}


//  CLASSES TAB 
function ClassesTab({ onSelectClass }: { onSelectClass: (c:any)=>void }) {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch(`${API}/teacher/classes`).then(r=>r.json()).then(d=>{ setClasses(Array.isArray(d)?d:[]); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign:"center", color:"#9e8fc0", padding:"80px 0" }}> جاري التحميل...</div>;

  return (
    <div>
      <h1 style={{ margin:"0 0 6px", fontSize:"1.5rem", fontWeight:900, color: "#1e1b4b" }}>فصولي 🏫</h1>
      <p style={{ margin:"0 0 24px", color:"#6b7280", fontSize:"0.9rem" }}>{classes.length} فصل معين لك حالياً</p>

      {classes.length === 0 ? (
        <div style={{ textAlign:"center", color:"#9ca3af", padding:"80px 0", background: "#f9fafb", borderRadius: 24, border: "2px dashed #e5e7eb" }}>
          <div style={{ fontSize:"4rem", marginBottom:12 }}>📂</div>
          <p style={{ fontWeight: 700 }}>لم يتم تعيينك في أي فصل بعد</p>
          <p style={{ fontSize: "0.85rem" }}>يرجى الاتصال بالإدارة للمزيد من المعلومات</p>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 }}>
          {classes.map((c:any) => {
            const cls = c.classroom;
            return (
              <div key={c.assignmentId} onClick={()=>onSelectClass(cls)} 
                style={{ 
                  background:"#ffffff", 
                  border:`2px solid ${GRADE_COLORS[cls.grade]}20`, 
                  borderRadius:24, 
                  padding:"24px", 
                  cursor:"pointer", 
                  transition:"all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)"
                }}
                onMouseEnter={e=>{ 
                  const el=e.currentTarget as HTMLDivElement; 
                  el.style.transform="translateY(-6px)"; 
                  el.style.boxShadow="0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)";
                  el.style.borderColor=`${GRADE_COLORS[cls.grade]}80`; 
                }}
                onMouseLeave={e=>{ 
                  const el=e.currentTarget as HTMLDivElement; 
                  el.style.transform="none"; 
                  el.style.boxShadow="0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)";
                  el.style.borderColor=`${GRADE_COLORS[cls.grade]}20`; 
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 16, background: `${GRADE_COLORS[cls.grade]}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", marginBottom: 16 }}>
                  {cls.grade === 1 ? "🌱" : cls.grade === 2 ? "🌿" : "🌳"}
                </div>
                <div style={{ fontWeight:900, fontSize:"1.25rem", marginBottom:10, color: "#1e1b4b" }}>{cls.name}</div>
                <div style={{ display:"flex", gap:8, marginBottom:16 }}>
                  <Badge label={`السنة ${GRADE_NAMES[cls.grade]}`} color={GRADE_COLORS[cls.grade]} />
                  <Badge label={`${cls.studentCount} طالب 👥`} color="#4f46e5" />
                </div>
                <div style={{ color:"#6b7280", fontSize:"0.82rem", fontWeight:600, display: "flex", alignItems: "center", gap: 6 }}>
                  <span>📅</span> {cls.schoolYear}
                </div>
                <div style={{ marginTop:20, color:GRADE_COLORS[cls.grade], fontSize:"0.88rem", fontWeight:800, display: "flex", alignItems: "center", gap: 6 }}>
                  عرض الطلاب والمتابعة <span>←</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


//  STUDENTS TAB 
function StudentsTab({ initialClass }: { initialClass?: any }) {
  const [classes, setClasses]       = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(initialClass||null);
  const [classData, setClassData]   = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [studentDetail, setStudentDetail]     = useState<any>(null);
  const [loading, setLoading]       = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    authFetch(`${API}/teacher/classes`).then(r=>r.json()).then(d=>setClasses(Array.isArray(d)?d:[]));
  }, []);

  useEffect(() => {
    if (initialClass) { setSelectedClass(initialClass); loadClass(initialClass.id); }
  }, [initialClass]);

  async function loadClass(id: number) {
    setLoading(true); setClassData(null); setSelectedStudent(null); setStudentDetail(null);
    const r = await authFetch(`${API}/teacher/classes/${id}/students`);
    if (r.ok) setClassData(await r.json());
    setLoading(false);
  }

  async function loadStudent(id: number) {
    setLoadingDetail(true); setStudentDetail(null);
    const r = await authFetch(`${API}/teacher/students/${id}/progress`);
    if (r.ok) setStudentDetail(await r.json());
    setLoadingDetail(false);
  }

  return (
    <div>
      <h1 style={{ margin:"0 0 10px", fontSize:"1.5rem", fontWeight:900, color: "#1e1b4b" }}>متابعة الطلاب 👥</h1>

      {/* Class selector */}
      <div style={{ display:"flex", gap:10, marginBottom:24, flexWrap:"wrap" }}>
        {classes.map((c:any)=>(
          <button key={c.assignmentId} 
            onClick={()=>{ setSelectedClass(c.classroom); loadClass(c.classroom.id); }} 
            style={{ 
              padding:"10px 20px", 
              borderRadius:14, 
              border: selectedClass?.id===c.classroom.id ? "none" : "2px solid #e5e7eb", 
              background:selectedClass?.id===c.classroom.id?GRADE_COLORS[c.classroom.grade]:"#ffffff", 
              color:selectedClass?.id===c.classroom.id?"#ffffff":"#4b5563", 
              fontWeight:700, 
              fontSize:"0.88rem", 
              cursor:"pointer", 
              fontFamily:"inherit",
              transition: "all 0.2s"
            }}>
             {c.classroom.name}
          </button>
        ))}
      </div>

      {!selectedClass && (
        <div style={{ textAlign:"center", color:"#9ca3af", padding:"60px 0", background: "#f9fafb", borderRadius: 24, border: "2px dashed #e5e7eb" }}>
          <div style={{ fontSize:"3.5rem", marginBottom:12 }}>☝️</div>
          اختر فصلاً من الأعلى لعرض تفاصيل الطلاب
        </div>
      )}

      {selectedClass && loading && (
        <div style={{ textAlign:"center", color:"#6366f1", padding:"60px 0" }}>
          <div style={{ fontSize: "2rem", animation: "spin 1s linear infinite" }}>🔄</div>
          جاري تحميل بيانات الفصل...
        </div>
      )}

      {classData && !loading && (
        <div style={{ display:"flex", gap:24, flexDirection: "column" }}>
          
          {/* Class stats */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:20 }}>
            {[
              { label:"متوسط الإنجاز", value:`${classData.classAvg}%`, icon:"📈", color:difficultyColor(classData.classAvg) },
              { label:"عدد الطلاب", value:classData.students.length, icon:"👥", color:"#4f46e5" },
              { label:"في صعوبة", value:classData.inDifficultyCount, icon:"⚠️", color:"#ef4444" },
            ].map(s=>(
              <div key={s.label} style={{ background:"#ffffff", border:`2px solid ${s.color}15`, borderRadius:20, padding:"20px", textAlign:"center", boxShadow: "0 2px 4px rgba(0,0,0,0.04)" }}>
                <div style={{ fontSize:"2rem", marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize:"1.75rem", fontWeight:900, color:s.color }}>{s.value}</div>
                <div style={{ color:"#6b7280", fontSize:"0.88rem", marginTop:4, fontWeight:700 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display:"flex", gap:24 }}>
            {/* Student list */}
            <div style={{ width: selectedStudent ? 360 : "100%", transition:"width 0.3s ease" }}>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {classData.students.map((s:any)=>{
                  const c = difficultyColor(s.avgCompletion);
                  const isSelected = selectedStudent?.id === s.id;
                  return (
                    <div key={s.id} onClick={()=>{ setSelectedStudent(s); loadStudent(s.id); }} 
                      style={{ 
                        background:isSelected?"#eef2ff":"#ffffff", 
                        border:isSelected?`2px solid ${GRADE_COLORS[s.grade]}`:"2px solid #f3f4f6", 
                        borderRadius:20, 
                        padding:"16px 20px", 
                        cursor:"pointer", 
                        transition:"all 0.2s",
                        boxShadow: isSelected ? "0 10px 15px -3px rgba(0,0,0,0.1)" : "0 1px 3px rgba(0,0,0,0.05)"
                      }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                          <div style={{ width:44, height:44, borderRadius:12, background:`${c}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem" }}>
                            {s.inDifficulty ? "🆘" : "👤"}
                          </div>
                          <div>
                            <div style={{ fontWeight:800, fontSize:"1rem", color: "#1e1b4b" }}>{s.firstName} {s.lastName}</div>
                            <div style={{ color:"#6b7280", fontSize:"0.75rem", fontWeight: 600 }}>{s.totalSessions} جلسة • ⭐ {s.totalStars}</div>
                          </div>
                        </div>
                        <span style={{ color:c, fontWeight:900, fontSize:"1rem" }}>{s.avgCompletion}%</span>
                      </div>
                      <ProgressBar value={s.avgCompletion} color={c} />
                      {s.inDifficulty && (
                        <div style={{ color:"#ef4444", fontSize:"0.75rem", marginTop:10, fontWeight:700, display: "flex", alignItems: "center", gap: 4 }}>
                          <span>⚠️</span> يحتاج لمتابعة خاصة
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Student detail */}
            {selectedStudent && (
              <div style={{ flex:1, background:"#ffffff", border:"2px solid #eef2ff", borderRadius:24, padding:"28px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.05)", position: "sticky", top: 20, maxHeight: "calc(100vh - 100px)", overflowY:"auto" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, borderBottom: "1px solid #f3f4f6", paddingBottom: 16 }}>
                  <div>
                    <h3 style={{ margin:"0 0 6px", fontSize:"1.25rem", fontWeight:900, color: "#1e1b4b" }}>{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                    <Badge label={`السنة ${GRADE_NAMES[selectedStudent.grade]}`} color={GRADE_COLORS[selectedStudent.grade]} />
                  </div>
                  <button onClick={()=>{ setSelectedStudent(null); setStudentDetail(null); }} style={{ background:"#f3f4f6", border:"none", color:"#4b5563", width: 32, height: 32, borderRadius: "50%", cursor:"pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                </div>

                {loadingDetail ? (
                  <div style={{ textAlign:"center", color:"#6366f1", padding:"40px 0" }}>
                     جاري تحميل التفاصيل...
                  </div>
                ) : studentDetail && (
                  <>
                    {/* Progress per unit */}
                    <div style={{ marginBottom: 32 }}>
                      <h4 style={{ fontSize:"1rem", fontWeight:800, marginBottom:16, display: "flex", alignItems: "center", gap: 8 }}>
                        <span>📊</span> تقدم الوحدات
                      </h4>
                      {studentDetail.progress.length === 0
                        ? <div style={{ padding: 20, background: "#f9fafb", borderRadius: 16, textAlign: "center", color: "#9ca3af", fontSize: "0.88rem" }}>لا توجد بيانات تقدم لهذه السنة</div>
                        : studentDetail.progress.map((p:any)=>{
                            const pct = Math.min(Number(p.unitCompletionRate)||0, 100);
                            const c = difficultyColor(pct);
                            return (
                              <div key={p.id} style={{ marginBottom:16, background: "#fcfdff", padding: 16, borderRadius: 16, border: "1px solid #f3f4f6" }}>
                                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                                  <span style={{ fontSize:"0.9rem", fontWeight:700 }}>{p.unitTitle}</span>
                                  <span style={{ color:c, fontWeight:900, fontSize:"0.9rem" }}>{pct}%</span>
                                </div>
                                <ProgressBar value={pct} color={c} />
                                <div style={{ color:"#6b7280", fontSize:"0.75rem", marginTop:8, fontWeight: 600 }}> 📖 {p.lessonsCompleted}/{p.totalLessons} درس تم إنجازه</div>
                              </div>
                            );
                          })
                      }
                    </div>

                    {/* Recent sessions */}
                    {studentDetail.sessions.length > 0 && (
                      <div>
                        <h4 style={{ fontSize:"1rem", fontWeight:800, marginBottom:16, display: "flex", alignItems: "center", gap: 8 }}>
                          <span>🕒</span> آخر الجلسات الدراسية
                        </h4>
                        <div style={{ background:"#ffffff", borderRadius:20, border: "1px solid #f3f4f6", overflow:"hidden" }}>
                          <table style={{ width:"100%", borderCollapse:"collapse" }}>
                            <thead><tr style={{ background:"#f9fafb" }}>
                              {["الدرس","النجوم","الإنجاز","التاريخ"].map(h=><th key={h} style={{ padding:"12px 16px", textAlign:"right", color:"#4b5563", fontSize:"0.8rem", fontWeight:800 }}>{h}</th>)}
                            </tr></thead>
                            <tbody>
                              {studentDetail.sessions.slice(0,8).map((s:any)=>(
                                <tr key={s.id} style={{ borderTop:"1px solid #f3f4f6" }}>
                                  <td style={{ padding:"12px 16px", fontSize:"0.85rem", fontWeight:700 }}>{s.lessonTitle}</td>
                                  <td style={{ padding:"12px 16px", color:"#fbbf24", fontSize:"1rem" }}>{"⭐".repeat(Math.min(s.starsEarned||0,5))}</td>
                                  <td style={{ padding:"12px 16px", color: "#10b981", fontSize:"0.85rem", fontWeight:800 }}>{s.itemsCompleted}/{s.totalItems}</td>
                                  <td style={{ padding:"12px 16px", color:"#6b7280", fontSize:"0.8rem" }}>{new Date(s.startedAt).toLocaleDateString("ar-DZ")}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


//  HOMEWORK TAB 
function HomeworkTab() {
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [classes, setClasses]     = useState<any[]>([]);
  const [lessons, setLessons]     = useState<any[]>([]);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<any>(null);
  const [confirmId, setConfirmId] = useState<number|null>(null);
  const [form, setForm] = useState({ classroomId:"", subject:"رياضيات", instruction:"", targetLessonId:"", targetLessonTitle:"", dueDate:"" });
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState<"all"|"upcoming"|"active"|"expired">("all");

  useEffect(() => {
    load();
    authFetch(`${API}/teacher/classes`).then(r=>r.json()).then(d=>setClasses(Array.isArray(d)?d:[]));
    authFetch(`${API}/teacher/lessons`).then(r=>r.json()).then(d=>setLessons(Array.isArray(d)?d:[]));
  }, []);

  async function load() {
    const r = await authFetch(`${API}/teacher/homework`);
    if (r.ok) setHomeworks(await r.json());
  }

  function homeworkStatus(hw: any): { label:string; color:string; icon: string } {
    const today = new Date(); today.setHours(0,0,0,0);
    const due = new Date(hw.dueDate);
    const created = new Date(hw.createdAt);
    if (due < today) return { label:"منتهي", color:"#ef4444", icon: "⌛" };
    if (created <= today && due >= today) return { label:"جارٍ الآن", color:"#10b981", icon: "⚡" };
    return { label:"قادم", color:"#4f46e5", icon: "📅" };
  }

  function openCreate() { setEditing(null); setForm({ classroomId:"", subject:"رياضيات", instruction:"", targetLessonId:"", targetLessonTitle:"", dueDate:"" }); setShowForm(true); setMsg(""); }
  function openEdit(hw: any) {
    setEditing(hw);
    setForm({ classroomId:String(hw.classroomId), subject:hw.subject, instruction:hw.instruction, targetLessonId:String(hw.targetLessonId||""), targetLessonTitle:hw.targetLessonTitle||"", dueDate:hw.dueDate });
    setShowForm(true); setMsg("");
  }

  async function handleSave(e: any) {
    e.preventDefault();
    const body: any = { classroomId:+form.classroomId, subject:form.subject, instruction:form.instruction, dueDate:form.dueDate };
    if (form.targetLessonId) body.targetLessonId = +form.targetLessonId;
    if (form.targetLessonTitle) body.targetLessonTitle = form.targetLessonTitle;
    const url = editing ? `${API}/teacher/homework/${editing.id}` : `${API}/teacher/homework`;
    const r = await authFetch(url, { method:editing?"PATCH":"POST", body:JSON.stringify(body) });
    const d = await r.json();
    if (r.ok) { setShowForm(false); load(); } else setMsg(d.message||"خطأ");
  }

  async function handleDelete(id: number) {
    await authFetch(`${API}/teacher/homework/${id}`, { method:"DELETE" });
    setConfirmId(null); load();
  }

  const filtered = homeworks.filter(hw => {
    if (filter === "all") return true;
    const s = homeworkStatus(hw);
    if (filter === "upcoming") return s.label === "قادم";
    if (filter === "active")   return s.label === "جارٍ الآن";
    if (filter === "expired")  return s.label === "منتهي";
    return true;
  });

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
        <div>
          <h1 style={{ margin:"0 0 6px", fontSize:"1.5rem", fontWeight:900, color: "#1e1b4b" }}>الواجبات المدرسية 📝</h1>
          <p style={{ margin:0, color:"#6b7280", fontSize:"0.9rem" }}>إدارة وتكليف الطلاب بالواجبات والتمارين</p>
        </div>
        <Btn color="green" onClick={openCreate}>+ إنشاء واجب جديد</Btn>
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:10, marginBottom:28 }}>
        {[
          { key:"all",      label:"الكل" },
          { key:"active",   label:"جارٍ حالياً" },
          { key:"upcoming", label:"قادم" },
          { key:"expired",  label:"منتهي" },
        ].map(f=>(
          <button key={f.key} 
            onClick={()=>setFilter(f.key as any)} 
            style={{ 
              padding:"8px 20px", 
              borderRadius:14, 
              border: "none", 
              background:filter===f.key?"#4f46e5":"#f3f4f6", 
              color:filter===f.key?"#ffffff":"#4b5563", 
              fontWeight:700, 
              fontSize:"0.88rem", 
              cursor:"pointer", 
              fontFamily:"inherit",
              transition: "all 0.2s"
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Form modal */}
      {showForm && (
        <Modal title={editing?"تعديل واجب":"إضافة واجب جديد"} onClose={()=>setShowForm(false)}>
          <form onSubmit={handleSave}>
            <Field label="الفصل">
              <Sel value={form.classroomId} onChange={(e:any)=>setForm({...form,classroomId:e.target.value})}>
                <option value="">-- اختر الفصل --</option>
                {classes.map((c:any)=><option key={c.assignmentId} value={c.classroom.id}>{c.classroom.name}</option>)}
              </Sel>
            </Field>
            <Field label="المادة">
              <Sel value={form.subject} onChange={(e:any)=>setForm({...form,subject:e.target.value})}>
                {SUBJECTS.map(s=><option key={s} value={s}>{s}</option>)}
              </Sel>
            </Field>
            <Field label="التعليمات والمهام">
              <textarea value={form.instruction} onChange={(e:any)=>setForm({...form,instruction:e.target.value})} required placeholder="مثال: مراجعة الصفحة 15 وحل التمرين رقم 4..." rows={4}
                style={{ width:"100%", padding:"14px", borderRadius:14, background:"#ffffff", border:"2px solid #f3f4f6", color:"#1e1b4b", fontSize:"0.95rem", outline:"none", boxSizing:"border-box", fontFamily:"inherit", resize:"vertical" }} />
            </Field>
            <Field label="الدرس المرتبط (اختياري)">
              <Sel value={form.targetLessonId} onChange={(e:any)=>{
                const l = lessons.find((x:any)=>String(x.id)===e.target.value);
                setForm({...form, targetLessonId:e.target.value, targetLessonTitle:l?.title||""});
              }}>
                <option value="">-- بدون ارتباط بدرس معين --</option>
                {lessons.slice(0,100).map((l:any)=><option key={l.id} value={l.id}>{l.title}</option>)}
              </Sel>
            </Field>
            <Field label="تاريخ التسليم النهائي">
              <Inp type="date" value={form.dueDate} onChange={(e:any)=>setForm({...form,dueDate:e.target.value})} required />
            </Field>
            {msg && <p style={{ color:"#ef4444", fontSize:"0.88rem", marginBottom:12 }}>⚠️ {msg}</p>}
            <div style={{ display:"flex", gap:12, marginTop: 10 }}>
              <Btn color="indigo" type="submit" disabled={!form.classroomId||!form.dueDate}>حفظ الواجب</Btn>
              <Btn color="gray" onClick={()=>setShowForm(false)}>إلغاء</Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* Homework list */}
      {filtered.length === 0 ? (
        <div style={{ textAlign:"center", color:"#9ca3af", padding:"80px 0", background: "#f9fafb", borderRadius: 24, border: "2px dashed #e5e7eb" }}>
          <div style={{ fontSize:"4rem", marginBottom:12 }}>📝</div>
          <p style={{ fontWeight: 700 }}>لا توجد واجبات حالياً بهذا التصنيف</p>
          <Btn color="green" small onClick={openCreate} style={{ marginTop: 16 }}>+ أنشئ أول واجب</Btn>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {filtered.map((hw:any)=>{
            const st = homeworkStatus(hw);
            return (
              <div key={hw.id} style={{ background:"#ffffff", border:"2px solid #f3f4f6", borderRadius:24, padding:"24px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:12 }}>
                      <span style={{ fontSize: "1.2rem" }}>{st.icon}</span>
                      <Badge label={hw.classroom?.name||""} color="#4f46e5" />
                      <Badge label={hw.subject} color="#10b981" />
                      <Badge label={st.label} color={st.color} />
                    </div>
                    <p style={{ margin:"0 0 10px", fontWeight:800, fontSize:"1.1rem", color: "#1e1b4b", lineHeight: 1.5 }}>{hw.instruction}</p>
                    {hw.targetLessonTitle && (
                      <div style={{ color:"#6366f1", fontSize:"0.82rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                        <span>📖</span> الدرس: {hw.targetLessonTitle}
                      </div>
                    )}
                  </div>
                  <div style={{ display:"flex", gap:8, marginRight:16 }}>
                    <button onClick={()=>openEdit(hw)} style={{ background: "#f3f4f6", border: "none", width: 36, height: 36, borderRadius: 12, cursor: "pointer", fontSize: "1rem" }}>✏️</button>
                    <button onClick={()=>setConfirmId(hw.id)} style={{ background: "#fee2e2", border: "none", width: 36, height: 36, borderRadius: 12, cursor: "pointer", fontSize: "1rem" }}>🗑️</button>
                  </div>
                </div>
                <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: 16, marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ color:"#6b7280", fontSize:"0.82rem", fontWeight:600 }}>
                    آخر موعد للتسليم: <strong style={{ color:"#ef4444" }}>{new Date(hw.dueDate).toLocaleDateString("ar-DZ")}</strong>
                  </div>
                  <div style={{ color:"#9ca3af", fontSize:"0.75rem" }}>
                    تاريخ النشر: {new Date(hw.createdAt).toLocaleDateString("ar-DZ")}
                  </div>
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
export default function EnseignantDashboard() {
  const router = useRouter();
  const [me, setMe]   = useState<any>(null);
  const [tab, setTab] = useState<Tab>("classes");
  const [classFromClick, setClassFromClick] = useState<any>(null);

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== "enseignant") { router.push("/login"); return; }
    setMe(user);
  }, []);

  function handleSelectClass(cls: any) {
    setClassFromClick(cls);
    setTab("students");
  }

  const NAV = [
    { key:"classes",  icon:"🏫", label:"فصولي" },
    { key:"students", icon:"👥", label:"متابعة الطلاب" },
    { key:"homework", icon:"📝", label:"الواجبات" },
  ];

  return (
    <main style={{ minHeight:"100vh", background:"#fcfdff", color:"#1e1b4b", fontFamily: "'Noto Sans Arabic', 'Nunito', sans-serif", direction:"rtl", display:"flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700;900&display=swap');
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
      
      {/* Sidebar */}
      <aside style={{ width:260, background:"#1e1b4b", padding:"32px 16px", display:"flex", flexDirection:"column", gap:8, position:"sticky", top:0, height:"100vh", boxShadow: "4px 0 24px rgba(0,0,0,0.05)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:40, padding:"0 10px", background: "rgba(255,255,255,0.05)", borderRadius: 20, paddingBlock: 16 }}>
          <div style={{ width:48, height:48, borderRadius:14, background:"linear-gradient(135deg,#6366f1,#4f46e5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.5rem" }}>👨‍🏫</div>
          <div>
            <div style={{ fontWeight:900, fontSize:"1rem", color:"#ffffff" }}>{me?.name}</div>
            <div style={{ color:"#818cf8", fontSize:"0.75rem", fontWeight:700 }}>فضاء المعلم</div>
          </div>
        </div>

        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.7rem", fontWeight: 800, padding: "0 12px 8px", textTransform: "uppercase", letterSpacing: 1 }}>القائمة الرئيسية</div>

        {NAV.map(item=>(
          <button key={item.key} 
            onClick={()=>setTab(item.key as Tab)} 
            style={{ 
              display:"flex", 
              alignItems:"center", 
              gap:12, 
              padding:"14px 16px", 
              borderRadius:16, 
              border:"none", 
              background:tab===item.key?"rgba(99,102,241,0.2)":"transparent", 
              color:tab===item.key?"#ffffff":"rgba(255,255,255,0.6)", 
              fontWeight:700, 
              fontSize:"0.95rem", 
              cursor:"pointer", 
              textAlign:"right",
              transition: "all 0.2s"
            }}>
            <span style={{ fontSize: "1.2rem", opacity: tab===item.key?1:0.7 }}>{item.icon}</span> 
            {item.label}
          </button>
        ))}

        <div style={{ marginTop:"auto", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 20 }}>
          <Link href="/" style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", borderRadius:16, color:"rgba(255,255,255,0.6)", fontWeight:700, fontSize:"0.88rem", textDecoration:"none", marginBottom:8 }}>
            <span>🏠</span> الرئيسية
          </Link>
          <button onClick={logout} 
            style={{ 
              width:"100%", 
              display:"flex", 
              alignItems:"center", 
              gap:12, 
              padding:"14px 16px", 
              borderRadius:16, 
              background:"rgba(239,68,68,0.1)", 
              border:"none", 
              color:"#fca5a5", 
              fontWeight:700, 
              fontSize:"0.88rem", 
              cursor:"pointer", 
              fontFamily:"inherit" 
            }}> 
            <span>🚪</span> تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Content */}
      <div style={{ flex:1, padding:"40px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ animation: "fadeIn 0.4s ease-out" }}>
          {tab==="classes"  && <ClassesTab onSelectClass={handleSelectClass} />}
          {tab==="students" && <StudentsTab initialClass={classFromClick} />}
          {tab==="homework" && <HomeworkTab />}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </main>
  );
}

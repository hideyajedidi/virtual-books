"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getUser, logout, authFetch, API } from "@/lib/auth";

type Tab = "users" | "teachers" | "students" | "classes";
const GRADE_NAMES: Record<number,string> = { 1:"الأولى", 2:"الثانية", 3:"الثالثة" };
const GRADE_COLORS: Record<number,string> = { 1:"#f43f5e", 2:"#3b82f6", 3:"#10b981" };
const SUBJECTS = ["رياضيات","قراءة","تمارين","فرنسية","إيقاظ علمي","تربية إسلامية"];


// Auto-generate email from name
function generateEmail(firstName: string, lastName: string): string {
  function slugify(t: string) {
    return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
  }
  return `${slugify(firstName)}.${slugify(lastName)}@educap.tn`;
}
function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

//  Shared UI helpers 
function Btn({ children, onClick, color="indigo", small=false, disabled=false }: any) {
  const bg: Record<string,string> = {
    indigo: "linear-gradient(135deg,#3d1f6e,#5a2fa0)",
    green:  "linear-gradient(135deg,#3d1f6e,#5a2fa0)",
    red:    "rgba(239,68,68,0.15)",
    gray:   "rgba(61,31,110,0.12)",
  };
  const tc: Record<string,string> = { indigo:"#fff", green:"#fff", red:"#fca5a5", gray:"rgba(255,255,255,0.7)" };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: small ? "6px 14px" : "10px 20px", borderRadius: 10, border: color==="red" ? "1px solid rgba(239,68,68,0.25)" : "none",
      background: disabled ? "#f3f1fb" : bg[color], color: disabled ? "rgba(255,255,255,0.2)" : tc[color],
      fontWeight: 700, fontSize: small ? "0.78rem" : "0.88rem", cursor: disabled ? "not-allowed" : "pointer", fontFamily: "inherit",
    }}>{children}</button>
  );
}

function Modal({ title, onClose, children }: any) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", borderRadius:20, padding:"28px 28px", width:"100%", maxWidth:520, maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h2 style={{ margin:0, fontSize:"1rem", fontWeight:900 }}>{title}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#54595f", fontSize:"1.2rem", cursor:"pointer" }}></button>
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

function Input({ value, onChange, type="text", placeholder="" }: any) {
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{ width:"100%", padding:"10px 14px", borderRadius:10, background:"rgba(61,31,110,0.15)", border:"1px solid rgba(61,31,110,0.15)", color:"#3d1f6e", fontSize:"0.9rem", outline:"none", boxSizing:"border-box", fontFamily:"inherit" }} />
  );
}

function Select({ value, onChange, children }: any) {
  return (
    <select value={value} onChange={onChange}
      style={{ width:"100%", padding:"10px 14px", borderRadius:10, background:"#f8f7ff", border:"1px solid rgba(61,31,110,0.15)", color:"#3d1f6e", fontSize:"0.9rem", outline:"none", boxSizing:"border-box", fontFamily:"inherit" }}>
      {children}
    </select>
  );
}

function Badge({ label, color }: { label:string; color:string }) {
  return <span style={{ background:`${color}20`, color, border:`1px solid ${color}40`, borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800, fontFamily:"Arial, Tahoma, sans-serif" }}>{label}</span>;
}

function ConfirmModal({ message, onConfirm, onCancel }: any) {
  return (
    <Modal title="تأكيد الحذف" onClose={onCancel}>
      <p style={{ color:"#3d1f6e", marginBottom:20 }}>{message}</p>
      <div style={{ display:"flex", gap:10 }}>
        <Btn color="red" onClick={onConfirm}>حذف</Btn>
        <Btn color="gray" onClick={onCancel}>إلغاء</Btn>
      </div>
    </Modal>
  );
}


//  USERS TAB 
function UsersTab() {
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"enseignant" });
  const [children, setChildren] = useState<Array<{firstName:string;lastName:string;grade:number}>>([]);
  const [msg, setMsg] = useState<{text:string;ok:boolean}|null>(null);
  const [confirmId, setConfirmId] = useState<number|null>(null);
  const [resetTarget, setResetTarget] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMsg, setResetMsg] = useState<{text:string;ok:boolean}|null>(null);

  useEffect(() => { load(); }, []);
  async function load() {
    const r = await authFetch(`${API}/auth/users`);
    if (r.ok) setUsers(await r.json());
  }

  function addChild() { setChildren(c=>[...c,{firstName:"",lastName:"",grade:1}]); }
  function removeChild(i:number) { setChildren(c=>c.filter((_,idx)=>idx!==i)); }
  function updateChild(i:number, field:string, val:any) { setChildren(c=>c.map((ch,idx)=>idx===i?{...ch,[field]:val}:ch)); }

  async function handleCreate(e: any) {
    e.preventDefault();
    const body: any = { name:form.name, email:form.email, password:form.password, role:form.role };
    if (form.role==="parent" && children.length>0) body.children = children;
    const r = await authFetch(`${API}/auth/register`, { method:"POST", body:JSON.stringify(body) });
    const d = await r.json();
    setMsg({ text:d.message||d.error||"خطأ", ok:r.ok });
    if (r.ok) { setShowForm(false); load(); setForm({ name:"",email:"",password:"",role:"enseignant" }); setChildren([]); }
  }
  async function toggle(id: number) {
    await authFetch(`${API}/auth/users/${id}/toggle`, { method:"PATCH" });
    load();
  }
  async function handleResetPassword(e: any) {
    e.preventDefault();
    if (!resetTarget || !newPassword) return;
    const r = await authFetch(`${API}/auth/users/${resetTarget.id}/reset-password`, { method:"PATCH", body:JSON.stringify({ password:newPassword }) });
    const d = await r.json();
    setResetMsg({ text:d.message||d.error||"خطأ", ok:r.ok });
    if (r.ok) { setTimeout(()=>{ setResetTarget(null); setNewPassword(""); setResetMsg(null); }, 1200); }
  }

  const ROLE_COLOR: Record<string,string> = { admin:"#3d1f6e", enseignant:"#10b981", parent:"#f59e0b" };
  const ROLE_LABEL: Record<string,string> = { admin:"مدير ", enseignant:"معلم ", parent:"ولي أمر " };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h1 style={{ margin:"0 0 4px", fontSize:"1.2rem", fontWeight:900 }}>المستخدمون </h1>
          <p style={{ margin:0, color:"#9e8fc0", fontSize:"0.82rem" }}>{users.length} مستخدم</p></div>
        <Btn color="green" onClick={() => { setShowForm(true); setMsg(null); setChildren([]); }}>+ إضافة</Btn>
      </div>

      {showForm && (
        <Modal title="إضافة مستخدم" onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate}>
            <Field label="الاسم الكامل"><Input value={form.name} onChange={(e:any)=>setForm({...form,name:e.target.value})} placeholder="الاسم الكامل" /></Field>
            <Field label="البريد الإلكتروني (مولد تلقائيا)"><div style={{ padding:"10px 14px", borderRadius:10, background:"#f8f7ff", border:"1px solid rgba(99,102,241,0.25)", color:"#f5c842", fontSize:"0.88rem" }}>{form.email || "أدخل الاسم أولا..."}</div></Field>
            <Field label="كلمة المرور"><Input type="password" value={form.password} onChange={(e:any)=>setForm({...form,password:e.target.value})} placeholder="" /></Field>
            <Field label="الدور"><Select value={form.role} onChange={(e:any)=>{ setForm({...form,role:e.target.value}); setChildren([]); }}>
              <option value="enseignant">معلم</option>
              <option value="parent">ولي أمر</option>
              <option value="admin">مدير</option>
            </Select></Field>

            {form.role==="parent" && (
              <Field label="أبناؤه/بناته">
                {children.map((ch,i)=>(
                  <div key={i} style={{ background:"rgba(61,31,110,0.08)", borderRadius:10, padding:"10px 12px", marginBottom:8 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                      <span style={{ fontSize:"0.8rem", fontWeight:700, color:"#3d1f6e" }}>الطالب {i+1}</span>
                      <button type="button" onClick={()=>removeChild(i)} style={{ background:"none", border:"none", color:"#ef4444", cursor:"pointer", fontSize:"0.8rem", fontWeight:700 }}>حذف ✕</button>
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:8 }}>
                      <Input value={ch.firstName} onChange={(e:any)=>updateChild(i,"firstName",e.target.value)} placeholder="الاسم" />
                      <Input value={ch.lastName}  onChange={(e:any)=>updateChild(i,"lastName",e.target.value)}  placeholder="اللقب" />
                    </div>
                    <Select value={ch.grade} onChange={(e:any)=>updateChild(i,"grade",+e.target.value)}>
                      <option value={1}>السنة الأولى</option>
                      <option value={2}>السنة الثانية</option>
                      <option value={3}>السنة الثالثة</option>
                    </Select>
                  </div>
                ))}
                <button type="button" onClick={addChild} style={{ width:"100%", padding:"8px", borderRadius:10, border:"1px dashed rgba(61,31,110,0.3)", background:"transparent", color:"#3d1f6e", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>
                  + إضافة طالب
                </button>
              </Field>
            )}

            {msg && <p style={{ color:msg.ok?"#86efac":"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}>{msg.text}</p>}
            <div style={{ display:"flex", gap:10 }}><Btn color="indigo">حفظ</Btn><Btn color="gray" onClick={()=>setShowForm(false)}>إلغاء</Btn></div>
          </form>
        </Modal>
      )}

      {resetTarget && (
        <Modal title={`🔑 إعادة تعيين كلمة المرور — ${resetTarget.name}`} onClose={()=>{ setResetTarget(null); setNewPassword(""); setResetMsg(null); }}>
          <form onSubmit={handleResetPassword}>
            <Field label="كلمة المرور الجديدة">
              <Input type="password" value={newPassword} onChange={(e:any)=>setNewPassword(e.target.value)} placeholder="أدخل كلمة مرور جديدة" />
            </Field>
            {resetMsg && <p style={{ color:resetMsg.ok?"#86efac":"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}>{resetMsg.text}</p>}
            <div style={{ display:"flex", gap:10 }}>
              <Btn color="indigo" disabled={!newPassword}>حفظ</Btn>
              <Btn color="gray" onClick={()=>{ setResetTarget(null); setNewPassword(""); }}>إلغاء</Btn>
            </div>
          </form>
        </Modal>
      )}

      <div style={{ background:"#3d1f6e", border:"1px solid rgba(61,31,110,0.15)", borderRadius:16, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ background:"#f3f1fb" }}>
            {["الاسم","البريد","الدور","الحالة","إجراء"].map(h=><th key={h} style={{ padding:"12px 16px", textAlign:"right", color:"#54595f", fontSize:"0.78rem", fontWeight:700 }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id} style={{ borderTop:"1px solid #f3f1fb" }}>
                <td style={{ padding:"12px 16px", fontWeight:700, fontSize:"0.88rem", fontFamily:"Arial, Tahoma, sans-serif", color:"#ffffff" }}>{u.name}</td>
                <td style={{ padding:"12px 16px", color:"#c8bde0", fontSize:"0.82rem" }}>{u.email}</td>
                <td style={{ padding:"12px 16px" }}><span style={{ background:ROLE_COLOR[u.role], color:"#ffffff", fontWeight:"bold", fontFamily:"Arial, Tahoma, sans-serif", borderRadius:20, padding:"2px 10px", fontSize:"0.75rem" }}>{ROLE_LABEL[u.role]}</span></td>
                <td style={{ padding:"12px 16px", color:u.isActive?"#86efac":"#fca5a5", fontSize:"0.82rem", fontWeight:700 }}>{u.isActive?" نشط":" موقوف"}</td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:6 }}>
                    <Btn small color={u.isActive?"red":"green"} onClick={()=>toggle(u.id)}>{u.isActive?"إيقاف":"تفعيل"}</Btn>
                    <Btn small color="gray" onClick={()=>{ setResetTarget(u); setNewPassword(""); setResetMsg(null); }}>🔑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


//  TEACHERS TAB 
function TeachersTab() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [confirmId, setConfirmId] = useState<number|null>(null);
  const [form, setForm] = useState({ firstName:"", lastName:"", displayName:"", email:"", password:"", subjects:[] as string[], grades:[] as number[] });
  const [latinError, setLatinError] = useState("");
  const [msg, setMsg] = useState("");
  const [resetTarget, setResetTarget] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMsg, setResetMsg] = useState<{text:string;ok:boolean}|null>(null);

  useEffect(() => { load(); }, []);
  async function load() {
    const r = await authFetch(`${API}/school/teachers`);
    if (r.ok) setTeachers(await r.json());
  }

  function openCreate() { setEditing(null); setForm({ firstName:"",lastName:"",displayName:"",email:"",password:"",subjects:[],grades:[] }); setShowForm(true); setMsg(""); setLatinError(""); }
  function openEdit(t: any) { setEditing(t); setForm({ firstName:t.firstName,lastName:t.lastName,displayName:t.displayName||"",email:t.email,password:"",subjects:t.subjects||[],grades:t.grades||[] }); setShowForm(true); setMsg(""); setLatinError(""); }

  async function handleSave(e: any) {
    e.preventDefault();
    const body: any = { ...form };
    if (editing && !body.password) delete body.password;
    const url = editing ? `${API}/school/teachers/${editing.id}` : `${API}/school/teachers`;
    const method = editing ? "PATCH" : "POST";
    const r = await authFetch(url, { method, body:JSON.stringify(body) });
    const d = await r.json();
    if (r.ok) { setShowForm(false); load(); } else setMsg(d.message||"خطأ");
  }

  async function handleDelete(id: number) {
    await authFetch(`${API}/school/teachers/${id}`, { method:"DELETE" });
    setConfirmId(null); load();
  }

  async function toggleActive(t: any) {
    await authFetch(`${API}/school/teachers/${t.id}`, { method:"PATCH", body:JSON.stringify({ isActive:!t.isActive }) });
    load();
  }

  async function handleResetPassword(e: any) {
    e.preventDefault();
    if (!resetTarget || !newPassword) return;
    const r = await authFetch(`${API}/school/teachers/${resetTarget.id}/reset-password`, { method:"PATCH", body:JSON.stringify({ password:newPassword }) });
    const d = await r.json();
    setResetMsg({ text:d.message||d.error||"خطأ", ok:r.ok });
    if (r.ok) { setTimeout(()=>{ setResetTarget(null); setNewPassword(""); setResetMsg(null); }, 1200); }
  }

  function toggleSubject(s: string) { setForm(f=>({ ...f, subjects: f.subjects.includes(s) ? f.subjects.filter(x=>x!==s) : [...f.subjects,s] })); }
  function toggleGrade(g: number)   { setForm(f=>({ ...f, grades:   f.grades.includes(g)   ? f.grades.filter(x=>x!==g)   : [...f.grades,g]   })); }

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h1 style={{ margin:"0 0 4px", fontSize:"1.2rem", fontWeight:900 }}>المعلمون </h1>
          <p style={{ margin:0, color:"#9e8fc0", fontSize:"0.82rem" }}>{teachers.length} معلم</p></div>
        <Btn color="green" onClick={openCreate}>+ إضافة معلم</Btn>
      </div>

      {showForm && (
        <Modal title={editing ? "تعديل معلم" : "إضافة معلم"} onClose={()=>setShowForm(false)}>
          <form onSubmit={handleSave}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <Field label="الاسم (بالأحرف اللاتينية)"><Input value={form.firstName} onChange={(e:any)=>{ const fn=e.target.value; if(/[\u0600-\u06FF]/.test(fn)){setLatinError("يرجى كتابة الاسم بالأحرف اللاتينية");return;} setLatinError(""); setForm((f:any)=>({...f,firstName:fn,email:generateEmail(fn,f.lastName)})); }} placeholder="Mohamed" /></Field>
              <Field label="اللقب (بالأحرف اللاتينية)"><Input value={form.lastName} onChange={(e:any)=>{ const ln=e.target.value; if(/[\u0600-\u06FF]/.test(ln)){setLatinError("يرجى كتابة اللقب بالأحرف اللاتينية");return;} setLatinError(""); setForm((f:any)=>({...f,lastName:ln,email:generateEmail(f.firstName,ln)})); }} placeholder="Trabelsi" /></Field>
            </div>
            {latinError && <p style={{ color:"#fbbf24", fontSize:"0.82rem", marginBottom:8 }}>⚠️ {latinError}</p>}
            <Field label="الاسم بالعربية (اختياري)"><Input value={form.displayName} onChange={(e:any)=>setForm((f:any)=>({...f,displayName:e.target.value}))} placeholder="محمد الترابلسي" /></Field>
            <Field label="البريد الإلكتروني (مولَّد تلقائياً)"><div style={{ padding:"10px 14px", borderRadius:10, background:"#f8f7ff", border:"1px solid rgba(99,102,241,0.25)", color:"#f5c842", fontSize:"0.88rem" }}>{form.email || <span style={{ color:"#b8aad4" }}>أدخل الاسم واللقب أولا...</span>}</div></Field>
            <Field label={editing ? "كلمة المرور الجديدة (اتركها فارغة للإبقاء)" : "كلمة المرور"}>
              <Input type="password" value={form.password} onChange={(e:any)=>setForm({...form,password:e.target.value})} placeholder="" />
            </Field>
            <Field label="المستويات التي يدرسها">
              <div style={{ display:"flex", gap:8 }}>
                {[1,2,3].map(g=>(
                  <button key={g} type="button" onClick={()=>toggleGrade(g)} style={{ flex:1, padding:"8px", borderRadius:10, border:"none", background:form.grades.includes(g)?GRADE_COLORS[g]:"rgba(61,31,110,0.15)", color:"#3d1f6e", fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>
                    السنة {GRADE_NAMES[g]}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="المواد">
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {SUBJECTS.map(s=>(
                  <button key={s} type="button" onClick={()=>toggleSubject(s)} style={{ padding:"5px 12px", borderRadius:20, border:"none", background:form.subjects.includes(s)?"rgba(99,102,241,0.4)":"rgba(61,31,110,0.15)", color:form.subjects.includes(s)?"#a5b4fc":"rgba(255,255,255,0.5)", fontWeight:700, fontSize:"0.8rem", cursor:"pointer", fontFamily:"inherit" }}>
                    {s}
                  </button>
                ))}
              </div>
            </Field>
            {msg && <p style={{ color:"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}> {msg}</p>}
            <div style={{ display:"flex", gap:10 }}><Btn color="indigo">حفظ</Btn><Btn color="gray" onClick={()=>setShowForm(false)}>إلغاء</Btn></div>
          </form>
        </Modal>
      )}

      {confirmId !== null && <ConfirmModal message="هل تريد حذف هذا المعلم نهائيا" onConfirm={()=>handleDelete(confirmId!)} onCancel={()=>setConfirmId(null)} />}

      {resetTarget && (
        <Modal title={`🔑 إعادة تعيين كلمة المرور — ${resetTarget.firstName} ${resetTarget.lastName}`} onClose={()=>{ setResetTarget(null); setNewPassword(""); setResetMsg(null); }}>
          <form onSubmit={handleResetPassword}>
            <Field label="كلمة المرور الجديدة">
              <Input type="password" value={newPassword} onChange={(e:any)=>setNewPassword(e.target.value)} placeholder="أدخل كلمة مرور جديدة" />
            </Field>
            {resetMsg && <p style={{ color:resetMsg.ok?"#86efac":"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}>{resetMsg.text}</p>}
            <div style={{ display:"flex", gap:10 }}>
              <Btn color="indigo" disabled={!newPassword}>حفظ</Btn>
              <Btn color="gray" onClick={()=>{ setResetTarget(null); setNewPassword(""); }}>إلغاء</Btn>
            </div>
          </form>
        </Modal>
      )}

      <div style={{ background:"#3d1f6e", border:"1px solid rgba(61,31,110,0.15)", borderRadius:16, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ background:"#f3f1fb" }}>
            {["الاسم","البريد","المستويات","المواد","إجراءات"].map(h=><th key={h} style={{ padding:"12px 16px", textAlign:"right", color:"#54595f", fontSize:"0.78rem", fontWeight:700 }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {teachers.map(t=>(
              <tr key={t.id} style={{ borderTop:"1px solid #f3f1fb" }}>
                <td style={{ padding:"12px 16px", fontWeight:700, color:"#ffffff", fontFamily:"Arial, Tahoma, sans-serif" }}>{t.firstName} {t.lastName}</td>
                <td style={{ padding:"12px 16px", color:"#c8bde0", fontSize:"0.82rem" }}>{t.email}</td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                    {(t.grades||[]).map((g:number)=><Badge key={g} label={`س${g}`} color={GRADE_COLORS[g]} />)}
                  </div>
                </td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                    {(t.subjects||[]).slice(0,2).map((s:string)=><Badge key={s} label={s} color="#10b981" />)}
                    {(t.subjects||[]).length>2 && <Badge label={`+${t.subjects.length-2}`} color="#10b981" />}
                  </div>
                </td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:6 }}>
                    <Btn small color="gray" onClick={()=>openEdit(t)}></Btn>
                    <Btn small color={t.isActive?"red":"green"} onClick={()=>toggleActive(t)}>{t.isActive?"إيقاف":"تفعيل"}</Btn>
                    <Btn small color="gray" onClick={()=>{ setResetTarget(t); setNewPassword(""); setResetMsg(null); }}>🔑</Btn>
                    <Btn small color="red" onClick={()=>setConfirmId(t.id)}></Btn>
                  </div>
                </td>
              </tr>
            ))}
            {teachers.length===0 && <tr><td colSpan={6} style={{ padding:"40px", textAlign:"center", color:"#c8bde0" }}>لا يوجد معلمون </td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}


//  STUDENTS TAB 
function StudentsTab() {
  const [students, setStudents] = useState<any[]>([]);
  const [parents, setParents]   = useState<any[]>([]);
  const [classes, setClasses]   = useState<any[]>([]);
  const [gradeFilter, setGradeFilter] = useState<number|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<any>(null);
  const [confirmId, setConfirmId] = useState<number|null>(null);
  const [assignTarget, setAssignTarget] = useState<any>(null); // student to assign class
  const [assignClassId, setAssignClassId] = useState("");
  const [form, setForm] = useState({ firstName:"", lastName:"", grade:1, parentUserId:"", classroomId:"", condition:"normal" });
  const [msg, setMsg] = useState("");

  useEffect(() => { load(); loadParents(); loadClasses(); }, []);
  async function load() {
    const url = gradeFilter ? `${API}/school/students?grade=${gradeFilter}` : `${API}/school/students`;
    const r = await authFetch(url);
    if (r.ok) setStudents(await r.json());
  }
  useEffect(() => { load(); }, [gradeFilter]);
  async function loadParents() {
    const r = await authFetch(`${API}/auth/users`);
    if (r.ok) { const all = await r.json(); setParents(all.filter((u:any)=>u.role==="parent")); }
  }
  async function loadClasses() {
    const r = await authFetch(`${API}/school/classrooms`);
    if (r.ok) setClasses(await r.json());
  }

  function openCreate() { setEditing(null); setForm({ firstName:"",lastName:"",grade:1,parentUserId:"",classroomId:"",condition:"normal" }); setShowForm(true); setMsg(""); }
  function openEdit(s: any) { setEditing(s); setForm({ firstName:s.firstName,lastName:s.lastName,grade:s.grade,parentUserId:s.parentUserId||"",classroomId:s.classroomId||"",condition:s.condition||"normal" }); setShowForm(true); setMsg(""); }

  async function handleSave(e: any) {
    e.preventDefault();
    const body: any = { firstName:form.firstName, lastName:form.lastName, grade:+form.grade, condition:form.condition };
    if (form.parentUserId) body.parentUserId = +form.parentUserId;
    if (form.classroomId)  body.classroomId  = +form.classroomId;
    const url = editing ? `${API}/school/students/${editing.id}` : `${API}/school/students`;
    const r = await authFetch(url, { method:editing?"PATCH":"POST", body:JSON.stringify(body) });
    const d = await r.json();
    if (r.ok) { setShowForm(false); load(); } else setMsg(d.message||"خطأ");
  }

  async function handleDelete(id: number) {
    await authFetch(`${API}/school/students/${id}`, { method:"DELETE" });
    setConfirmId(null); load();
  }

  async function toggleCondition(s: any) {
    const newCondition = s.condition === "adhd" ? "normal" : "adhd";
    await authFetch(`${API}/school/students/${s.id}`, { method:"PATCH", body:JSON.stringify({ condition: newCondition }) });
    load();
  }

  async function handleAssignClass(e: any) {
    e.preventDefault();
    if (!assignTarget || !assignClassId) return;
    const r = await authFetch(`${API}/school/students/${assignTarget.id}/assign-class/${assignClassId}`, { method:"PATCH" });
    const d = await r.json();
    if (r.ok) { setAssignTarget(null); setAssignClassId(""); load(); }
    else setMsg(d.message||"خطأ");
  }

  const filteredClasses = classes.filter(c => !form.grade || c.grade === +form.grade);
  const compatibleClasses = assignTarget ? classes.filter((c:any) => c.grade === assignTarget.grade) : [];

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h1 style={{ margin:"0 0 4px", fontSize:"1.2rem", fontWeight:900 }}>الطلاب </h1>
          <p style={{ margin:0, color:"#9e8fc0", fontSize:"0.82rem" }}>{students.length} طالب</p></div>
        <Btn color="green" onClick={openCreate}>+ إضافة طالب</Btn>
      </div>

      {/* Grade filter */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        <button onClick={()=>setGradeFilter(null)} style={{ padding:"7px 16px", borderRadius:10, border:"none", background:gradeFilter===null?"linear-gradient(135deg,#3d1f6e,#5a2fa0)":"rgba(61,31,110,0.15)", color:"#3d1f6e", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>الكل</button>
        {[1,2,3].map(g=>(
          <button key={g} onClick={()=>setGradeFilter(gradeFilter===g?null:g)} style={{ padding:"7px 16px", borderRadius:10, border:"none", background:gradeFilter===g?GRADE_COLORS[g]:"rgba(61,31,110,0.15)", color:"#3d1f6e", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}>
            {` السنة ${GRADE_NAMES[g]}`}
          </button>
        ))}
      </div>

      {/* Add/Edit form modal */}
      {showForm && (
        <Modal title={editing?"تعديل طالب":"إضافة طالب"} onClose={()=>setShowForm(false)}>
          <form onSubmit={handleSave}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <Field label="الاسم"><Input value={form.firstName} onChange={(e:any)=>setForm({...form,firstName:e.target.value})} placeholder="الاسم" /></Field>
              <Field label="اللقب"><Input value={form.lastName} onChange={(e:any)=>setForm({...form,lastName:e.target.value})} placeholder="اللقب" /></Field>
            </div>
            <Field label="المستوى الدراسي">
              <Select value={form.grade} onChange={(e:any)=>setForm({...form,grade:+e.target.value,classroomId:""})}>
                <option value={1}>السنة الأولى</option>
                <option value={2}>السنة الثانية</option>
                <option value={3}>السنة الثالثة</option>
              </Select>
            </Field>
            <Field label="حساب ولي الأمر (اختياري)">
              <Select value={form.parentUserId} onChange={(e:any)=>setForm({...form,parentUserId:e.target.value})}>
                <option value="">-- بدون --</option>
                {parents.map((p:any)=><option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
              </Select>
            </Field>
            <Field label="الفصل (اختياري)">
              <Select value={form.classroomId} onChange={(e:any)=>setForm({...form,classroomId:e.target.value})}>
                <option value="">-- بدون فصل --</option>
                {filteredClasses.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="الحالة">
              <Select value={form.condition} onChange={(e:any)=>setForm({...form,condition:e.target.value})}>
                <option value="normal">عادي</option>
                <option value="adhd">ADHD</option>
              </Select>
            </Field>
            {msg && <p style={{ color:"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}> {msg}</p>}
            <div style={{ display:"flex", gap:10 }}><Btn color="indigo">حفظ</Btn><Btn color="gray" onClick={()=>setShowForm(false)}>إلغاء</Btn></div>
          </form>
        </Modal>
      )}

      {/* Assign class modal */}
      {assignTarget && (
        <Modal title={`تعيين فصل  ${assignTarget.firstName} ${assignTarget.lastName}`} onClose={()=>{ setAssignTarget(null); setAssignClassId(""); setMsg(""); }}>
          <p style={{ color:"#54595f", fontSize:"0.85rem", marginBottom:16 }}>
            المستوى: <strong style={{ color:GRADE_COLORS[assignTarget.grade] }}>السنة {GRADE_NAMES[assignTarget.grade]}</strong>
            {assignTarget.classroom && <span>  الفصل الحالي: <strong>{assignTarget.classroom.name}</strong></span>}
          </p>
          <form onSubmit={handleAssignClass}>
            <Field label="اختر الفصل">
              <Select value={assignClassId} onChange={(e:any)=>setAssignClassId(e.target.value)}>
                <option value="">-- اختر فصلا --</option>
                {compatibleClasses.map((c:any)=>(
                  <option key={c.id} value={c.id}>{c.name} ({c.students?.length||0} طالب)</option>
                ))}
              </Select>
            </Field>
            {compatibleClasses.length===0 && <p style={{ color:"#fbbf24", fontSize:"0.82rem", marginBottom:10 }}> لا توجد فصول لهذا المستوى  أنشئ فصلا أولا</p>}
            {msg && <p style={{ color:"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}> {msg}</p>}
            <div style={{ display:"flex", gap:10 }}>
              <Btn color="indigo" disabled={!assignClassId}>تعيين</Btn>
              <Btn color="gray" onClick={()=>{ setAssignTarget(null); setAssignClassId(""); }}>إلغاء</Btn>
            </div>
          </form>
        </Modal>
      )}

      {confirmId!==null && <ConfirmModal message="هل تريد حذف هذا الطالب نهائيا" onConfirm={()=>handleDelete(confirmId!)} onCancel={()=>setConfirmId(null)} />}

      <div style={{ background:"#3d1f6e", border:"1px solid rgba(61,31,110,0.15)", borderRadius:16, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ background:"#f3f1fb" }}>{["الاسم","المستوى","الفصل","ولي الأمر","الحالة","إجراءات"].map(h=><th key={h} style={{ padding:"12px 16px", textAlign:"right", color:"#54595f", fontSize:"0.78rem", fontWeight:700 }}>{h}</th>)}</tr></thead>
          <tbody>
            {students.map((s:any)=>(
              <tr key={s.id} style={{ borderTop:"1px solid #f3f1fb" }}>
                <td style={{ padding:"12px 16px", fontWeight:700, color:"#ffffff", fontFamily:"Arial, Tahoma, sans-serif" }}>{s.firstName} {s.lastName}</td>
                <td style={{ padding:"12px 16px" }}><Badge label={`السنة ${GRADE_NAMES[s.grade]}`} color={GRADE_COLORS[s.grade]} /></td>
                <td style={{ padding:"12px 16px" }}>
                  {s.classroom
                    ? <Badge label={s.classroom.name} color="#f59e0b" />
                    : <span style={{ color:"#b8aad4", fontSize:"0.8rem" }}></span>
                  }
                </td>
                <td style={{ padding:"12px 16px", color:"#ffffff", fontSize:"0.82rem", fontFamily:"Arial, Tahoma, sans-serif" }}>{s.parentUser?.name||""}</td>
                <td style={{ padding:"12px 16px" }}>
                  <button onClick={()=>toggleCondition(s)} style={{ background:s.condition==="adhd"?"rgba(239,68,68,0.2)":"rgba(16,185,129,0.2)", color:s.condition==="adhd"?"#fca5a5":"#86efac", border:`1px solid ${s.condition==="adhd"?"rgba(239,68,68,0.4)":"rgba(16,185,129,0.4)"}`, borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800, fontFamily:"Arial, Tahoma, sans-serif", cursor:"pointer" }}>{s.condition==="adhd"?"ADHD":"عادي"}</button>
                </td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                    <Btn small color="gray" onClick={()=>openEdit(s)}></Btn>
                    <Btn small color="indigo" onClick={()=>{ setAssignTarget(s); setAssignClassId(""); setMsg(""); }}> فصل</Btn>
                    <Btn small color="red" onClick={()=>setConfirmId(s.id)}></Btn>
                  </div>
                </td>
              </tr>
            ))}
            {students.length===0 && <tr><td colSpan={6} style={{ padding:"40px", textAlign:"center", color:"#c8bde0" }}>لا يوجد طلاب </td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

//  CLASSES TAB 
function ClassesTab() {
  const [classes, setClasses]     = useState<any[]>([]);
  const [teachers, setTeachers]   = useState<any[]>([]);
  const [students, setStudents]   = useState<any[]>([]);
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<any>(null);
  const [confirmId, setConfirmId] = useState<number|null>(null);
  const [confirmAssignId, setConfirmAssignId] = useState<number|null>(null);
  const [selected, setSelected]   = useState<any>(null);
  const [showAssignTeacher, setShowAssignTeacher] = useState(false);
  const [showAssignStudent, setShowAssignStudent] = useState(false);
  const [assignTeacherId, setAssignTeacherId] = useState("");
  const [assignStudentId, setAssignStudentId] = useState("");
  const [form, setForm] = useState({ name:"", grade:1, schoolYear:"2025-2026" });
  const [msg, setMsg] = useState("");

  useEffect(() => { load(); loadTeachers(); loadStudents(); }, []);
  async function load() {
    const r = await authFetch(`${API}/school/classrooms`);
    if (r.ok) { const d = await r.json(); setClasses(d); if (selected) setSelected(d.find((c:any)=>c.id===selected.id)||null); }
  }
  async function loadTeachers() { const r = await authFetch(`${API}/school/teachers`); if (r.ok) setTeachers(await r.json()); }
  async function loadStudents() { const r = await authFetch(`${API}/school/students`); if (r.ok) setStudents(await r.json()); }

  function openCreate() { setEditing(null); setForm({ name:"",grade:1,schoolYear:"2025-2026" }); setShowForm(true); setMsg(""); }
  function openEdit(c: any) { setEditing(c); setForm({ name:c.name,grade:c.grade,schoolYear:c.schoolYear }); setShowForm(true); setMsg(""); }

  async function handleSave(e: any) {
    e.preventDefault();
    const body = { ...form, grade:+form.grade };
    const url = editing ? `${API}/school/classrooms/${editing.id}` : `${API}/school/classrooms`;
    const r = await authFetch(url, { method:editing?"PATCH":"POST", body:JSON.stringify(body) });
    const d = await r.json();
    if (r.ok) { setShowForm(false); load(); } else setMsg(d.message||"خطأ");
  }

  async function handleDelete(id: number) {
    await authFetch(`${API}/school/classrooms/${id}`, { method:"DELETE" });
    setConfirmId(null); if (selected?.id===id) setSelected(null); load();
  }

  async function handleAssignTeacher(e: any) {
    e.preventDefault();
    const r = await authFetch(`${API}/school/assignments`, { method:"POST", body:JSON.stringify({ teacherId:+assignTeacherId, classroomId:selected.id }) });
    const d = await r.json();
    if (r.ok) { setShowAssignTeacher(false); setAssignTeacherId(""); load(); } else setMsg(d.message||"خطأ");
  }

  async function handleRemoveAssignment(id: number) {
    await authFetch(`${API}/school/assignments/${id}`, { method:"DELETE" });
    setConfirmAssignId(null); load();
  }

  async function handleAssignStudent(e: any) {
    e.preventDefault();
    const r = await authFetch(`${API}/school/students/${assignStudentId}/assign-class/${selected.id}`, { method:"PATCH" });
    const d = await r.json();
    if (r.ok) { setShowAssignStudent(false); setAssignStudentId(""); load(); loadStudents(); } else setMsg(d.message||"خطأ");
  }

  // Teachers compatible with selected class grade
  const compatibleTeachers = selected ? teachers.filter((t:any)=>(t.grades||[]).includes(selected.grade) && t.isActive) : [];
  // Students not yet in this class but same grade
  const availableStudents = selected ? students.filter((s:any)=>s.grade===selected.grade && s.classroomId!==selected.id && s.isActive) : [];

  return (
    <div style={{ display:"flex", gap:20 }}>
      {/* Class list */}
      <div style={{ width: selected ? 300 : "100%", transition:"width 0.2s" }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <h1 style={{ margin:"0 0 6px", fontSize:"1.2rem", fontWeight:900 }}>الفصول </h1>
          <p style={{ margin:"0 0 14px", color:"#9e8fc0", fontSize:"0.82rem" }}>{classes.length} فصل</p>
          <Btn color="green" onClick={openCreate}>+ إضافة فصل</Btn>
        </div>

        {showForm && (
          <Modal title={editing?"تعديل فصل":"إضافة فصل"} onClose={()=>setShowForm(false)}>
            <form onSubmit={handleSave}>
              <Field label="اسم الفصل"><Input value={form.name} onChange={(e:any)=>setForm({...form,name:e.target.value})} placeholder="مثال: 3ème A" /></Field>
              <Field label="المستوى الدراسي">
                <Select value={form.grade} onChange={(e:any)=>setForm({...form,grade:+e.target.value})}>
                  <option value={1}>السنة الأولى</option>
                  <option value={2}>السنة الثانية</option>
                  <option value={3}>السنة الثالثة</option>
                </Select>
              </Field>
              <Field label="السنة الدراسية"><Input value={form.schoolYear} onChange={(e:any)=>setForm({...form,schoolYear:e.target.value})} placeholder="2025-2026" /></Field>
              {msg && <p style={{ color:"#fca5a5", fontSize:"0.85rem", marginBottom:10 }}> {msg}</p>}
              <div style={{ display:"flex", gap:10 }}><Btn color="indigo">حفظ</Btn><Btn color="gray" onClick={()=>setShowForm(false)}>إلغاء</Btn></div>
            </form>
          </Modal>
        )}

        {confirmId!==null && <ConfirmModal message="هل تريد حذف هذا الفصل نهائيا" onConfirm={()=>handleDelete(confirmId!)} onCancel={()=>setConfirmId(null)} />}

        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {classes.map((c:any)=>{
            const isSelected = selected?.id===c.id;
            return (
              <div key={c.id} onClick={()=>setSelected(isSelected?null:c)} style={{ background:isSelected?"rgba(99,102,241,0.12)":"#f8f7ff", border:isSelected?"1.5px solid rgba(99,102,241,0.35)":"1px solid rgba(61,31,110,0.15)", borderRadius:14, padding:"14px 16px", cursor:"pointer", transition:"all 0.15s" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontWeight:800, fontSize:"0.95rem" }}>{c.name}</div>
                    <div style={{ display:"flex", gap:6, marginTop:6 }}>
                      <Badge label={`السنة ${GRADE_NAMES[c.grade]}`} color={GRADE_COLORS[c.grade]} />
                      <Badge label={`${c.students?.length||0} طالب`} color="#3d1f6e" />
                      <Badge label={`${c.assignments?.length||0} معلم`} color="#10b981" />
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:6 }} onClick={e=>e.stopPropagation()}>
                    <Btn small color="gray" onClick={()=>openEdit(c)}></Btn>
                    <Btn small color="red" onClick={()=>setConfirmId(c.id)}></Btn>
                  </div>
                </div>
              </div>
            );
          })}
          {classes.length===0 && <div style={{ textAlign:"center", color:"#c8bde0", padding:"40px 0" }}>لا توجد فصول </div>}
        </div>
      </div>

      {/* Class detail */}
      {selected && (
        <div style={{ flex:1, background:"#3d1f6e", border:"1px solid rgba(61,31,110,0.15)", borderRadius:18, padding:"22px 20px", overflowY:"auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <div>
              <h2 style={{ margin:"0 0 4px", fontSize:"1.1rem", fontWeight:900 }}>{selected.name}</h2>
              <Badge label={`السنة ${GRADE_NAMES[selected.grade]}`} color={GRADE_COLORS[selected.grade]} />
            </div>
            <button onClick={()=>setSelected(null)} style={{ background:"none", border:"none", color:"#9e8fc0", fontSize:"1.1rem", cursor:"pointer" }}></button>
          </div>

          {/* Teachers section */}
          <div style={{ marginBottom:24 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <h3 style={{ margin:0, fontSize:"0.9rem", fontWeight:800 }}>المعلمون المعينون </h3>
              <Btn small color="green" onClick={()=>{ setShowAssignTeacher(true); setMsg(""); }}>+ تعيين معلم</Btn>
            </div>
            {showAssignTeacher && (
              <form onSubmit={handleAssignTeacher} style={{ background:"#f3f1fb", borderRadius:12, padding:"14px", marginBottom:12 }}>
                <Field label="اختر معلما (متوافق مع المستوى)">
                  <Select value={assignTeacherId} onChange={(e:any)=>setAssignTeacherId(e.target.value)}>
                    <option value="">-- اختر --</option>
                    {compatibleTeachers.map((t:any)=><option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
                  </Select>
                </Field>
                {msg && <p style={{ color:"#fca5a5", fontSize:"0.82rem", marginBottom:8 }}> {msg}</p>}
                <div style={{ display:"flex", gap:8 }}><Btn small color="indigo" disabled={!assignTeacherId}>تعيين</Btn><Btn small color="gray" onClick={()=>setShowAssignTeacher(false)}>إلغاء</Btn></div>
              </form>
            )}
            {confirmAssignId!==null && <ConfirmModal message="إزالة هذا المعلم من الفصل" onConfirm={()=>handleRemoveAssignment(confirmAssignId!)} onCancel={()=>setConfirmAssignId(null)} />}
            {(selected.assignments||[]).length===0 ? <p style={{ color:"#c8bde0", fontSize:"0.85rem" }}>لا يوجد معلمون معينون</p> : (
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {(selected.assignments||[]).map((a:any)=>(
                  <div key={a.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", background:"rgba(16,185,129,0.08)", border:"1px solid rgba(16,185,129,0.15)", borderRadius:10, padding:"10px 14px" }}>
                    <span style={{ fontWeight:700, fontSize:"0.88rem", color:"#ffffff", fontFamily:"Arial, Tahoma, sans-serif" }}> {a.teacher?.firstName} {a.teacher?.lastName}</span>
                    <Btn small color="red" onClick={()=>setConfirmAssignId(a.id)}>إزالة</Btn>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Students section */}
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <h3 style={{ margin:0, fontSize:"0.9rem", fontWeight:800 }}>الطلاب ({(selected.students||[]).length}) </h3>
              <Btn small color="green" onClick={()=>{ setShowAssignStudent(true); setMsg(""); }}>+ إضافة طالب</Btn>
            </div>
            {showAssignStudent && (
              <form onSubmit={handleAssignStudent} style={{ background:"#f3f1fb", borderRadius:12, padding:"14px", marginBottom:12 }}>
                <Field label="اختر طالبا (نفس المستوى)">
                  <Select value={assignStudentId} onChange={(e:any)=>setAssignStudentId(e.target.value)}>
                    <option value="">-- اختر --</option>
                    {availableStudents.map((s:any)=><option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                  </Select>
                </Field>
                {msg && <p style={{ color:"#fca5a5", fontSize:"0.82rem", marginBottom:8 }}> {msg}</p>}
                <div style={{ display:"flex", gap:8 }}><Btn small color="indigo" disabled={!assignStudentId}>إضافة</Btn><Btn small color="gray" onClick={()=>setShowAssignStudent(false)}>إلغاء</Btn></div>
              </form>
            )}
            {(selected.students||[]).length===0 ? <p style={{ color:"#c8bde0", fontSize:"0.85rem" }}>لا يوجد طلاب في هذا الفصل</p> : (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {(selected.students||[]).map((s:any)=>(
                  <div key={s.id} style={{ background:"rgba(61,31,110,0.4)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:10, padding:"10px 14px", fontSize:"0.85rem", fontWeight:700, color:"#ffffff", fontFamily:"Arial, Tahoma, sans-serif" }}>
                     {s.firstName} {s.lastName}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

//  MAIN COMPONENT 
export default function AdminDashboard() {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("users");

  useEffect(() => {
    const user = getUser();
    if (!user || user.role !== "admin") { router.push("/login"); return; }
    setMe(user);
  }, []);

  const NAV = [
    { key:"users",    icon:"", label:"المستخدمون" },
    { key:"teachers", icon:"", label:"المعلمون" },
    { key:"students", icon:"", label:"الطلاب" },
    { key:"classes",  icon:"", label:"الفصول" },
  ];

  return (
    <main style={{ minHeight:"100vh", background:"#ffffff", color:"#3d1f6e", fontFamily:"Nunito, sans-serif", direction:"rtl", display:"flex" }}>
      <aside style={{ width:230, background:"#3d1f6e", borderLeft:"1px solid rgba(61,31,110,0.15)", padding:"24px 14px", display:"flex", flexDirection:"column", gap:6, position:"sticky", top:0, height:"100vh" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:28, padding:"0 6px" }}>
          <div style={{ width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#3d1f6e,#5a2fa0)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem" }}></div>
          <div>
            <div style={{ fontWeight:900, fontSize:"0.88rem" }}>{me?.name}</div>
            <div style={{ color:"#9e8fc0", fontSize:"0.7rem", fontWeight:600 }}>مدير</div>
          </div>
        </div>
        {NAV.map(item=>(
          <button key={item.key} onClick={()=>setTab(item.key as Tab)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:12, border:"none", background:"transparent", outline:tab===item.key?"1px solid rgba(99,102,241,0.25)":"1px solid transparent", color:tab===item.key?"#f5c842":"#9e8fc0", fontWeight:700, fontSize:"0.88rem", cursor:"pointer", fontFamily:"inherit", textAlign:"right" }}>
            <span>{item.icon}</span> {item.label}
          </button>
        ))}
        <div style={{ marginTop:"auto" }}>
          <button onClick={logout} style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:12, background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.18)", color:"#fca5a5", fontWeight:700, fontSize:"0.82rem", cursor:"pointer", fontFamily:"inherit" }}> خروج</button>
        </div>
      </aside>
      <div style={{ flex:1, padding:"28px 24px", overflowY:"auto" }}>
        {tab==="users"    && <UsersTab />}
        {tab==="teachers" && <TeachersTab />}
        {tab==="students" && <StudentsTab />}
        {tab==="classes"  && <ClassesTab />}
      </div>
    </main>
  );
}
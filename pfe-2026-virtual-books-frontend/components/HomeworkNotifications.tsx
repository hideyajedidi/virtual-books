"use client";
import { useEffect, useState } from "react";
import { authFetch, API } from "@/lib/auth";

//  HOMEWORK NOTIFICATIONS (add to parent dashboard) 
// Usage: <HomeworkNotifications studentId={me?.childStudentId} />
export function HomeworkNotifications({ studentId }: { studentId: number }) {
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    if (!studentId) return;
    authFetch(`${API}/notifications/my/${studentId}`).then(r=>r.ok?r.json():[]).then(setNotifs).catch(()=>{});
  }, [studentId]);

  async function handleStart(notif: any) {
    await authFetch(`${API}/notifications/${notif.id}/start/${studentId}`, { method:"PATCH" });
    setNotifs(prev => prev.map(n => n.id===notif.id ? {...n, seen:true, startedAt:new Date()} : n));
    // Navigate to lesson if available
    if (notif.homework?.targetLessonId) {
      window.location.href = `/`;
    }
  }

  const today = new Date(); today.setHours(0,0,0,0);
  const active = notifs.filter(n => new Date(n.homework?.dueDate) >= today);
  const expired = notifs.filter(n => new Date(n.homework?.dueDate) < today);
  const unseen = active.filter(n => !n.seen).length;

  if (notifs.length === 0) return null;

  return (
    <div style={{ marginBottom:28 }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
        <h3 style={{ margin:0, fontSize:"1rem", fontWeight:800 }}>الواجبات </h3>
        {unseen > 0 && <span style={{ background:"#ef4444", color:"#fff", borderRadius:20, padding:"2px 10px", fontSize:"0.75rem", fontWeight:800 }}>{unseen} جديد</span>}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {active.map((n:any) => {
          const hw = n.homework;
          const due = new Date(hw.dueDate);
          const daysLeft = Math.ceil((due.getTime() - today.getTime()) / (1000*60*60*24));
          const isUrgent = daysLeft <= 2;
          return (
            <div key={n.id} style={{ background:n.seen?"rgba(255,255,255,0.04)":"rgba(99,102,241,0.1)", border:`1px solid ${n.seen?"rgba(255,255,255,0.07)":"rgba(99,102,241,0.3)"}`, borderRadius:14, padding:"14px 18px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                <div>
                  {!n.seen && <span style={{ background:"#6366f1", color:"#fff", borderRadius:20, padding:"2px 8px", fontSize:"0.7rem", fontWeight:800, marginBottom:6, display:"inline-block" }}>جديد</span>}
                  <div style={{ fontWeight:800, fontSize:"0.9rem" }}>{hw.subject}</div>
                  <div style={{ color:"rgba(255,255,255,0.5)", fontSize:"0.82rem", marginTop:3 }}>{hw.instruction}</div>
                  {hw.targetLessonTitle && <div style={{ color:"#a5b4fc", fontSize:"0.78rem", marginTop:4 }}> {hw.targetLessonTitle}</div>}
                </div>
                <div style={{ textAlign:"center", minWidth:60 }}>
                  <div style={{ color:isUrgent?"#ef4444":"rgba(255,255,255,0.4)", fontSize:"0.72rem", fontWeight:700 }}>
                    {isUrgent ? " عاجل" : ""}
                  </div>
                  <div style={{ color:isUrgent?"#ef4444":"rgba(255,255,255,0.6)", fontSize:"0.8rem", fontWeight:800 }}>
                    {daysLeft === 0 ? "اليوم" : daysLeft === 1 ? "غدا" : `${daysLeft} أيام`}
                  </div>
                </div>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ color:"rgba(255,255,255,0.3)", fontSize:"0.75rem" }}>الفصل: {hw.classroom?.name}</span>
                {!n.startedAt
                  ? <button onClick={()=>handleStart(n)} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", borderRadius:10, padding:"7px 16px", cursor:"pointer", fontWeight:800, fontSize:"0.82rem", fontFamily:"inherit" }}>ابدأ الآن </button>
                  : <span style={{ color:"#86efac", fontSize:"0.78rem", fontWeight:700 }}> تم البدء</span>
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
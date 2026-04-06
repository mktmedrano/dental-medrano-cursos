'use client'

import { useState, useMemo, useRef, useEffect } from "react"
import { supabase } from "../lib/supabase"

const ORANGE = "#f15922"
const TODAY = new Date()

const TIPO_OPTS = ["Curso","Taller","Webinar","Jornada","Congreso","Simposio"]

const EVENTO_COLORS = {
  "Curso":    { bg:"#fff3ee", text:ORANGE,    border:"#fdd0bd" },
  "Taller":   { bg:"#eef3ff", text:"#3d68d8", border:"#c0cef7" },
  "Webinar":  { bg:"#eef8f0", text:"#2a7d3f", border:"#b0deba" },
  "Jornada":  { bg:"#f5f0ff", text:"#6b3fb5", border:"#d0bcf5" },
  "Congreso": { bg:"#fdf0f5", text:"#b5336a", border:"#f0b8d0" },
  "Simposio": { bg:"#f0f7ff", text:"#1a6fbf", border:"#b3d4f5" },
}

const MONTHS_SHORT = ["","ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"]
const MONTHS_LONG  = ["","Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"]

function fmtDate(desde, hasta) {
  if (!desde) return ""
  const [y1,m1,d1] = desde.split("-")
  if (!hasta || hasta === desde) return `${parseInt(d1)} ${MONTHS_SHORT[parseInt(m1)]} ${y1}`
  const [,m2,d2] = hasta.split("-")
  if (m1 === m2) return `${parseInt(d1)} al ${parseInt(d2)} ${MONTHS_SHORT[parseInt(m1)]} ${y1}`
  return `${parseInt(d1)} ${MONTHS_SHORT[parseInt(m1)]} al ${parseInt(d2)} ${MONTHS_SHORT[parseInt(m2)]} ${y1}`
}

function getStatus(fecha) {
  if (!fecha) return null
  const d = new Date(fecha + "T00:00:00")
  const diff = (d - TODAY) / 86400000
  if (diff < 0) return "vencido"
  if (diff <= 7) return "esta semana"
  if (diff <= 30) return "próximo"
  return null
}

function Badge({ tipo }) {
  const c = EVENTO_COLORS[tipo] || { bg:"#f0f0f0", text:"#555", border:"#ccc" }
  return <span style={{ fontSize:11, fontWeight:500, padding:"3px 9px", borderRadius:999, background:c.bg, color:c.text, border:`1px solid ${c.border}` }}>{tipo}</span>
}

function StatusPill({ status }) {
  if (!status) return null
  const map = {
    "vencido":     { bg:"#fff0f0", color:"#c0392b", border:"#f5c6c6" },
    "esta semana": { bg:"#fff8ee", color:ORANGE,    border:"#fdd0bd" },
    "próximo":     { bg:"#eef3ff", color:"#3d68d8", border:"#c0cef7" },
  }
  const s = map[status]
  return <span style={{ fontSize:10, fontWeight:600, padding:"2px 7px", borderRadius:999, background:s.bg, color:s.color, border:`1px solid ${s.border}`, textTransform:"uppercase", letterSpacing:0.5 }}>{status}</span>
}

function Avatar({ user, size=28 }) {
  const bgs    = ["#fff3ee","#eef3ff","#eef8f0","#f5f0ff"]
  const colors = [ORANGE,"#3d68d8","#2a7d3f","#6b3fb5"]
  const i = (user.id?.charCodeAt(0) || 0) % 4
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:bgs[i], border:`1px solid ${colors[i]}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*0.36, fontWeight:500, color:colors[i], flexShrink:0 }}>
      {user.avatar}
    </div>
  )
}

// ── LOGIN ──────────────────────────────────────────────
function LoginScreen({ users, onLogin }) {
  const [sel, setSel] = useState(null)
  const [open, setOpen] = useState({})

  const toggleGrupo = (label) => setOpen(o => ({ ...o, [label]: !o[label] }))

  const grupos = [
    { label: "Vendedores Mayoristas", roles: ["Vendedor mayorista"] },
    { label: "Vendedores Minoristas", roles: ["Vendedor minorista"] },
    { label: "Oficina",               roles: ["Admin", "Marketing"] },
  ]

  const bgs    = ["#fff3ee","#eef3ff","#eef8f0","#f5f0ff","#fdf0f5","#f0f7ff"]
  const colors = [ORANGE,"#3d68d8","#2a7d3f","#6b3fb5","#b5336a","#1a6fbf"]
  const getColor = (id) => {
    const i = (id?.charCodeAt(0) || 0) % bgs.length
    return { bg: bgs[i], color: colors[i] }
  }

  return (
    <div style={{ minHeight:"100vh", background:"#fafafa", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ marginBottom:32, textAlign:"center" }}>
        <div style={{ width:48, height:48, borderRadius:12, background:ORANGE, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px" }}>
          <span style={{ color:"#fff", fontWeight:700, fontSize:22 }}>D</span>
        </div>
        <div style={{ fontSize:20, fontWeight:600, color:"#1a1a1a" }}>Dental Medrano</div>
        <div style={{ fontSize:13, color:"#aaa", marginTop:4 }}>Seleccioná tu usuario para continuar</div>
      </div>

      <div style={{ width:"100%", maxWidth:360, display:"flex", flexDirection:"column", gap:10 }}>
        {grupos.map(grupo => {
          const miembros = users.filter(u => grupo.roles.includes(u.rol))
          if (miembros.length === 0) return null
          const isOpen = open[grupo.label]
          const seleccionadoEnGrupo = miembros.find(u => u.id === sel)

          return (
            <div key={grupo.label} style={{ borderRadius:12, border:"1px solid #efefef", background:"#fff", overflow:"hidden" }}>
              {/* Header del grupo */}
              <button onClick={() => toggleGrupo(grupo.label)} style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"13px 16px", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:13, fontWeight:500, color:"#1a1a1a" }}>{grupo.label}</span>
                  <span style={{ fontSize:11, color:"#aaa" }}>{miembros.length}</span>
                  {seleccionadoEnGrupo && !isOpen && (
                    <span style={{ fontSize:11, color:ORANGE, fontWeight:500 }}>· {seleccionadoEnGrupo.nombre}</span>
                  )}
                </div>
                <span style={{ fontSize:12, color:"#bbb", transition:"transform 0.2s", display:"inline-block", transform:isOpen?"rotate(180deg)":"rotate(0deg)" }}>▼</span>
              </button>

              {/* Miembros */}
              {isOpen && (
                <div style={{ borderTop:"1px solid #f5f5f5" }}>
                  {miembros.map((u, i) => {
                    const c = getColor(u.id)
                    const initials = u.nombre?.slice(0,2).toUpperCase() || "??"
                    return (
                      <button key={u.id} onClick={() => setSel(u.id)} style={{ width:"100%", display:"flex", alignItems:"center", gap:12, padding:"11px 16px", background:sel===u.id?"#fff8f5":"#fff", border:"none", borderTop: i>0?"1px solid #f9f9f9":"none", cursor:"pointer", textAlign:"left", fontFamily:"inherit" }}>
                        <div style={{ width:34, height:34, borderRadius:"50%", background:c.bg, border:`1px solid ${c.color}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:500, color:c.color, flexShrink:0 }}>
                          {initials}
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:13, fontWeight:500, color:"#1a1a1a" }}>{u.nombre}</div>
                          <div style={{ fontSize:11, color:"#aaa" }}>{u.rol}</div>
                        </div>
                        {sel===u.id && <span style={{ color:ORANGE, fontSize:15 }}>✓</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <button onClick={() => sel && onLogin(users.find(u=>u.id===sel))} disabled={!sel} style={{ marginTop:24, width:"100%", maxWidth:360, padding:"12px", borderRadius:10, border:"none", background:sel?ORANGE:"#e5e5e5", color:sel?"#fff":"#bbb", fontSize:14, fontWeight:500, cursor:sel?"pointer":"default" }}>
        Entrar
      </button>
    </div>
  )
}

// ── DASHBOARD ──────────────────────────────────────────
function Dashboard({ courses, user }) {
  const mes = TODAY.getMonth()+1
  const anio = TODAY.getFullYear()
  const base = user.rol==="admin" ? courses : courses.filter(c=>c.promotor===user.nombre)
  const delMes = base.filter(c => c.fecha && parseInt(c.fecha.split("-")[1])===mes && parseInt(c.fecha.split("-")[0])===anio)
  const alumnos = delMes.reduce((a,c)=>a+(parseInt(c.alumnos_estimados)||0),0)
  const conDonacion = delMes.filter(c=>c.donacion).length
  const proximos = base.filter(c=>{ const d=new Date(c.fecha+"T00:00:00"); return d>=TODAY }).length
  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(120px,1fr))", gap:10 }}>
      {[["Cursos este mes",delMes.length],["Alumnos estimados",alumnos],["Con donación",conDonacion],["Próximos",proximos]].map(([label,value])=>(
        <div key={label} style={{ background:"#fff", borderRadius:10, border:"1px solid #efefef", padding:"14px 16px" }}>
          <div style={{ fontSize:11, color:"#aaa", marginBottom:6 }}>{label}</div>
          <div style={{ fontSize:26, fontWeight:600, color:"#1a1a1a" }}>{value}</div>
        </div>
      ))}
    </div>
  )
}

// ── EDIT MODAL ─────────────────────────────────────────
function EditModal({ course, onClose, onSave, currentUser }) {
  const empty = { evento:"Curso", nombre:"", fecha:"", fecha_hasta:"", dictante:"", lugar:"", casa_dental:"", promotor:currentUser.nombre, productos:"", alumnos_estimados:"", donacion:false, donacion_detalle:"", honorarios:false, honorarios_detalle:"", compraron_productos:false, compraron_detalle:"", observaciones:"", fotos_pedidas:false, fotos_recibidas:false, flyer:false }
  const [form, setForm] = useState(course ? {...course} : empty)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const fileRef = useRef()

  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleFile = async (e) => {
    const files = Array.from(e.target.files)
    for (const file of files) {
      const path = `cursos/${course?.id || 'new'}/${Date.now()}_${file.name}`
      const { data, error } = await supabase.storage.from('archivos').upload(path, file)
      if (!error) {
        const { data: { publicUrl } } = supabase.storage.from('archivos').getPublicUrl(path)
        await supabase.from('archivos').insert({ curso_id: course?.id, nombre: file.name, tipo: file.type, url: publicUrl })
      }
    }
  }

  const handleSave = async () => {
    const req = ["evento","nombre","fecha","dictante","lugar"]
    const e = {}
    req.forEach(k=>{ if(!form[k]) e[k]=true })
    setErrors(e)
    if (Object.keys(e).length > 0) return
    setSaving(true)
    await onSave(form, currentUser)
    setSaving(false)
  }

  const inp = { width:"100%", padding:"7px 10px", borderRadius:7, border:"1px solid #e5e5e5", fontSize:13, background:"#fafafa", color:"#1a1a1a", boxSizing:"border-box", outline:"none", fontFamily:"inherit" }
  const lbl = (t,k,req) => <label style={{ fontSize:11, color:errors[k]?"#c0392b":"#aaa", fontWeight:500, display:"block", marginBottom:3, textTransform:"uppercase", letterSpacing:0.4 }}>{t}{req?" *":""}</label>

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.35)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:18, padding:"24px", width:"100%", maxWidth:500, maxHeight:"92vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <span style={{ fontSize:16, fontWeight:500 }}>{course?"Editar curso":"Nuevo curso"}</span>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#aaa" }}>✕</button>
        </div>

        <div style={{ marginBottom:10 }}>
          {lbl("Tipo de evento","evento",true)}
          <select value={form.evento} onChange={e=>set("evento",e.target.value)} style={{...inp, borderColor:errors.evento?"#e74c3c":"#e5e5e5"}}>
            {TIPO_OPTS.map(o=><option key={o}>{o}</option>)}
          </select>
        </div>

        {[["Nombre del curso","nombre",true],["Dictante","dictante",true],["Lugar","lugar",true],["Casa dental","casa_dental",false],["Promotor","promotor",false],["Productos utilizados","productos",false]].map(([label,key,req])=>(
          <div key={key} style={{ marginBottom:10 }}>
            {lbl(label,key,req)}
            <input value={form[key]||""} onChange={e=>set(key,e.target.value)} style={{...inp, borderColor:errors[key]?"#e74c3c":"#e5e5e5"}} />
          </div>
        ))}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
          <div>
            {lbl("Fecha inicio","fecha",true)}
            <input type="date" value={form.fecha||""} onChange={e=>set("fecha",e.target.value)} style={{...inp, borderColor:errors.fecha?"#e74c3c":"#e5e5e5"}} />
          </div>
          <div>
            {lbl("Fecha fin","fecha_hasta",false)}
            <input type="date" value={form.fecha_hasta||""} onChange={e=>set("fecha_hasta",e.target.value)} style={inp} />
          </div>
        </div>

        <div style={{ marginBottom:10 }}>
          {lbl("Alumnos estimados","alumnos_estimados",false)}
          <input type="number" value={form.alumnos_estimados||""} onChange={e=>set("alumnos_estimados",e.target.value)} style={inp} />
        </div>

        {[["Donación","donacion","donacion_detalle"],["Honorarios","honorarios","honorarios_detalle"],["¿Compraron productos?","compraron_productos","compraron_detalle"]].map(([label,key,detKey])=>(
          <div key={key} style={{ marginBottom:10 }}>
            {lbl(label,key,false)}
            <div style={{ display:"flex", gap:8, marginBottom:form[key]?8:0 }}>
              {[["Sí",true],["No",false]].map(([l,v])=>(
                <button key={l} onClick={()=>set(key,v)} style={{ padding:"5px 18px", borderRadius:7, fontSize:13, cursor:"pointer", fontWeight:500, border:`1px solid ${form[key]===v?(v?"#b0deba":"#e5e5e5"):"#e5e5e5"}`, background:form[key]===v?(v?"#eef7f0":"#f5f5f5"):"#fff", color:form[key]===v?(v?"#2a7d3f":"#555"):"#bbb" }}>{l}</button>
              ))}
            </div>
            {form[key] && <textarea value={form[detKey]||""} onChange={e=>set(detKey,e.target.value)} placeholder="Describí qué se agregó..." rows={2} style={{...inp, resize:"vertical"}} />}
          </div>
        ))}

        <div style={{ marginBottom:10 }}>
          {lbl("Observaciones","",false)}
          <textarea value={form.observaciones||""} onChange={e=>set("observaciones",e.target.value)} rows={2} style={{...inp, resize:"vertical"}} />
        </div>

        <div style={{ marginBottom:10 }}>
          {lbl("Adjuntar archivos","",false)}
          <button onClick={()=>fileRef.current.click()} style={{ padding:"7px 12px", borderRadius:7, border:"1px dashed #ddd", background:"#fafafa", fontSize:12, color:"#888", cursor:"pointer", width:"100%" }}>+ Adjuntar archivo</button>
          <input ref={fileRef} type="file" multiple style={{ display:"none" }} onChange={handleFile} />
          {!course && <p style={{ fontSize:11, color:"#bbb", marginTop:4 }}>Guardá el curso primero para adjuntar archivos.</p>}
        </div>

        {currentUser.rol==="admin" && (
          <div style={{ marginBottom:10 }}>
            {lbl("Seguimiento interno","",false)}
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {[["fotos_pedidas","Fotos pedidas"],["fotos_recibidas","Fotos recibidas"],["flyer","Flyer"]].map(([k,l])=>(
                <label key={k} style={{ display:"flex", alignItems:"center", gap:5, fontSize:13, cursor:"pointer", padding:"4px 10px", borderRadius:999, background:form[k]?"#eef7f0":"#f5f5f5", color:form[k]?"#2a7d3f":"#999", border:`1px solid ${form[k]?"#b0deba":"#e0e0e0"}` }}>
                  <input type="checkbox" checked={!!form[k]} onChange={e=>set(k,e.target.checked)} style={{ accentColor:ORANGE }} />{l}
                </label>
              ))}
            </div>
          </div>
        )}

        {Object.keys(errors).length>0 && <div style={{ fontSize:12, color:"#c0392b", marginBottom:8 }}>Completá los campos obligatorios (*)</div>}

        <div style={{ display:"flex", gap:8, marginTop:16 }}>
          <button onClick={onClose} style={{ flex:1, padding:"10px", borderRadius:9, border:"1px solid #e5e5e5", background:"#fff", fontSize:13, cursor:"pointer", color:"#555" }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving} style={{ flex:2, padding:"10px", borderRadius:9, border:"none", background:ORANGE, color:"#fff", fontSize:13, fontWeight:500, cursor:"pointer", opacity:saving?0.7:1 }}>
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── CARD ───────────────────────────────────────────────
function CourseCard({ course, onEdit, onDuplicate }) {
  const status = getStatus(course.fecha)
  const isThisWeek = status==="esta semana"
  const productos = course.productos ? course.productos.split(",").map(p=>p.trim()).filter(Boolean) : []
  return (
    <div style={{ background:"#fff", borderRadius:14, border:`1.5px solid ${isThisWeek?ORANGE+"66":"#efefef"}`, padding:"18px 20px", display:"flex", flexDirection:"column", gap:10, position:"relative" }}>
      {isThisWeek && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, borderRadius:"14px 14px 0 0", background:ORANGE }} />}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:6, flexWrap:"wrap" }}>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          <Badge tipo={course.evento} />
          <StatusPill status={status} />
        </div>
        <span style={{ fontSize:12, fontWeight:500, color:ORANGE }}>{fmtDate(course.fecha, course.fecha_hasta)}</span>
      </div>
      <div>
        <div style={{ fontSize:17, fontWeight:500, color:"#1a1a1a", marginBottom:3 }}>{course.nombre}</div>
        <div style={{ fontSize:13, color:"#666" }}>{[course.dictante,course.lugar].filter(Boolean).join(" · ")}</div>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:3 }}>
        {course.casa_dental && <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ fontSize:12, color:"#aaa" }}>Casa dental</span><span style={{ fontSize:13, color:"#333" }}>{course.casa_dental}</span></div>}
        {course.promotor    && <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ fontSize:12, color:"#aaa" }}>Promotor</span><span style={{ fontSize:13, color:"#333" }}>{course.promotor}</span></div>}
        {course.alumnos_estimados && <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ fontSize:12, color:"#aaa" }}>Alumnos</span><span style={{ fontSize:13, color:"#333" }}>{course.alumnos_estimados}</span></div>}
      </div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
        {[["Donación",course.donacion,course.donacion_detalle],["Honorarios",course.honorarios,course.honorarios_detalle],["Compraron",course.compraron_productos,course.compraron_detalle]].map(([l,a,d])=>(
          <span key={l} title={a&&d?d:""} style={{ fontSize:11, padding:"3px 9px", borderRadius:999, fontWeight:500, background:a?"#eef7f0":"#f5f5f5", color:a?"#2a7d3f":"#bbb", border:`1px solid ${a?"#b0deba":"#e5e5e5"}` }}>{l}</span>
        ))}
      </div>
      {productos.length>0 && (
        <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
          {productos.map(p=><span key={p} style={{ fontSize:11, padding:"2px 8px", borderRadius:999, background:"#f9f6ff", color:"#6b3fb5", border:"1px solid #e0d5f7" }}>{p}</span>)}
        </div>
      )}
      {course.observaciones && <div style={{ fontSize:12, color:"#aaa", fontStyle:"italic" }}>"{course.observaciones}"</div>}
      <div style={{ borderTop:"1px solid #f5f5f5", paddingTop:10, display:"flex", gap:8 }}>
        <button onClick={()=>onEdit(course)} style={{ flex:2, padding:"6px", borderRadius:7, border:"1px solid #e5e5e5", background:"none", fontSize:12, color:"#555", cursor:"pointer", fontFamily:"inherit", fontWeight:500 }}
          onMouseEnter={e=>{e.currentTarget.style.background="#fff8f5";e.currentTarget.style.borderColor=ORANGE;e.currentTarget.style.color=ORANGE}}
          onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.borderColor="#e5e5e5";e.currentTarget.style.color="#555"}}>
          Editar
        </button>
        <button onClick={()=>onDuplicate(course)} style={{ flex:1, padding:"6px", borderRadius:7, border:"1px solid #e5e5e5", background:"none", fontSize:12, color:"#aaa", cursor:"pointer", fontFamily:"inherit" }}
          onMouseEnter={e=>e.currentTarget.style.background="#f5f5f5"}
          onMouseLeave={e=>e.currentTarget.style.background="none"}>
          Duplicar
        </button>
      </div>
    </div>
  )
}

// ── CALENDAR VIEW ──────────────────────────────────────
function CalView({ courses }) {
  const byMonth = {}
  courses.forEach(c => {
    if (!c.fecha) return
    const m = parseInt(c.fecha.split("-")[1])
    if (!byMonth[m]) byMonth[m]=[]
    byMonth[m].push(c)
  })
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:28 }}>
      {Object.keys(byMonth).sort((a,b)=>a-b).map(m=>(
        <div key={m}>
          <div style={{ fontSize:12, fontWeight:500, color:"#aaa", marginBottom:10, letterSpacing:1, textTransform:"uppercase" }}>{MONTHS_LONG[parseInt(m)]}</div>
          <div style={{ display:"flex", flexDirection:"column", borderRadius:12, overflow:"hidden", border:"1px solid #efefef" }}>
            {byMonth[m].sort((a,b)=>a.fecha.localeCompare(b.fecha)).map((c,i,arr)=>{
              const s = getStatus(c.fecha)
              return (
                <div key={c.id} style={{ display:"flex", alignItems:"center", gap:14, background:"#fff", padding:"12px 18px", borderBottom:i<arr.length-1?"1px solid #f5f5f5":"none", borderLeft:`3px solid ${s==="esta semana"?ORANGE:s==="vencido"?"#e74c3c":"transparent"}` }}>
                  <div style={{ minWidth:44, textAlign:"center" }}>
                    <div style={{ fontSize:14, fontWeight:600, color:ORANGE }}>{fmtDate(c.fecha, c.fecha_hasta)}</div>
                  </div>
                  <div style={{ width:1, height:32, background:"#f0f0f0" }} />
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:500, fontSize:14, color:"#1a1a1a", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.nombre}</div>
                    <div style={{ fontSize:12, color:"#999" }}>{[c.dictante,c.lugar].filter(Boolean).join(" · ")}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
                    <StatusPill status={s} />
                    <Badge tipo={c.evento} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── USER MANAGER ───────────────────────────────────────
function UserManager({ users, onClose, onRefresh }) {
  const [name, setName] = useState("")
  const [rol, setRol] = useState("promotor")
  const add = async () => {
    if (!name.trim()) return
    await supabase.from('usuarios').insert({ nombre:name.trim(), rol, avatar:name.trim().slice(0,2).toUpperCase() })
    setName("")
    onRefresh()
  }
  const remove = async (id) => {
    await supabase.from('usuarios').delete().eq('id', id)
    onRefresh()
  }
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.35)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:18, padding:"24px", width:"100%", maxWidth:400 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <span style={{ fontSize:16, fontWeight:500 }}>Gestionar usuarios</span>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#aaa" }}>✕</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
          {users.map(u=>(
            <div key={u.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", borderRadius:10, border:"1px solid #efefef" }}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:"#fff3ee", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:500, color:ORANGE }}>{u.avatar}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:500 }}>{u.nombre}</div>
                <div style={{ fontSize:11, color:"#aaa", textTransform:"capitalize" }}>{u.rol}</div>
              </div>
              {u.rol!=="admin" && <button onClick={()=>remove(u.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ddd", fontSize:14 }}>✕</button>}
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
          <div style={{ flex:2 }}>
            <label style={{ fontSize:11, color:"#aaa", display:"block", marginBottom:3, textTransform:"uppercase", letterSpacing:0.4 }}>Nombre</label>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Nombre" style={{ width:"100%", padding:"7px 10px", borderRadius:7, border:"1px solid #e5e5e5", fontSize:13, boxSizing:"border-box", outline:"none", fontFamily:"inherit" }} />
          </div>
          <div style={{ flex:1 }}>
            <label style={{ fontSize:11, color:"#aaa", display:"block", marginBottom:3, textTransform:"uppercase", letterSpacing:0.4 }}>Rol</label>
            <select value={rol} onChange={e=>setRol(e.target.value)} style={{ width:"100%", padding:"7px 10px", borderRadius:7, border:"1px solid #e5e5e5", fontSize:13, outline:"none", fontFamily:"inherit" }}>
              <option value="promotor">Promotor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button onClick={add} style={{ padding:"7px 14px", borderRadius:7, border:"none", background:ORANGE, color:"#fff", fontSize:13, fontWeight:500, cursor:"pointer" }}>+ Agregar</button>
        </div>
      </div>
    </div>
  )
}

// ── MAIN ───────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [users, setUsers]     = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState("")
  const [filterTipo, setFilterTipo]         = useState("")
  const [filterPromotor, setFilterPromotor] = useState("")
  const [onlyMine, setOnlyMine] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [creating, setCreating] = useState(false)
  const [view, setView]         = useState("cards")
  const [dashOpen, setDashOpen] = useState(true)
  const [showUsers, setShowUsers] = useState(false)

const fetchUsers = async () => {
    const { data, error } = await supabase.from('usuarios').select('*').order('created_at')
    console.log('usuarios:', data, 'error:', error)
    if (data) setUsers(data)
  }

  const fetchCourses = async () => {
    const { data } = await supabase.from('cursos').select('*').order('fecha')
    if (data) setCourses(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchUsers()
    fetchCourses()

    // Tiempo real
    const channel = supabase
      .channel('cursos-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cursos' }, fetchCourses)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const saveCourse = async (form, user) => {
    const payload = {
      evento: form.evento, nombre: form.nombre, fecha: form.fecha,
      fecha_hasta: form.fecha_hasta || null, dictante: form.dictante,
      lugar: form.lugar, casa_dental: form.casa_dental, promotor: form.promotor,
      productos: form.productos, alumnos_estimados: parseInt(form.alumnos_estimados) || null,
      donacion: form.donacion, donacion_detalle: form.donacion_detalle,
      honorarios: form.honorarios, honorarios_detalle: form.honorarios_detalle,
      compraron_productos: form.compraron_productos, compraron_detalle: form.compraron_detalle,
      observaciones: form.observaciones,
      fotos_pedidas: form.fotos_pedidas, fotos_recibidas: form.fotos_recibidas, flyer: form.flyer,
      updated_at: new Date().toISOString(),
    }

    if (form.id && !creating) {
      await supabase.from('cursos').update(payload).eq('id', form.id)
      await supabase.from('logs').insert({ curso_id: form.id, usuario: user.nombre, accion: 'Editado' })
      setEditing(null)
    } else {
      const { data } = await supabase.from('cursos').insert(payload).select().single()
      if (data) await supabase.from('logs').insert({ curso_id: data.id, usuario: user.nombre, accion: 'Curso creado' })
      setCreating(false)
      setEditing(null)
    }
    fetchCourses()
  }

  const duplicate = (course) => {
    setCreating(true)
    setEditing({ ...course, id: null, nombre: course.nombre + " (copia)", fecha: "", fecha_hasta: "" })
  }

  const promotores = [...new Set(courses.map(c=>c.promotor).filter(Boolean))]

  const filtered = useMemo(()=>{
    return courses
      .filter(c => onlyMine ? c.promotor===currentUser?.nombre : true)
      .filter(c => { const q=search.toLowerCase(); return !q||c.nombre?.toLowerCase().includes(q)||c.dictante?.toLowerCase().includes(q)||c.lugar?.toLowerCase().includes(q) })
      .filter(c => !filterTipo     || c.evento===filterTipo)
      .filter(c => !filterPromotor || c.promotor===filterPromotor)
      .sort((a,b)=>{
        if(!a.fecha) return 1; if(!b.fecha) return -1
        const da=new Date(a.fecha+"T00:00:00"), db=new Date(b.fecha+"T00:00:00")
        const fA=da>=TODAY, fB=db>=TODAY
        if(fA&&!fB) return -1; if(!fA&&fB) return 1
        return fA ? da-db : db-da
      })
  }, [courses, search, filterTipo, filterPromotor, onlyMine, currentUser])

  if (!currentUser) return <LoginScreen users={users} onLogin={setCurrentUser} />

  return (
    <div style={{ fontFamily:"'Inter', sans-serif", minHeight:"100vh", background:"#fafafa" }}>
      {/* Header */}
      <div style={{ background:"#fff", borderBottom:"1px solid #efefef", padding:"12px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:8, background:ORANGE, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ color:"#fff", fontWeight:700, fontSize:15 }}>D</span>
          </div>
          <div>
            <div style={{ fontWeight:600, fontSize:15, color:"#1a1a1a" }}>Dental Medrano</div>
            <div style={{ fontSize:11, color:"#aaa" }}>Gestión de cursos</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          <div style={{ display:"flex", background:"#f5f5f5", borderRadius:8, padding:3, gap:2 }}>
            {["cards","calendario"].map(v=>(
              <button key={v} onClick={()=>setView(v)} style={{ padding:"5px 12px", borderRadius:6, border:"none", fontSize:12, fontWeight:500, background:view===v?"#fff":"transparent", color:view===v?"#1a1a1a":"#999", boxShadow:view===v?"0 1px 4px rgba(0,0,0,0.08)":"none", cursor:"pointer" }}>
                {v==="cards"?"Cards":"Calendario"}
              </button>
            ))}
          </div>
          {currentUser.rol==="admin" && <button onClick={()=>setShowUsers(true)} style={{ padding:"6px 12px", borderRadius:8, border:"1px solid #e5e5e5", background:"#fff", fontSize:12, color:"#555", cursor:"pointer" }}>Usuarios</button>}
          <button onClick={()=>setCreating(true)} style={{ background:ORANGE, color:"#fff", border:"none", borderRadius:8, padding:"8px 14px", fontSize:13, fontWeight:500, cursor:"pointer" }}>+ Nuevo curso</button>
          <div style={{ display:"flex", alignItems:"center", gap:8, borderLeft:"1px solid #f0f0f0", paddingLeft:10 }}>
            <div style={{ width:28, height:28, borderRadius:"50%", background:"#fff3ee", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:500, color:ORANGE }}>{currentUser.avatar}</div>
            <div>
              <div style={{ fontSize:12, fontWeight:500, color:"#1a1a1a", lineHeight:1.2 }}>{currentUser.nombre}</div>
              <button onClick={()=>setCurrentUser(null)} style={{ background:"none", border:"none", fontSize:10, color:"#aaa", cursor:"pointer", padding:0, fontFamily:"inherit" }}>Salir</button>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard */}
      <div style={{ background:"#fff", borderBottom:"1px solid #efefef" }}>
        <button onClick={()=>setDashOpen(o=>!o)} style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", padding:"10px 20px", width:"100%", textAlign:"left" }}>
          <span style={{ fontSize:12, color:"#aaa", fontWeight:500, textTransform:"uppercase", letterSpacing:0.5 }}>Resumen</span>
          <span style={{ fontSize:11, color:"#ccc", marginLeft:"auto" }}>{dashOpen?"▲":"▼"}</span>
        </button>
        {dashOpen && <div style={{ padding:"0 20px 16px" }}><Dashboard courses={courses} user={currentUser} /></div>}
      </div>

      {/* Filters */}
      <div style={{ padding:"12px 20px", display:"flex", gap:8, flexWrap:"wrap", alignItems:"center", borderBottom:"1px solid #efefef", background:"#fff" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar nombre, dictante, lugar..." style={{ flex:1, minWidth:160, padding:"7px 12px", borderRadius:8, border:"1px solid #e5e5e5", fontSize:13, outline:"none", background:"#fafafa" }} />
        <select value={filterTipo} onChange={e=>setFilterTipo(e.target.value)} style={{ padding:"7px 10px", borderRadius:8, border:"1px solid #e5e5e5", fontSize:13, background:"#fafafa", color:"#555" }}>
          <option value="">Tipo</option>
          {TIPO_OPTS.map(t=><option key={t}>{t}</option>)}
        </select>
        <select value={filterPromotor} onChange={e=>setFilterPromotor(e.target.value)} style={{ padding:"7px 10px", borderRadius:8, border:"1px solid #e5e5e5", fontSize:13, background:"#fafafa", color:"#555" }}>
          <option value="">Promotor</option>
          {promotores.map(p=><option key={p}>{p}</option>)}
        </select>
        <button onClick={()=>setOnlyMine(o=>!o)} style={{ padding:"7px 12px", borderRadius:8, border:`1px solid ${onlyMine?ORANGE:"#e5e5e5"}`, background:onlyMine?"#fff8f5":"#fff", color:onlyMine?ORANGE:"#888", fontSize:12, cursor:"pointer", fontWeight:onlyMine?500:400 }}>
          Mis cursos
        </button>
        <span style={{ fontSize:12, color:"#aaa" }}>{filtered.length} resultado{filtered.length!==1?"s":""}</span>
      </div>

      {/* Content */}
      <div style={{ padding:"20px" }}>
        {loading ? (
          <div style={{ textAlign:"center", padding:"48px 0", color:"#aaa", fontSize:14 }}>Cargando...</div>
        ) : view==="cards" ? (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:14 }}>
            {filtered.length===0
              ? <div style={{ color:"#aaa", fontSize:14, gridColumn:"1/-1", textAlign:"center", padding:"48px 0" }}>No se encontraron cursos.</div>
              : filtered.map(c=><CourseCard key={c.id} course={c} onEdit={setEditing} onDuplicate={duplicate} />)
            }
          </div>
        ) : (
          <CalView courses={filtered} />
        )}
      </div>

      {(editing||creating) && (
        <EditModal
          course={creating&&!editing?null:editing}
          onClose={()=>{ setEditing(null); setCreating(false) }}
          onSave={saveCourse}
          currentUser={currentUser}
        />
      )}
      {showUsers && <UserManager users={users} onClose={()=>setShowUsers(false)} onRefresh={fetchUsers} />}
    </div>
  )
}

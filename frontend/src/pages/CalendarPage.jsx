import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const PHASE_COLORS = {
  Menstrual:  { bg: 'rgba(220,38,38,0.2)',  border: '#dc2626', dot: '#ef4444', icon: '🌑' },
  Follicular: { bg: 'rgba(37,99,235,0.2)',  border: '#2563eb', dot: '#3b82f6', icon: '🌱' },
  Ovulation:  { bg: 'rgba(217,119,6,0.2)',  border: '#d97706', dot: '#f59e0b', icon: '☀️' },
  Luteal:     { bg: 'rgba(124,58,237,0.2)', border: '#7c3aed', dot: '#a78bfa', icon: '🌙' },
}

const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']

function buildCalendar(year, month) {
  const first   = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < first; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  return cells
}

function toKey(year, month, day) {
  return `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
}

export default function CalendarPage() {
  const { user, token } = useAuth()
  const now   = new Date()
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [logs,  setLogs]  = useState({})   // { "2025-04-10": { phase, energy, symptoms } }
  const [selected, setSelected] = useState(null)
  const [loadErr, setLoadErr]   = useState('')

  useEffect(() => {
    if (!user) return
    fetch(`/calendar/${user.user_id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        const map = {}
        ;(data.logs || []).forEach(l => { map[l.date] = l })
        setLogs(map)
      })
      .catch(() => setLoadErr('Could not load calendar data'))
  }, [user])

  const cells = buildCalendar(year, month)
  const todayKey = toKey(now.getFullYear(), now.getMonth(), now.getDate())

  const prevMonth = () => {
    if (month === 0) { setYear(y => y-1); setMonth(11) }
    else setMonth(m => m-1)
    setSelected(null)
  }
  const nextMonth = () => {
    if (month === 11) { setYear(y => y+1); setMonth(0) }
    else setMonth(m => m+1)
    setSelected(null)
  }

  const selectedLog = selected ? logs[selected] : null

  // Phase legend counts for this month
  const monthCounts = {}
  cells.forEach(d => {
    if (!d) return
    const k = toKey(year, month, d)
    const l = logs[k]
    if (l?.phase) monthCounts[l.phase] = (monthCounts[l.phase] || 0) + 1
  })

  return (
    <div style={{ maxWidth:900, margin:'0 auto', padding:'40px 24px' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:'Cinzel, serif', fontSize:24, color:'var(--accent)', marginBottom:4 }}>
            📅 Cycle Calendar
          </h2>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Your rhythm mapped over time</p>
        </div>
        {/* Month nav */}
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <NavBtn onClick={prevMonth}>‹</NavBtn>
          <span style={{ fontFamily:'Cinzel, serif', fontSize:16, color:'var(--text)', minWidth:160, textAlign:'center' }}>
            {MONTHS[month]} {year}
          </span>
          <NavBtn onClick={nextMonth}>›</NavBtn>
        </div>
      </div>

      {/* Phase legend */}
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:20 }}>
        {Object.entries(PHASE_COLORS).map(([phase, c]) => (
          <div key={phase} style={{ display:'flex', alignItems:'center', gap:6,
            background:`${c.bg}`, border:`1px solid ${c.border}44`,
            borderRadius:20, padding:'4px 12px' }}>
            <span style={{ fontSize:12 }}>{c.icon}</span>
            <span style={{ fontSize:12, color:c.dot, fontWeight:500 }}>{phase}</span>
            {monthCounts[phase] && (
              <span style={{ fontSize:11, color:'var(--muted)' }}>({monthCounts[phase]}d)</span>
            )}
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:20, alignItems:'start' }}>
        {/* Calendar grid */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:20, overflow:'hidden' }}>
          {/* Day headers */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', background:'var(--surface2)' }}>
            {DAYS.map(d => (
              <div key={d} style={{ padding:'10px 0', textAlign:'center', fontSize:12,
                color:'var(--muted)', fontWeight:600, letterSpacing:0.5 }}>{d}</div>
            ))}
          </div>

          {/* Cells */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:1, background:'var(--border)' }}>
            {cells.map((day, i) => {
              if (!day) return <div key={i} style={{ background:'var(--surface)', minHeight:64 }} />
              const key   = toKey(year, month, day)
              const log   = logs[key]
              const phase = log?.phase
              const pc    = phase ? PHASE_COLORS[phase] : null
              const isToday    = key === todayKey
              const isSelected = key === selected

              return (
                <div key={i} onClick={() => setSelected(isSelected ? null : key)}
                  style={{
                    background: isSelected ? (pc?.bg || 'rgba(167,139,250,0.15)') : (pc?.bg || 'var(--surface)'),
                    minHeight:64, padding:'8px 6px', cursor: log ? 'pointer' : 'default',
                    border: isSelected ? `2px solid ${pc?.border || 'var(--accent)'}` : '2px solid transparent',
                    transition:'all 0.15s', position:'relative',
                  }}>
                  {/* Day number */}
                  <div style={{
                    width:26, height:26, borderRadius:'50%', display:'flex',
                    alignItems:'center', justifyContent:'center', fontSize:13,
                    fontWeight: isToday ? 700 : 400,
                    background: isToday ? 'var(--accent)' : 'transparent',
                    color: isToday ? '#fff' : phase ? pc.dot : 'var(--text)',
                    marginBottom:4,
                  }}>{day}</div>

                  {/* Phase dot + icon */}
                  {phase && (
                    <div style={{ display:'flex', alignItems:'center', gap:3 }}>
                      <div style={{ width:6, height:6, borderRadius:'50%', background:pc.dot, flexShrink:0 }} />
                      <span style={{ fontSize:10, color:pc.dot, fontWeight:500, whiteSpace:'nowrap',
                        overflow:'hidden', textOverflow:'ellipsis', maxWidth:44 }}>
                        {phase}
                      </span>
                    </div>
                  )}

                  {/* Symptom dots */}
                  {log?.symptoms?.length > 0 && (
                    <div style={{ display:'flex', gap:2, marginTop:3, flexWrap:'wrap' }}>
                      {log.symptoms.slice(0,3).map((_,si) => (
                        <div key={si} style={{ width:4, height:4, borderRadius:'50%', background:'var(--accent2)' }} />
                      ))}
                      {log.symptoms.length > 3 && (
                        <span style={{ fontSize:9, color:'var(--muted)' }}>+{log.symptoms.length-3}</span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Detail panel */}
        <div style={{ width:220, flexShrink:0 }}>
          {selectedLog ? (
            <div style={{
              background:'var(--surface)', border:`1px solid ${PHASE_COLORS[selectedLog.phase]?.border || 'var(--border)'}44`,
              borderRadius:16, padding:'18px',
              background: PHASE_COLORS[selectedLog.phase]?.bg || 'var(--surface)',
            }}>
              <p style={{ fontSize:11, color:'var(--muted)', marginBottom:8 }}>{selected}</p>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                <span style={{ fontSize:22 }}>{PHASE_COLORS[selectedLog.phase]?.icon || '🌙'}</span>
                <div>
                  <p style={{ fontSize:14, fontWeight:700, color: PHASE_COLORS[selectedLog.phase]?.dot || 'var(--accent)' }}>
                    {selectedLog.phase}
                  </p>
                  <p style={{ fontSize:12, color:'var(--muted)' }}>Day {selectedLog.day}</p>
                </div>
              </div>
              {selectedLog.energy && (
                <div style={{ marginBottom:10 }}>
                  <p style={{ fontSize:11, color:'var(--muted)', marginBottom:4, textTransform:'uppercase', letterSpacing:0.5 }}>Energy</p>
                  <p style={{ fontSize:13, color:'var(--text)' }}>{selectedLog.energy}</p>
                </div>
              )}
              {selectedLog.symptoms?.length > 0 && (
                <div>
                  <p style={{ fontSize:11, color:'var(--muted)', marginBottom:6, textTransform:'uppercase', letterSpacing:0.5 }}>Symptoms</p>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                    {selectedLog.symptoms.map((s,i) => (
                      <span key={i} style={{ background:'rgba(167,139,250,0.1)', border:'1px solid rgba(167,139,250,0.2)',
                        borderRadius:10, padding:'2px 8px', fontSize:11, color:'var(--accent)' }}>{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, padding:'18px' }}>
              <p style={{ fontSize:13, color:'var(--muted)', lineHeight:1.6 }}>
                Click any logged day to see details.
              </p>
              <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:8 }}>
                <Stat label="Days logged" value={Object.keys(logs).length} />
                <Stat label="This month" value={Object.keys(monthCounts).length > 0
                  ? Object.values(monthCounts).reduce((a,b)=>a+b,0) + ' days' : '—'} />
              </div>
            </div>
          )}
        </div>
      </div>

      {loadErr && <p style={{ color:'#f87171', fontSize:13, marginTop:12 }}>{loadErr}</p>}
    </div>
  )
}

function NavBtn({ onClick, children }) {
  return (
    <button onClick={onClick} style={{
      width:36, height:36, borderRadius:10, border:'1px solid var(--border)',
      background:'var(--surface)', color:'var(--text)', fontSize:20,
      cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
      transition:'all 0.15s',
    }}>{children}</button>
  )
}

function Stat({ label, value }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
      <span style={{ fontSize:12, color:'var(--muted)' }}>{label}</span>
      <span style={{ fontSize:13, fontWeight:600, color:'var(--accent)' }}>{value}</span>
    </div>
  )
}

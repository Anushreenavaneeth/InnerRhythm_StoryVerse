import CharacterAvatar from '../components/CharacterAvatar.jsx'
import EnergyMeter from '../components/EnergyMeter.jsx'
import PhaseOrb from '../components/PhaseOrb.jsx'

const PHASE_COLORS = {
  Menstrual:  { from: '#dc2626', to: '#7f1d1d', icon: '🌑' },
  Follicular: { from: '#2563eb', to: '#1e3a8a', icon: '🌱' },
  Ovulation:  { from: '#d97706', to: '#78350f', icon: '☀️' },
  Luteal:     { from: '#7c3aed', to: '#3b0764', icon: '🌙' },
}

export default function Dashboard({ result, setPage, onLogToday }) {
  const { phase, energy, story, character, plan, pcos, symptoms } = result
  const phaseColor = PHASE_COLORS[phase] || PHASE_COLORS.Luteal
  const charColor  = character?.color || '#a78bfa'

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>

      {/* Top bar */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:'Cinzel, serif', fontSize:22, color:'var(--accent)', marginBottom:2 }}>Today's Rhythm</h2>
          <p style={{ color:'var(--muted)', fontSize:13 }}>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
        </div>
        <button onClick={onLogToday} style={{
          background:'linear-gradient(135deg, #7c3aed, #a78bfa)',
          color:'#fff', border:'none', borderRadius:10,
          padding:'9px 20px', fontSize:13, fontWeight:600, cursor:'pointer',
          boxShadow:'0 0 20px rgba(167,139,250,0.25)',
        }}>
          📝 Log Today
        </button>
      </div>

      {/* Phase Hero */}
      <div style={{
        background:`linear-gradient(135deg, ${phaseColor.from}22, ${phaseColor.to}44)`,
        border:`1px solid ${phaseColor.from}44`,
        borderRadius:24, padding:'32px', marginBottom:24,
        position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200,
          background:`radial-gradient(circle, ${phaseColor.from}33, transparent 70%)`, borderRadius:'50%' }} />
        <div style={{ display:'flex', alignItems:'flex-start', gap:20, flexWrap:'wrap' }}>
          <PhaseOrb phase={phase} color={phaseColor} />
          <div style={{ flex:1, minWidth:200 }}>
            <p style={{ fontSize:12, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1, marginBottom:4 }}>Today's Phase</p>
            <h2 style={{ fontFamily:'Cinzel, serif', fontSize:32, color:'#fff', marginBottom:8 }}>
              {phaseColor.icon} {phase}
            </h2>
            <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
              <Tag label={`Energy: ${energy.energy}`} color="#a78bfa" />
              <Tag label={`Focus: ${energy.focus}`} color="#f472b6" />
            </div>
          </div>
          <EnergyMeter level={energy.level} />
        </div>
      </div>

      {/* Character Story Card */}
      <div style={{
        ...card,
        background:`linear-gradient(135deg, ${charColor}10, var(--surface))`,
        border:`1px solid ${charColor}33`,
      }}>
        <div style={{ display:'flex', gap:20, alignItems:'center', flexWrap:'wrap' }}>
          {/* Mini animated avatar */}
          <div style={{ flexShrink:0, cursor:'pointer' }} onClick={() => setPage('character')}>
            <CharacterAvatar
              genre={character?.genre || 'anime/fantasy'}
              color={charColor}
              name={character?.name || ''}
              size={100}
            />
          </div>
          <div style={{ flex:1, minWidth:200 }}>
            <p style={{ fontSize:12, fontWeight:700, color:charColor, textTransform:'uppercase', letterSpacing:1, marginBottom:6 }}>
              🎭 {character?.name}'s Story
            </p>
            <p style={{ fontSize:14, color:charColor, fontStyle:'italic', marginBottom:8, opacity:0.9 }}>
              {story?.intro || `Meet ${character?.name}, a warrior whose strength comes in waves.`}
            </p>
            <p style={{ fontSize:15, lineHeight:1.8, color:'var(--text)' }}>
              {story?.story || story}
            </p>
            {story?.suggestion && (
              <div style={{ marginTop:10, padding:'8px 14px', background:`${charColor}15`,
                border:`1px solid ${charColor}33`, borderRadius:10 }}>
                <p style={{ fontSize:13, color:charColor }}>💡 {story.suggestion}</p>
              </div>
            )}
            {story?.pcos_insight && (
              <div style={{ marginTop:8, padding:'8px 14px', background:'rgba(251,146,60,0.08)',
                border:'1px solid rgba(251,146,60,0.25)', borderRadius:10 }}>
                <p style={{ fontSize:13, color:'#fb923c' }}>🔍 {story.pcos_insight}</p>
              </div>
            )}
            <button onClick={() => setPage('character')} style={{ ...linkBtn, color:charColor, marginTop:12 }}>
              Meet {character?.name} in full →
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:16, marginTop:16 }}>

        {/* Plan */}
        <div style={card}>
          <p style={cardLabel}>⚡ Today's Plan</p>
          {plan?.headline && (
            <p style={{ fontSize:13, color:'var(--accent)', fontStyle:'italic', marginBottom:12 }}>
              {plan.emoji} {plan.headline}
            </p>
          )}
          <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:8 }}>
            {plan?.tasks?.map((t,i) => (
              <li key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:14, color:'var(--text)' }}>
                <span style={{ color:'#4ade80', fontSize:12 }}>✓</span> {t}
              </li>
            ))}
          </ul>
          {plan?.tip && (
            <p style={{ marginTop:12, fontSize:13, color:'var(--muted)', borderTop:'1px solid var(--border)', paddingTop:12 }}>
              💡 {plan.tip}
            </p>
          )}
        </div>

        {/* Symptoms */}
        <div style={card}>
          <p style={cardLabel}>💫 Symptom Map</p>
          {symptoms && Object.entries(symptoms).map(([cat, items]) =>
            items?.length > 0 && (
              <div key={cat} style={{ marginBottom:10 }}>
                <p style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:0.8, marginBottom:4 }}>
                  {cat.replace('_',' ')}
                </p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
                  {items.map((s,i) => <span key={i} style={chip}>{s}</span>)}
                </div>
              </div>
            )
          )}
          {(!symptoms || Object.values(symptoms).every(a => !a?.length)) && (
            <p style={{ color:'var(--muted)', fontSize:14 }}>No symptoms logged</p>
          )}
        </div>

        {/* PCOS */}
        <div style={{
          ...card,
          borderColor: pcos?.irregular ? 'rgba(251,146,60,0.3)' : 'var(--border)',
          background:  pcos?.irregular ? 'rgba(251,146,60,0.05)' : 'var(--surface)',
        }}>
          <p style={cardLabel}>🔍 Pattern Insight</p>
          <p style={{ fontSize:13, fontWeight:600, color: pcos?.irregular ? '#fb923c' : '#4ade80', marginBottom:8 }}>
            {pcos?.status}
          </p>
          <p style={{ fontSize:14, color:'var(--muted)', lineHeight:1.6 }}>{pcos?.message}</p>
          {pcos?.average > 0 && (
            <p style={{ fontSize:12, color:'var(--muted)', marginTop:8 }}>
              Avg: {pcos.average} days · Spread: {pcos.spread} days
            </p>
          )}
        </div>
      </div>

      {/* Avoid */}
      {plan?.avoid?.length > 0 && (
        <div style={{ ...card, marginTop:16, borderColor:'rgba(239,68,68,0.2)', background:'rgba(239,68,68,0.04)' }}>
          <p style={{ ...cardLabel, color:'#f87171' }}>🚫 Avoid Today</p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {plan.avoid.map((a,i) => (
              <span key={i} style={{ ...chip, background:'rgba(239,68,68,0.1)', color:'#f87171', borderColor:'rgba(239,68,68,0.2)' }}>
                {a}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Tag({ label, color }) {
  return (
    <span style={{ background:`${color}22`, border:`1px solid ${color}44`, color, borderRadius:20, padding:'4px 12px', fontSize:13, fontWeight:500 }}>
      {label}
    </span>
  )
}

const card    = { background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, padding:'20px 24px' }
const cardLabel = { fontSize:12, fontWeight:700, color:'var(--accent)', textTransform:'uppercase', letterSpacing:1, marginBottom:14 }
const chip    = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:20, padding:'3px 10px', fontSize:12, color:'var(--muted)' }
const linkBtn = { background:'transparent', border:'none', fontSize:13, fontWeight:600, cursor:'pointer', padding:0 }

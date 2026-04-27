import { useAuth } from '../context/AuthContext.jsx'

export default function Nav({ page, setPage, hasResult, setupDone, onLogToday }) {
  const { user, logout } = useAuth()

  const tabs = [
    { id: 'dashboard', label: '🏠 Home',      always: true },
    { id: 'character', label: '🎭 Character', needsResult: true },
    { id: 'insights',  label: '📊 Insights',  needsResult: true },
    { id: 'calendar',  label: '📅 Calendar',  always: true },
    { id: 'tools',     label: '🛠️ Tools',     always: true },
  ]

  return (
    <nav style={{
      background:'rgba(18,18,26,0.97)',
      backdropFilter:'blur(16px)',
      borderBottom:'1px solid var(--border)',
      padding:'0 20px',
      display:'flex', alignItems:'center', justifyContent:'space-between',
      position:'sticky', top:0, zIndex:100, height:64, gap:12,
    }}>
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
        <span style={{ fontSize:20, filter:'drop-shadow(0 0 8px rgba(167,139,250,0.6))' }}>🌙</span>
        <span style={{ fontFamily:'Cinzel, serif', fontSize:15, fontWeight:600, color:'var(--accent)' }}>
          Inner Rhythm
        </span>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:2, flex:1, justifyContent:'center' }}>
        {tabs.map(t => {
          const disabled = t.needsResult && !hasResult
          return (
            <button key={t.id}
              onClick={() => !disabled && setPage(t.id)}
              style={{
                background: page === t.id ? 'rgba(167,139,250,0.15)' : 'transparent',
                color: page === t.id ? 'var(--accent)' : disabled ? '#2e2e45' : 'var(--muted)',
                border: page === t.id ? '1px solid rgba(167,139,250,0.3)' : '1px solid transparent',
                borderRadius:8, padding:'6px 13px', fontSize:13, fontWeight:500,
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition:'all 0.2s',
              }}>
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Right side */}
      <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        {/* Log Today button */}
        {setupDone && (
          <button onClick={onLogToday} style={{
            background: page === 'input'
              ? 'rgba(167,139,250,0.2)'
              : 'linear-gradient(135deg, #7c3aed88, #a78bfa88)',
            border: page === 'input' ? '1px solid var(--accent)' : '1px solid rgba(167,139,250,0.3)',
            borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600,
            color: page === 'input' ? 'var(--accent)' : '#fff',
            cursor:'pointer', transition:'all 0.2s',
          }}>
            📝 Log Today
          </button>
        )}

        {/* User avatar + name */}
        {user && (
          <>
            <div style={{
              width:30, height:30, borderRadius:'50%',
              background:'linear-gradient(135deg, #7c3aed, #f472b6)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:12, fontWeight:700, color:'#fff', flexShrink:0,
            }}>
              {user.username?.[0]?.toUpperCase() || '?'}
            </div>
            <span style={{ fontSize:13, color:'var(--muted)', maxWidth:80,
              overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user.username}
            </span>
            <button onClick={logout} style={{
              background:'transparent', border:'1px solid var(--border)',
              borderRadius:8, padding:'5px 10px', fontSize:12,
              color:'var(--muted)', cursor:'pointer', transition:'all 0.2s',
            }}>
              Sign out
            </button>
          </>
        )}
      </div>
    </nav>
  )
}

import { useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import CharacterPage from './pages/CharacterPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import InputPage from './pages/InputPage.jsx'
import InsightsPage from './pages/InsightsPage.jsx'
import ToolsPage from './pages/ToolsPage.jsx'

// Per-user key to track if they've done first setup
const setupKey = (uid) => `irs_setup_${uid}`

function AppInner() {
  const { user, loading } = useAuth()
  const [page, setPage]     = useState('dashboard')
  const [result, setResult] = useState(null)
  const [fetching, setFetching] = useState(false)

  // When user logs in, decide starting page
  useEffect(() => {
    if (!user) return
    const done = localStorage.getItem(setupKey(user.user_id))
    if (!done) {
      // First time — send to input
      setPage('input')
    } else {
      // Returning user — go to dashboard (or keep current page)
      setPage(p => p === 'input' ? 'dashboard' : p)
    }
  }, [user?.user_id])

  const handleResult = (data) => {
    setResult(data)
    // Mark setup as done for this user
    if (user) localStorage.setItem(setupKey(user.user_id), '1')
    setPage('dashboard')
  }

  if (loading) return <Splash />
  if (!user)   return <AuthPage />

  const hasResult = !!result
  const setupDone = !!localStorage.getItem(setupKey(user.user_id))

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Nav
        page={page}
        setPage={setPage}
        hasResult={hasResult}
        setupDone={setupDone}
        onLogToday={() => setPage('input')}
      />
      <main style={{ flex:1 }}>

        {/* Input — only accessible if setup not done, or via "Log Today" button */}
        {page === 'input' && (
          <InputPage
            setResult={handleResult}
            setLoading={setFetching}
            setPage={setPage}
            loading={fetching}
          />
        )}

        {page === 'dashboard' && (
          hasResult
            ? <Dashboard result={result} setPage={setPage} onLogToday={() => setPage('input')} />
            : <EmptyDashboard setPage={setPage} setupDone={setupDone} />
        )}

        {page === 'character' && result && (
          <CharacterPage character={result.character} phase={result.phase} />
        )}
        {page === 'character' && !result && <NeedData setPage={setPage} />}

        {page === 'insights' && result && <InsightsPage result={result} />}
        {page === 'insights' && !result && <NeedData setPage={setPage} />}

        {page === 'calendar' && <CalendarPage />}
        {page === 'tools'    && <ToolsPage />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function EmptyDashboard({ setPage, setupDone }) {
  return (
    <div style={{ maxWidth:500, margin:'80px auto', padding:'0 24px', textAlign:'center' }}>
      <div style={{ fontSize:64, marginBottom:20 }}>🌙</div>
      <h2 style={{ fontFamily:'Cinzel, serif', fontSize:24, color:'var(--accent)', marginBottom:12 }}>
        Welcome to Inner Rhythm
      </h2>
      <p style={{ color:'var(--muted)', fontSize:15, lineHeight:1.7, marginBottom:32 }}>
        {setupDone
          ? "Log today's cycle to see your story, energy forecast, and character."
          : "Let's set up your profile. It only takes a minute."}
      </p>
      <button onClick={() => setPage('input')} style={bigBtn}>
        {setupDone ? '📝 Log Today' : '✨ Get Started'}
      </button>
    </div>
  )
}

function NeedData({ setPage }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'60vh', flexDirection:'column', gap:16 }}>
      <p style={{ color:'var(--muted)', fontSize:16 }}>Log today's cycle first to unlock this page.</p>
      <button onClick={() => setPage('input')} style={bigBtn}>📝 Log Today</button>
    </div>
  )
}

function Splash() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
      <div style={{ fontSize:48, filter:'drop-shadow(0 0 20px rgba(167,139,250,0.5))' }}>🌙</div>
      <p style={{ color:'var(--muted)', fontSize:15 }}>Loading...</p>
    </div>
  )
}

const bigBtn = {
  background:'linear-gradient(135deg, #7c3aed, #a78bfa)',
  color:'#fff', border:'none', borderRadius:14,
  padding:'14px 32px', fontSize:15, fontWeight:700,
  cursor:'pointer', boxShadow:'0 0 28px rgba(167,139,250,0.3)',
}

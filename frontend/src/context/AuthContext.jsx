import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'irs_token'

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [token, setToken] = useState(() =>
    localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || null
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      fetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.ok ? r.json() : null)
        .then(u => { setUser(u); setLoading(false) })
        .catch(() => { clearAuth(); setLoading(false) })
    } else {
      setLoading(false)
    }
  }, [])

  const saveAuth = (tok, usr, staySignedIn = false) => {
    // staySignedIn=true → localStorage (survives browser close)
    // staySignedIn=false → sessionStorage (clears when tab closes)
    if (staySignedIn) {
      localStorage.setItem(STORAGE_KEY, tok)
      sessionStorage.removeItem(STORAGE_KEY)
    } else {
      sessionStorage.setItem(STORAGE_KEY, tok)
      localStorage.removeItem(STORAGE_KEY)
    }
    setToken(tok)
    setUser(usr)
  }

  const clearAuth = () => {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, saveAuth, logout: clearAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

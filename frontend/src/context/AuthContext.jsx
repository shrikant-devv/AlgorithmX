import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('skillbridge_user')
      if (stored) setUser(JSON.parse(stored))
    } catch {}
    setLoading(false)
  }, [])

  const loginWithGoogle = (googleUser) => {
    const userData = {
      id: googleUser.id || 'demo-user',
      name: googleUser.name,
      email: googleUser.email,
      picture: googleUser.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(googleUser.name)}&background=6c63ff&color=fff&size=128`,
      provider: 'google',
      loginTime: new Date().toISOString(),
    }
    setUser(userData)
    localStorage.setItem('skillbridge_user', JSON.stringify(userData))
    return userData
  }

  const loginDemo = () => {
    const userData = {
      id: 'demo-user',
      name: 'Demo Learner',
      email: 'demo@skillbridge.ai',
      picture: 'https://ui-avatars.com/api/?name=Demo+Learner&background=6c63ff&color=fff&size=128',
      provider: 'demo',
      loginTime: new Date().toISOString(),
    }
    setUser(userData)
    localStorage.setItem('skillbridge_user', JSON.stringify(userData))
    return userData
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('skillbridge_user')
    // Also revoke Google token if available
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect()
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginWithGoogle, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

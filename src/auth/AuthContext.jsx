import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { login as loginRequest } from '../api/admin.js'
import { connectAuth } from '../api/client.js'

const KEY = 'ats.admin'
const AuthContext = createContext(null)

// The token lives in this tab's session storage only, so closing the tab signs the admin out.
const readStored = () => {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(KEY) || 'null')
    if (value && value.expiresAt > Date.now()) return value
    window.sessionStorage.removeItem(KEY)
  } catch {
    /* storage blocked or damaged: treat as signed out */
  }
  return null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored)
  const [notice, setNotice] = useState(null)
  const tokenRef = useRef(session?.token || null)
  tokenRef.current = session?.token || null

  const signOut = useCallback((message) => {
    try {
      window.sessionStorage.removeItem(KEY)
    } catch {
      /* nothing to clear */
    }
    setSession(null)
    setNotice(typeof message === 'string' ? message : null)
  }, [])

  useEffect(() => {
    connectAuth({ token: () => tokenRef.current, unauthorized: () => signOut('Your session ended. Please sign in again.') })
  }, [signOut])

  const signIn = useCallback(async (email, password) => {
    const result = await loginRequest(email, password)
    const next = { token: result.token, admin: result.admin, expiresAt: Date.now() + (result.expiresInHours * 60 - 5) * 60 * 1000 }
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* the session still works until the page is reloaded */
    }
    setNotice(null)
    setSession(next)
  }, [])

  const value = useMemo(
    () => ({
      admin: session?.admin || null,
      notice,
      signIn,
      signOut,
      // Matches the server: managers are SUPER_ADMIN and ADMIN.
      isManager: ['SUPER_ADMIN', 'ADMIN'].includes(session?.admin?.role),
      isSuper: session?.admin?.role === 'SUPER_ADMIN',
    }),
    [session, notice, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)

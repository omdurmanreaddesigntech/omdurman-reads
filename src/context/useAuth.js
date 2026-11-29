/**
 * Auth context object and consumer hook.
 *
 * Purpose:
 * Shares the auth context instance between AuthContext.jsx (the provider)
 * and any component that needs the current user or sign-in actions.
 *
 * Why it exists:
 * React Fast Refresh only treats a module as a component module when it
 * exports components alone. Keeping the context and hook in this plain
 * module lets AuthContext.jsx export just AuthProvider, so `eslint .` stays
 * warning-free.
 *
 * Used by:
 * src/context/AuthContext.jsx, challenge and editor components
 */
import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

/**
 * Reads the nearest auth provider value.
 *
 * @returns {{
 *   user: object | null,
 *   loading: boolean,
 *   isConfigured: boolean,
 *   isEditor: boolean,
 *   authError: string,
 *   signInWithGoogle: () => Promise<object | null>,
 *   signOutUser: () => Promise<void>,
 *   clearAuthError: () => void,
 * }}
 */
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }
  return value
}

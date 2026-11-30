/**
 * Authentication context.
 *
 * Purpose:
 * Holds the current Firebase user, loading state, editor flag, and Arabic
 * error message for the optional Reading Challenge Google sign-in.
 *
 * Why it exists:
 * The challenge, editor panel, and navbar all need the same auth state and
 * the same sign-in/out actions. One provider owns the Firebase subscription
 * so no component creates its own listener, and the app stays fully usable
 * when Firebase is not configured. The hook lives in useAuth.js so this file
 * exports only a component and satisfies react-refresh.
 *
 * Used by:
 * src/App.jsx (provider), src/context/useAuth.js consumers
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth'
import { AuthContext } from './useAuth'
import {
  getFirebaseServices,
  isAuthorizedEditorEmail,
  isFirebaseConfigured,
} from '../lib/firebase'
import { upsertPrivateUserProfile } from '../lib/challengeStore'
import {
  resolveUserPhotoUrl,
  saveOwnerAvatar,
  syncReaderProfileToActiveRound,
} from '../lib/googleAvatar'

const UNCONFIGURED_MESSAGE =
  'تسجيل الدخول عبر جوجل غير متاح حالياً لأن إعدادات Firebase لم تُربط بعد. يمكنك متابعة القراءة كزائر.'

const AUTH_ERROR_MESSAGES = {
  'auth/popup-closed-by-user': 'تم إغلاق نافذة تسجيل الدخول قبل إكمال العملية.',
  'auth/cancelled-popup-request': 'تم إلغاء طلب تسجيل الدخول. حاول مرة أخرى.',
  'auth/network-request-failed': 'تعذّر الاتصال بالإنترنت. تحقّق من الشبكة وحاول مرة أخرى.',
  'auth/too-many-requests': 'محاولات كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مجدداً.',
  'auth/unauthorized-domain': 'هذا النطاق غير مسجّل في إعدادات Firebase Auth.',
  'auth/operation-not-allowed': 'تسجيل الدخول عبر جوجل غير مفعّل في إعدادات Firebase.',
  'auth/account-exists-with-different-credential':
    'يوجد حساب بهذا البريد بطريقة تسجيل دخول أخرى. استخدم الطريقة الأصلية.',
  'auth/user-disabled': 'تم تعطيل هذا الحساب. تواصل مع إدارة المبادرة.',
}

function mapAuthError(error) {
  const code = error && typeof error.code === 'string' ? error.code : ''
  return AUTH_ERROR_MESSAGES[code] || 'تعذّر تسجيل الدخول. حاول مرة أخرى.'
}

/**
 * Provides Firebase auth state and Google sign-in actions to the app.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function AuthProvider({ children }) {
  const configured = isFirebaseConfigured()
  const [services] = useState(() => (configured ? getFirebaseServices() : null))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(services))
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!services) {
      return undefined
    }

    let active = true

    getRedirectResult(services.auth).catch((error) => {
      if (active) setAuthError(mapAuthError(error))
    })

    const unsubscribe = onAuthStateChanged(
      services.auth,
      (nextUser) => {
        if (!active) return
        setUser(nextUser)
        setLoading(false)

        if (nextUser) {
          const photoURL = resolveUserPhotoUrl(nextUser)
          const userIsEditor = isAuthorizedEditorEmail(
            nextUser.email,
            nextUser.emailVerified === true,
          )

          // Profile/avatar sync failures (offline, rules, quota) must never block
          // sign-in itself; the app and leaderboard stay responsive either way.
          upsertPrivateUserProfile({
            uid: nextUser.uid,
            email: nextUser.email || '',
            displayName: nextUser.displayName || '',
            photoURL,
          }).catch(() => {})

          // Every regular signed-in reader is immediately published to the active
          // round leaderboard with their Google photo so other users see them.
          // The Book Editor is already displayed at #3 via challengeConfig/ownerAvatar
          // (so we only update their live row if they already started reading).
          syncReaderProfileToActiveRound({
            uid: nextUser.uid,
            displayName: nextUser.displayName || '',
            photoURL,
            autoRegister: !userIsEditor,
          }).catch(() => {})

          if (photoURL && userIsEditor) {
            saveOwnerAvatar(photoURL).catch(() => {})
          }
        }
      },
      (error) => {
        if (!active) return
        setLoading(false)
        setAuthError(mapAuthError(error))
      },
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [services])

  const signInWithGoogle = useCallback(async () => {
    setAuthError('')

    if (!isFirebaseConfigured()) {
      setAuthError(UNCONFIGURED_MESSAGE)
      return null
    }

    const services = getFirebaseServices()
    if (!services) {
      setAuthError(UNCONFIGURED_MESSAGE)
      return null
    }

    try {
      const result = await signInWithPopup(services.auth, services.googleProvider)
      return result.user
    } catch (error) {
      const code = error && typeof error.code === 'string' ? error.code : ''
      const shouldRedirect =
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'

      if (shouldRedirect) {
        try {
          await signInWithRedirect(services.auth, services.googleProvider)
          return null
        } catch (redirectError) {
          setAuthError(mapAuthError(redirectError))
          return null
        }
      }

      setAuthError(mapAuthError(error))
      return null
    }
  }, [])

  const signOutUser = useCallback(async () => {
    setAuthError('')
    const services = getFirebaseServices()
    if (!services) return

    try {
      await signOut(services.auth)
    } catch (error) {
      setAuthError(mapAuthError(error))
    }
  }, [])

  const clearAuthError = useCallback(() => setAuthError(''), [])

  const isEditor = Boolean(
    user && isAuthorizedEditorEmail(user.email, user.emailVerified === true),
  )

  const value = useMemo(
    () => ({
      user,
      loading,
      isConfigured: configured,
      isEditor,
      authError,
      signInWithGoogle,
      signOutUser,
      clearAuthError,
    }),
    [
      user,
      loading,
      configured,
      isEditor,
      authError,
      signInWithGoogle,
      signOutUser,
      clearAuthError,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

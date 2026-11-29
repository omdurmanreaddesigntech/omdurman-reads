/**
 * Firebase client initialization.
 *
 * Purpose:
 * Creates the single Firebase app, Auth instance, Firestore database, and
 * Google provider used by the optional Reading Challenge sign-in.
 *
 * Why it exists:
 * Firebase throws when an app is initialized twice, so every caller must
 * share one lazily-created instance. Configuration comes from Vite env vars
 * (never committed), and every accessor degrades safely to an empty state
 * when the project has not been connected yet. That keeps Gallery, Offices,
 * Legal pages, and anonymous reading fully usable without Firebase.
 *
 * Used by:
 * src/context/AuthContext.jsx, src/lib/challengeStore.js,
 * tests/unit/challengeStore.test.js
 */
import { getApps, initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

let cachedServices = null

/**
 * Reads the public Firebase web config from Vite env vars.
 *
 * @returns {{
 *   apiKey: string,
 *   authDomain: string,
 *   projectId: string,
 *   storageBucket: string,
 *   messagingSenderId: string,
 *   appId: string,
 * }}
 */
function readFirebaseConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  }
}

/**
 * Reports whether the minimum Firebase web config is present.
 *
 * @returns {boolean} True only when apiKey, authDomain, projectId, and appId
 *   are all non-empty.
 */
export function isFirebaseConfigured() {
  const config = readFirebaseConfig()
  return Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)
}

/**
 * Returns the shared Firebase services, creating them on first use.
 *
 * @returns {{
 *   app: import('firebase/app').FirebaseApp,
 *   auth: import('firebase/auth').Auth,
 *   db: import('firebase/firestore').Firestore,
 *   googleProvider: import('firebase/auth').GoogleAuthProvider,
 * } | null} Null when Firebase env vars are missing; never throws.
 */
export function getFirebaseServices() {
  if (!isFirebaseConfigured()) {
    cachedServices = null
    return null
  }

  if (cachedServices) {
    return cachedServices
  }

  const existingApp = getApps()[0]
  const app = existingApp || initializeApp(readFirebaseConfig())
  const googleProvider = new GoogleAuthProvider()
  googleProvider.setCustomParameters({ prompt: 'select_account' })

  cachedServices = {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    googleProvider,
  }

  return cachedServices
}

/**
 * Reads the single authorized Book Editor email.
 *
 * @returns {string} Trimmed lowercase email, or an empty string when the env
 *   var is absent.
 */
export function getAuthorizedEditorEmail() {
  return String(import.meta.env.VITE_BOOK_EDITOR_EMAIL || '')
    .trim()
    .toLowerCase()
}

/**
 * Checks whether an account may use the Book Editor panel.
 *
 * @param {string} email Account email from Firebase Auth.
 * @param {boolean} [emailVerified=true] Whether Firebase reports a verified
 *   address. Unverified accounts are never editors.
 * @returns {boolean}
 */
export function isAuthorizedEditorEmail(email, emailVerified = true) {
  const configuredEmail = getAuthorizedEditorEmail()
  if (!configuredEmail || emailVerified !== true) {
    return false
  }

  return String(email || '').trim().toLowerCase() === configuredEmail
}

import { initializeApp, getApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'

// Enable emulator mode when VITE_USE_EMULATORS is set (via .env.development)
// or when running Vite dev server (import.meta.env.DEV)
const isEmulatorMode = import.meta.env.VITE_USE_EMULATORS === 'true'

// To test App Check locally:
// 1. Set VITE_TEST_APPCHECK=true in .env.local
// 2. Register a debug token in Firebase Console (App Check → Apps → Manage debug tokens)
// 3. Set VITE_APPCHECK_DEBUG_TOKEN=<your-debug-token> in .env.local
// This will use production config but with App Check debug mode
const testAppCheckLocally = import.meta.env.DEV && import.meta.env.VITE_TEST_APPCHECK === 'true'

// Production Firebase config
const productionConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  appId: '1:563789376070:web:32494cf1048995eaf07847',
  authDomain: 'fir-cloud-491613.firebaseapp.com',
  databaseURL: 'https://agile-poker-junaid.europe-west1.firebasedatabase.app',
  projectId: 'firebase-cloud-491613'
}

// Emulator config uses demo project
const emulatorConfig = {
  apiKey: 'demo-key',
  projectId: 'demo-agile-poker',
  authDomain: 'localhost',
  databaseURL: 'http://localhost:9001?ns=demo-agile-poker'
}

// Use production config when testing App Check locally, otherwise use emulator config
const useProductionConfig = !isEmulatorMode || testAppCheckLocally
const firebaseConfig = useProductionConfig ? productionConfig : emulatorConfig
const app = initializeApp(firebaseConfig)

// Initialize App Check in production OR when testing App Check locally
if (!isEmulatorMode || testAppCheckLocally) {
  // Enable debug token for local App Check testing
  // The token will be logged to console on first run - register it in Firebase Console
  if (testAppCheckLocally && typeof window !== 'undefined') {
    const debugToken = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN
    if (debugToken) {
      window.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken
    } else {
      // Setting to true will auto-generate and log a debug token to console
      window.FIREBASE_APPCHECK_DEBUG_TOKEN = true
    }
  }

  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider('6Lev8E0uAAAAABC1Zj3AqYvn4sOI9aEPpfU0BSio'),
      isTokenAutoRefreshEnabled: true
    })
  } catch (error) {
    console.error('App Check initialization failed:', error)
  }
}

// Don't connect to emulators when testing App Check (needs real Firebase services)
if (isEmulatorMode && !testAppCheckLocally) {
  // Use localhost for browser connections (0.0.0.0 is for server binding, not client access)
  const firebaseEmulators = {
    auth: {
      host: 'localhost',
      port: 9099
    },
    database: {
      host: 'localhost',
      port: 9001
    },
    functions: {
      host: 'localhost',
      port: 5001
    }
  }

  const auth = getAuth()
  const db = getDatabase()
  const functions = getFunctions(getApp(), 'europe-west1')

  connectAuthEmulator(auth, `http://${firebaseEmulators.auth.host}:${firebaseEmulators.auth.port}`)
  connectDatabaseEmulator(db, firebaseEmulators.database.host, firebaseEmulators.database.port)
  connectFunctionsEmulator(functions, firebaseEmulators.functions.host, firebaseEmulators.functions.port)
}

import { FirebaseOptions, initializeApp, getApps, getApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where, deleteDoc, Timestamp, orderBy, limit } from 'firebase/firestore'
import { getMessaging } from 'firebase/messaging'

// TODO: Replace the following with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
} satisfies FirebaseOptions

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
const db = getFirestore(app)
const messaging = getMessaging(app)

export { db, messaging, collection, doc, setDoc, getDoc, getDocs, query, where, deleteDoc, Timestamp, orderBy, limit }
export default app

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Values come from web/.env.local (git-ignored). Vite only exposes names starting with VITE_.
// These are project identifiers, not secrets.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Connect this app to the Firebase project
const app = initializeApp(firebaseConfig);

// Auth object used by Login (register/sign in) and App (watch state, sign out)
export const auth = getAuth(app);
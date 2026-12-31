import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { firebaseWebConfig } from "./firebaseWebConfig";

const firebaseConfig = firebaseWebConfig;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

/** Production and preview builds require sign-in; local dev skips unless `VITE_REQUIRE_AUTH=true`. */
export function isAuthRequired(): boolean {
  if (!isFirebaseConfigured()) {
    return false;
  }
  if (import.meta.env.DEV) {
    return import.meta.env.VITE_REQUIRE_AUTH === "true";
  }
  return true;
}

function firebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase is not configured (missing VITE_FIREBASE_* env).");
  }
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
}

export function firebaseAuth(): Auth {
  return getAuth(firebaseApp());
}
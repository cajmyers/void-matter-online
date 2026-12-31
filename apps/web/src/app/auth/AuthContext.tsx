import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { firebaseAuth, isAuthRequired, isFirebaseConfigured } from "../firebaseClient";
import { logAuthSession } from "./logAuthSession";

type AuthStatus = "idle" | "loading" | "signed_in" | "signed_out" | "error";

type AuthContextValue = {
  readonly status: AuthStatus;
  readonly user: User | null;
  readonly error: string | null;
  readonly signInWithGoogle: () => Promise<void>;
  readonly signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const enabled = isAuthRequired() && isFirebaseConfigured();
  const [status, setStatus] = useState<AuthStatus>(enabled ? "loading" : "idle");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastUserRef = useRef<User | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const auth = firebaseAuth();
    return onAuthStateChanged(auth, (nextUser) => {
      if (nextUser) {
        if (lastUserRef.current?.uid !== nextUser.uid) {
          logAuthSession(nextUser, "signed_in");
        }
        lastUserRef.current = nextUser;
        setUser(nextUser);
        setStatus("signed_in");
        setError(null);
        return;
      }
      if (lastUserRef.current) {
        logAuthSession(lastUserRef.current, "signed_out");
        lastUserRef.current = null;
      }
      setUser(null);
      setStatus("signed_out");
    });
  }, [enabled]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(firebaseAuth(), provider);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setError(message);
      setStatus("error");
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(firebaseAuth());
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: enabled ? status : "idle",
      user: enabled ? user : null,
      error,
      signInWithGoogle,
      signOut,
    }),
    [enabled, error, signInWithGoogle, signOut, status, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
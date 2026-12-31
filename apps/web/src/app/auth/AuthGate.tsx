import type { ReactNode } from "react";
import { isAuthRequired } from "../firebaseClient";
import { useAuth } from "./AuthContext";
import { SessionBar } from "./SessionBar";
import { SignInPage } from "./SignInPage";
import styles from "./AuthGate.module.css";

function AuthLoading() {
  return (
    <div className={styles.loading} aria-live="polite" aria-busy="true">
      Checking sign-in…
    </div>
  );
}

export function AuthGate({ children }: { readonly children: ReactNode }) {
  const auth = useAuth();

  if (!isAuthRequired()) {
    return children;
  }

  if (auth.status === "loading" || auth.status === "idle") {
    return <AuthLoading />;
  }

  if (auth.status !== "signed_in" || !auth.user) {
    return <SignInPage />;
  }

  return (
    <>
      <SessionBar user={auth.user} />
      {children}
    </>
  );
}
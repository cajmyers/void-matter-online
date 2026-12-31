import type { User } from "firebase/auth";

/** Record who signed in (browser console + structured detail for log drains). */
export function logAuthSession(user: User, event: "signed_in" | "signed_out"): void {
  if (event === "signed_out") {
    console.info("[Void Matter auth] signed out", { uid: user.uid, email: user.email ?? null });
    return;
  }
  console.info("[Void Matter auth] signed in", {
    uid: user.uid,
    email: user.email ?? null,
    displayName: user.displayName ?? null,
    provider: user.providerData[0]?.providerId ?? null,
  });
}
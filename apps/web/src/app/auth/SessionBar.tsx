import type { User } from "firebase/auth";
import { Typography } from "../../components/Typography/Typography";
import { useAuth } from "./AuthContext";
import styles from "./SessionBar.module.css";

export function SessionBar({ user }: { readonly user: User }) {
  const { signOut } = useAuth();
  const label = user.email ?? user.displayName ?? user.uid;

  return (
    <div className={styles.bar} data-session-bar="true">
      <Typography variant="caption" className={styles.label}>
        {label}
      </Typography>
      <button type="button" className={styles.signOut} onClick={() => void signOut()}>
        Sign out
      </button>
    </div>
  );
}
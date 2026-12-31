import { VoidMatterLogo } from "../../components/game/VoidMatterLogo";
import { Typography } from "../../components/Typography/Typography";
import { useAuth } from "./AuthContext";
import styles from "./SignInPage.module.css";

export function SignInPage() {
  const { signInWithGoogle, error } = useAuth();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <VoidMatterLogo compact />
        </div>
        <Typography variant="h5" className={styles.title}>
          Void Matter Online
        </Typography>
        <Typography variant="body2" className={styles.lead}>
          Sign in with Google to open the play table.
        </Typography>
        <button type="button" className={styles.googleButton} onClick={() => void signInWithGoogle()}>
          Sign in with Google
        </button>
        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts";
import "./theme/theme.css";
import { App } from "./app/App";
import { AuthGate } from "./app/auth/AuthGate";
import { AuthProvider } from "./app/auth/AuthContext";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <AuthGate>
        <App />
      </AuthGate>
    </AuthProvider>
  </StrictMode>,
);

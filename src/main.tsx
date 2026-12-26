import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./features/auth/AuthContext";
import "./styles/global.css";
import "./styles/nav.css";
import "./styles/components.css";
import "./styles/recipes.css";
import "./styles/weekmenu.css";
import "./styles/editor.css";
import "./styles/auth.css";
import "./styles/pdf-import.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);

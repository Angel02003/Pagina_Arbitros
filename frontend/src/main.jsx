import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./index.css";

const contenedorPrincipal = document.getElementById("root");

createRoot(contenedorPrincipal).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

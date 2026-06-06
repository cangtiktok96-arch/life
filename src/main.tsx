import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BaziInputScreen } from "./components/BaziInputScreen";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BaziInputScreen />
  </StrictMode>,
);

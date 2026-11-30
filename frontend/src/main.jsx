import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import TentangKami from "./pages/public/TentangKami.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TentangKami></TentangKami>
  </StrictMode>,
);

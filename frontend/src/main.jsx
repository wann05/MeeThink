import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import TentangKami from "./pages/public/TentangKami.jsx"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <TentangKami></TentangKami>
import Header from "./components/cummon/Header.jsx";
import Footer from "./components/cummon/Footer.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Header></Header>
    <App />
    <Footer></Footer>
  </StrictMode>,
);

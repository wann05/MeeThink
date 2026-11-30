import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import TentangKami from "./pages/public/TentangKami.jsx";
import Header from "./components/cummon/Header.jsx";
import Footer from "./components/cummon/Footer.jsx";
import Kontak from "./pages/public/Kontak.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Header></Header>
    <TentangKami></TentangKami>
    <Kontak></Kontak>
    <Footer></Footer>
  </StrictMode>,
);

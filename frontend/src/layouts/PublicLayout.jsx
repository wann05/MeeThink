import { Outlet } from "react-router-dom";
import Header from "../components/cummon/Header.jsx";
import Footer from "../components/cummon/Footer.jsx";

function PublicLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;

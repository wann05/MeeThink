import { useLocation } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar.jsx";
import Header from "../components/admin/Header.jsx";
import Content from "../components/admin/Content.jsx";
import { adminMenuItems } from "../components/admin/menuItems.js";

function AdminLayout() {
  const { pathname } = useLocation();
  const currentMenu = adminMenuItems.find((item) =>
    pathname.startsWith(item.to),
  );

  return (
    <div className="flex h-screen w-full items-start gap-4 bg-[#F4F5F7] p-4 font-sans text-left text-[#1F1F2E]">
      <Sidebar />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-5">
        <Header title={currentMenu?.label ?? "Dashboard"} />
        <Content />
      </div>
    </div>
  );
}

export default AdminLayout;

import { useLocation } from "react-router-dom";
import Sidebar from "../components/user/Sidebar.jsx";
import Header from "../components/user/Header.jsx";
import Content from "../components/user/Content.jsx";
import { userMenuItems } from "../components/user/menuItems.js";

function UserLayout() {
  const { pathname } = useLocation();
  const currentMenu = userMenuItems.find((item) =>
    pathname.startsWith(item.to),
  );

  return (
    <div className="flex h-screen w-full items-start gap-3 bg-[#F4F5F7] p-3 font-sans text-left text-[#1F1F2E] min-[1440px]:gap-4 min-[1440px]:p-4">
      <Sidebar />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-5">
        <Header title={currentMenu?.label ?? "Dashboard"} />
        <Content />
      </div>
    </div>
  );
}

export default UserLayout;

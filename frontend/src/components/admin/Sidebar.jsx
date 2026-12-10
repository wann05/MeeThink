import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import logo from "../../assets/img/logo-meethink.png";
import { adminMenuItems } from "./menuItems.js";
import { useAuth } from "../../context/authContext.js";

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sticky top-4 flex h-[calc(100vh-2rem)] w-65 shrink-0 flex-col rounded-2xl bg-white px-4 py-6">
      <NavLink
        to="/admin/dashboard"
        className="flex items-center justify-center px-2"
      >
        <img
          src={logo}
          alt="meeThink"
          className="h-auto w-31 object-contain"
        />
      </NavLink>

      <nav aria-label="Navigasi admin" className="mt-10 flex flex-col">
        {adminMenuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-[#8F8FA3] hover:bg-thin-purple hover:text-primary"
              }`
            }
          >
            <Icon icon={item.icon} className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold text-[#8F8FA3] transition-colors hover:bg-thin-purple hover:text-primary"
        >
          <Icon icon="reicon:logout-2-filled" className="h-5 w-5 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

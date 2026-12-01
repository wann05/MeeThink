import { NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import logo from "../../assets/img/logo-meethink.png";
import { userMenuItems } from "./menuItems.js";

function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="sticky top-5 flex h-[calc(100vh-2.5rem)] w-[250px] shrink-0 flex-col rounded-2xl bg-white px-5 py-6">
      <NavLink to="/user/dashboard" className="flex items-center px-2">
        <img
          src={logo}
          alt="meeThink"
          className="h-auto w-[124px] object-contain"
        />
      </NavLink>

      <nav aria-label="Navigasi user" className="mt-10 flex flex-col gap-1.5">
        {userMenuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition-colors ${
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
          onClick={() => {
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("role");
            navigate("/");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium text-[#8F8FA3] transition-colors hover:bg-thin-purple hover:text-primary"
        >
          <Icon icon="bx:log-out" className="h-5 w-5 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

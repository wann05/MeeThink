import { Outlet } from "react-router-dom";

function Content() {
  return (
    <main className="flex-1 rounded-2xl bg-white p-7">
      <Outlet />
    </main>
  );
}

export default Content;

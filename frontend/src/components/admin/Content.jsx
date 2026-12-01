import { Outlet } from "react-router-dom";

function Content() {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-white p-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Outlet />
    </main>
  );
}

export default Content;

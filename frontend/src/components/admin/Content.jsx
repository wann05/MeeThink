import { Outlet } from "react-router-dom";

function Content() {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl bg-white p-5 [scrollbar-width:none] min-[1440px]:p-7 [&::-webkit-scrollbar]:hidden">
      <Outlet />
    </main>
  );
}

export default Content;

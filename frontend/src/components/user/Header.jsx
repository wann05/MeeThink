function Header({ title = "Dashboard" }) {
  return (
    <header className="sticky top-5 z-10 flex h-[76px] w-full shrink-0 items-center rounded-2xl bg-white px-8">
      <h1 className="m-0 text-[22px] font-semibold leading-none text-[#1F1F2E]">
        {title}
      </h1>
    </header>
  );
}

export default Header;

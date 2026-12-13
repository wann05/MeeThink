function Header({ title = "Dashboard" }) {
  return (
    <header className="sticky top-5 z-10 flex h-16 w-full shrink-0 items-center rounded-2xl bg-white px-5 min-[1440px]:h-19 min-[1440px]:px-8">
      <h1 className="m-0 text-xl font-semibold leading-none text-[#1F1F2E] min-[1440px]:text-2xl">
        {title}
      </h1>
    </header>
  );
}

export default Header;

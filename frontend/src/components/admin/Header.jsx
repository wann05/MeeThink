import { Icon } from "@iconify/react";

function Header({ title = "Dashboard", mobileNavOpen = false, onMenuClick }) {
  // Bukan sticky: layout terkunci h-dvh dan hanya isi konten yang scroll,
  // sticky top-5 di sini justru mendorong header turun menelan gap konten.
  return (
    <header className="flex h-16 w-full shrink-0 items-center rounded-2xl bg-white px-5 min-[1440px]:h-19 min-[1440px]:px-8">
      {/* Hamburger di sebelah kiri header: membuka drawer navigasi (sidebar)
          yang bergeser dari kiri. Hanya tampil di bawah lg, saat sidebar
          desktop disembunyikan. */}
      <button
        type="button"
        aria-expanded={mobileNavOpen}
        aria-controls="admin-mobile-nav"
        aria-label="Buka menu navigasi"
        onClick={onMenuClick}
        className="mr-3 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/25 bg-white text-black lg:hidden"
      >
        <Icon icon="lucide:menu" className="h-5 w-5" />
      </button>
      <h1 className="m-0 text-xl font-semibold leading-none text-[#1F1F2E] min-[1440px]:text-2xl">
        {title}
      </h1>
    </header>
  );
}

export default Header;

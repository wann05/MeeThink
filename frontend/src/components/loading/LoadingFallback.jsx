import { Icon } from "@iconify/react";

const SPINNER_SMALL = "h-4 w-4 animate-spin text-[#5A45E0]";

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-2">
        <Icon
          icon="bx:loader-circle"
          className={SPINNER_SMALL}
        />
        <span className="text-sm font-medium text-[#111111]">Memuat halaman...</span>
      </div>
    </div>
  );
}

export default LoadingFallback;
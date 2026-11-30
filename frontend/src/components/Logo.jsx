// Logo MeeThink. Tidak ada aset logo gambar resmi di project,
// jadi dipakai wordmark teks "MeeThink" + aksen ungu (tidak mengarang gambar logo,
// tidak mengganti logo MeeThink dengan logo lain).
// Seluruh styling memakai Tailwind CSS. `tone` = 'dark' | 'light'.

export default function Logo({ tone = 'dark', className = '' }) {
  const light = tone === 'light';

  // Kotak mark kecil + inset ring. Tailwind arbitrary value (box-shadow inset).
  // Nama class lengkap ditulis literal agar ter-scan Tailwind.
  const mark = light
    ? 'bg-white shadow-[inset_0_0_0_6px_#2A1F75]'
    : 'bg-[#5A45E0] shadow-[inset_0_0_0_6px_#ffffff]';

  const word = light ? 'text-white' : 'text-[#111111]';

  return (
    <span
      className={`inline-flex items-center gap-[9px] whitespace-nowrap text-[20px] font-bold leading-none tracking-tight ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[22px] w-[22px] shrink-0 rounded-[7px] ${mark}`}
      />
      <span className={word}>MeeThink</span>
    </span>
  );
}

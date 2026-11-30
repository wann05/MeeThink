// Komponen Button reusable (stub project ini dilengkapi tanpa menghapus apa pun).
export default function Button({ children, type = 'button', ...props }) {
  return (
    <button type={type} {...props}>
      {children}
    </button>
  );
}

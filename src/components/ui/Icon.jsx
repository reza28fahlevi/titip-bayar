/**
 * Ikon Material Symbols Outlined (dimuat dari Google Fonts di index.html).
 * Ikon bersifat dekoratif (aria-hidden); beri aria-label pada tombol pembungkusnya.
 */
export default function Icon({ name, fill = false, className = 'text-[20px]', style }) {
  return (
    <span
      className={`material-symbols-outlined ${className}`}
      style={fill ? { fontVariationSettings: "'FILL' 1", ...style } : style}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}

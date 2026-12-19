/** Kartu konten standar (surface-container-lowest + border + shadow-sm). */
export default function SectionCard({ as: Comp = 'section', className = '', children, ...props }) {
  return (
    <Comp className={`card ${className}`} {...props}>
      {children}
    </Comp>
  );
}

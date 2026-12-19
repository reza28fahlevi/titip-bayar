/** Toggle switch yang aksesibel (role="switch"). */
export default function Switch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 transition-colors duration-state-change
        ${checked ? 'border-primary bg-primary' : 'border-outline bg-surface-container-highest'}`}
    >
      <span
        className={`inline-block rounded-full transition-all duration-state-change
          ${checked ? 'h-5 w-5 translate-x-[22px] bg-on-primary' : 'h-3.5 w-3.5 translate-x-[5px] bg-outline'}`}
      />
    </button>
  );
}

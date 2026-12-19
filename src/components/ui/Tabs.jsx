import { useRef } from 'react';
import Icon from './Icon';

/**
 * Tab berbentuk pil (pola ARIA tabs). Navigasi keyboard: panah kiri/kanan, Home, End.
 * @param {{id:string,label:string,icon?:string}[]} tabs
 */
export default function Tabs({ tabs, value, onChange, label, idPrefix = 'tab', className = '', scrollable = false }) {
  const refs = useRef({});

  const onKeyDown = (e) => {
    const idx = tabs.findIndex((t) => t.id === value);
    let next = null;
    if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
    if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
    if (e.key === 'Home') next = tabs[0];
    if (e.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      onChange(next.id);
      refs.current[next.id]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`flex items-center gap-2 ${scrollable ? 'no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0' : 'flex-wrap'} ${className}`}
    >
      {tabs.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            id={`${idPrefix}-${t.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-label text-label-lg transition-all duration-state-change
              ${selected ? 'animate-bounce-soft bg-brand text-white shadow-brand' : 'border border-outline-variant bg-surface-container-lowest/80 text-on-surface-variant hover:border-primary/40 hover:text-on-surface active:scale-95'}`}
          >
            {t.icon && <Icon name={t.icon} className="text-[18px]" />}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

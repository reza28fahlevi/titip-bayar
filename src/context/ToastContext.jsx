/**
 * Sistem notifikasi toast (sukses, error, info, peringatan).
 * - Maksimal 3 toast tampil sekaligus
 * - Hilang otomatis setelah 4 detik, bisa ditutup manual
 * - Diumumkan ke screen reader lewat aria-live
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Icon from '../components/ui/Icon';

const ToastContext = createContext(null);

const TONES = {
  success: { icon: 'check_circle', cls: 'text-success' },
  error: { icon: 'error', cls: 'text-error' },
  warning: { icon: 'warning', cls: 'text-warning' },
  info: { icon: 'info', cls: 'text-primary' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((list) => [...list, { id, type, title, message, duration }].slice(-3));
      if (duration) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss],
  );

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="no-print fixed z-[70] inset-x-3 top-3 flex flex-col gap-2 sm:inset-x-auto sm:right-5 sm:top-5 sm:w-[360px]"
      >
        {toasts.map((t) => {
          const tone = TONES[t.type] ?? TONES.info;
          return (
            <div
              key={t.id}
              role={t.type === 'error' ? 'alert' : 'status'}
              className="glass relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-lg border border-outline-variant/70 p-3.5 shadow-float"
            >
              <span className="inline-flex animate-pop-in">
                <Icon name={tone.icon} fill className={`text-[22px] ${tone.cls}`} />
              </span>
              {t.duration > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-current opacity-60 ${tone.cls}`}
                  style={{ animation: `progress-shrink ${t.duration}ms linear forwards` }}
                />
              )}
              <div className="min-w-0 flex-1">
                {t.title && <p className="font-label text-label-lg text-on-surface">{t.title}</p>}
                {t.message && <p className="text-body-md text-on-surface-variant break-words">{t.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Tutup notifikasi"
                className="-m-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  return ctx;
}

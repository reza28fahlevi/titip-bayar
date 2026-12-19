/**
 * Custom hooks kecil yang dipakai di banyak halaman.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { processPayment } from '../services/fakeApi';

/** Mengatur judul tab browser per halaman. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — TitipBayar` : 'TitipBayar';
  }, [title]);
}

/**
 * Hitung mundur menuju `expiresAt`.
 * @returns {number} sisa detik (0 jika sudah lewat)
 */
export function useCountdown(expiresAt) {
  const calc = useCallback(
    () => (expiresAt ? Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)) : 0),
    [expiresAt],
  );
  const [remaining, setRemaining] = useState(calc);

  useEffect(() => {
    setRemaining(calc());
    const timer = setInterval(() => {
      const next = calc();
      setRemaining(next);
      if (next <= 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [calc]);

  return remaining;
}

/** true jika lebar layar ≥ 1024px (breakpoint lg). */
export function useIsDesktop() {
  const query = '(min-width: 1024px)';
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatch(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return match;
}

/**
 * Menyelesaikan pembayaran sebuah transaksi: tampilkan loading,
 * panggil simulasi API, lalu tandai transaksi berhasil.
 */
export function useCompletePayment() {
  const { dispatch } = useApp();
  const { showToast } = useToast();
  const [processing, setProcessing] = useState(false);
  const busy = useRef(false);

  const complete = useCallback(
    async (trx) => {
      if (busy.current) return false; // cegah klik ganda
      busy.current = true;
      setProcessing(true);
      try {
        const res = await processPayment(trx);
        dispatch({ type: 'COMPLETE_TRANSACTION', id: trx.id, paidAt: res.paidAt });
        showToast({ type: 'success', title: 'Pembayaran berhasil', message: trx.id });
        return true;
      } catch (err) {
        showToast({ type: 'error', title: 'Pembayaran gagal', message: err.message });
        return false;
      } finally {
        busy.current = false;
        setProcessing(false);
      }
    },
    [dispatch, showToast],
  );

  return { processing, complete };
}

/** Menyalin teks ke clipboard dengan notifikasi. */
export function useCopy() {
  const { showToast } = useToast();
  return useCallback(
    async (text, label = 'Teks') => {
      try {
        await navigator.clipboard.writeText(String(text));
        showToast({ type: 'success', title: `${label} disalin`, duration: 2500 });
      } catch {
        showToast({ type: 'error', title: 'Gagal menyalin', message: 'Salin secara manual.' });
      }
    },
    [showToast],
  );
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Animasi angka "menghitung" dari nilai sebelumnya ke `value` (easeOutCubic).
 * Dipakai untuk saldo & statistik agar perubahan terasa hidup.
 */
export function useCountUp(value, duration = 900) {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const fromRef = useRef(display);

  useEffect(() => {
    if (prefersReducedMotion()) {
      fromRef.current = value;
      setDisplay(value);
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      const current = Math.round(from + (value - from) * eased);
      fromRef.current = current;
      setDisplay(current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return display;
}

/**
 * Tambahkan kelas `is-visible` saat elemen masuk viewport (sekali saja).
 * Pasangkan dengan kelas CSS `.reveal`.
 */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-visible');
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

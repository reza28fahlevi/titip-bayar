/**
 * Beranda / Dashboard: kartu saldo, promo carousel, akses cepat layanan,
 * ringkasan bulan ini, dan transaksi terakhir.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/Badge';
import TopUpModal from '../components/features/TopUpModal';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks';
import { promos } from '../data/content';
import { formatDateTime, formatRupiah } from '../utils/format';
import { getCategory, trxShortLabel } from '../utils/categories';

const SERVICES = [
  { to: '/tagihan/pln', label: 'PLN', icon: 'bolt' },
  { to: '/tagihan/pdam', label: 'PDAM', icon: 'water_drop' },
  { to: '/tagihan/internet', label: 'Internet', icon: 'language' },
  { to: '/tagihan/seminar', label: 'Seminar', icon: 'mic' },
  { to: '/kuliah', label: 'SPP', icon: 'school' },
  { to: '/pulsa', label: 'Pulsa', icon: 'smartphone' },
  { to: '/pulsa?tab=paket', label: 'Paket', icon: 'cell_tower' },
  { to: '/riwayat', label: 'Riwayat', icon: 'history' },
];

function BalanceCard({ onTopUp }) {
  const { state, dispatch } = useApp();
  const hidden = state.settings.hideBalance;
  return (
    <article className="flex h-full flex-col justify-between gap-5 rounded-lg bg-gradient-to-br from-[#005050] to-[#006A6A] p-5 text-white shadow-md sm:p-6">
      <header className="flex items-center justify-between">
        <span className="font-label text-label-lg opacity-90">Saldo TitipBayar</span>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_SETTING', key: 'hideBalance', value: !hidden })}
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
          aria-pressed={hidden}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 focus-visible:outline-white"
        >
          <Icon name={hidden ? 'visibility_off' : 'visibility'} />
        </button>
      </header>
      <p className="font-display text-display-lg-mobile tabular-nums sm:text-display-lg" aria-live="polite">
        {hidden ? 'Rp••••••' : formatRupiah(state.balance)}
      </p>
      <footer className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onTopUp}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-label text-label-lg text-[#005050] shadow-sm hover:bg-[#C9E9E8]"
        >
          <Icon name="add" className="text-[18px]" /> Top Up
        </button>
        <Link
          to="/riwayat"
          className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 font-label text-label-lg text-white hover:bg-white/25"
        >
          <Icon name="history" className="text-[18px]" /> Riwayat
        </Link>
      </footer>
    </article>
  );
}

/** Carousel promo: auto-geser 5 detik, berhenti saat hover/fokus, bisa dikontrol keyboard. */
function PromoCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const promo = promos[index];
  const go = (i) => setIndex((i + promos.length) % promos.length);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduce) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % promos.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <article
      aria-roledescription="carousel"
      aria-label="Promo terbaru"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
      className="card flex h-full flex-col justify-between gap-4 p-5 sm:p-6"
    >
      <Link
        key={promo.id}
        to={promo.to}
        className="flex animate-fade-in items-start gap-3.5 rounded-md"
        aria-roledescription="slide"
        aria-label={`${index + 1} dari ${promos.length}: ${promo.title}`}
      >
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-secondary-container text-on-secondary-container">
          <Icon name={promo.icon} className="text-[22px]" />
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-label text-label-md text-primary">Promo</span>
          <span className="font-headline text-title-lg text-on-surface text-balance">{promo.title}</span>
          <span className="text-body-md text-on-surface-variant text-pretty">{promo.desc}</span>
        </span>
      </Link>
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Promo sebelumnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
        >
          <Icon name="chevron_left" className="text-[18px]" />
        </button>
        <div className="flex items-center gap-2" role="group" aria-label="Pilih slide promo">
          {promos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index}
              className={`rounded-full transition-all duration-state-change ${
                i === index ? 'h-2.5 w-5 bg-primary' : 'h-2 w-2 bg-outline-variant hover:bg-outline'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Promo berikutnya"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
        >
          <Icon name="chevron_right" className="text-[18px]" />
        </button>
      </div>
    </article>
  );
}

export default function Dashboard() {
  useDocumentTitle('Beranda');
  const { state } = useApp();
  const [topUpOpen, setTopUpOpen] = useState(false);

  const month = useMemo(() => {
    const now = new Date();
    const list = state.transactions.filter((t) => {
      const d = new Date(t.paidAt ?? t.createdAt);
      return t.status === 'success' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    return { total: list.reduce((s, t) => s + t.total, 0), count: list.length };
  }, [state.transactions]);

  const recent = state.transactions.slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Saldo dan promo" className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <BalanceCard onTopUp={() => setTopUpOpen(true)} />
        </div>
        <div className="lg:col-span-6">
          <PromoCarousel />
        </div>
      </section>

      <section aria-labelledby="layanan-title" className="flex flex-col gap-3">
        <h2 id="layanan-title" className="font-headline text-title-lg text-on-surface">
          Layanan
        </h2>
        <ul className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {SERVICES.map((s) => (
            <li key={s.label}>
              <Link
                to={s.to}
                className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-1 py-3 text-center shadow-sm
                  transition-colors duration-state-change hover:border-primary hover:bg-surface-container-low sm:p-3.5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                  <Icon name={s.icon} />
                </span>
                <span className="font-label text-label-md text-on-surface sm:text-label-lg">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Ringkasan bulan ini dan transaksi terakhir" className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:col-span-5">
          <article className="card flex h-full flex-col justify-between gap-3 p-4 sm:p-5">
            <header className="flex items-start justify-between gap-2">
              <h3 className="font-label text-label-md text-on-surface-variant">Pengeluaran bulan ini</h3>
              <Icon name="payments" className="text-[20px] text-primary" />
            </header>
            <p className="font-headline text-title-lg tabular-nums text-on-surface sm:text-headline-md">{formatRupiah(month.total)}</p>
          </article>
          <article className="card flex h-full flex-col justify-between gap-3 p-4 sm:p-5">
            <header className="flex items-start justify-between gap-2">
              <h3 className="font-label text-label-md text-on-surface-variant">Transaksi bulan ini</h3>
              <Icon name="receipt_long" className="text-[20px] text-primary" />
            </header>
            <p className="font-headline text-title-lg tabular-nums text-on-surface sm:text-headline-md">{month.count} kali</p>
          </article>
        </div>

        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant px-5 py-4">
            <h2 className="font-headline text-title-lg text-on-surface">Transaksi Terakhir</h2>
            {recent.length > 0 && (
              <Link to="/riwayat" className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline">
                Lihat semua <Icon name="chevron_right" className="text-[18px]" />
              </Link>
            )}
          </div>
          {recent.length === 0 ? (
            <EmptyState
              icon="receipt_long"
              title="Belum ada transaksi"
              message="Yuk bayar tagihan pertamamu!"
              action={
                <Button as={Link} to="/tagihan/pln" icon="bolt">
                  Bayar Tagihan
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-outline-variant">
              {recent.map((t) => {
                const [label, id] = trxShortLabel(t);
                return (
                  <li key={t.id}>
                    <Link
                      to={`/riwayat/${t.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-state-change hover:bg-surface-container-low sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                          <Icon name={getCategory(t.category).icon} />
                        </span>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-label text-label-lg text-on-surface">
                            {label} <span className="font-mono text-mono-md">{id}</span>
                          </span>
                          <span className="text-label-md tabular-nums text-on-surface-variant">
                            {formatDateTime(t.paidAt ?? t.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                        <span className="font-label text-label-lg tabular-nums text-on-surface">{formatRupiah(-t.total)}</span>
                        <StatusBadge status={t.status} labelOverride={t.status === 'success' ? 'Lunas' : undefined} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <TopUpModal open={topUpOpen} onClose={() => setTopUpOpen(false)} />
    </div>
  );
}

/**
 * Beranda / Dashboard: kartu saldo, promo carousel, akses cepat layanan,
 * ringkasan bulan ini, dan transaksi terakhir.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import CategoryIcon from '../components/ui/CategoryIcon';
import { StatusBadge } from '../components/ui/Badge';
import TopUpModal from '../components/features/TopUpModal';
import { useApp } from '../context/AppContext';
import { useCountUp, useDocumentTitle, useReveal } from '../hooks';
import { promos } from '../data/content';
import { formatDateTime, formatRupiah } from '../utils/format';
import { trxShortLabel } from '../utils/categories';

const SERVICES = [
  { to: '/tagihan/pln', label: 'PLN', category: 'pln' },
  { to: '/tagihan/pdam', label: 'PDAM', category: 'pdam' },
  { to: '/tagihan/internet', label: 'Internet', category: 'internet' },
  { to: '/tagihan/seminar', label: 'Seminar', category: 'seminar' },
  { to: '/kuliah', label: 'SPP', category: 'spp' },
  { to: '/pulsa', label: 'Pulsa', category: 'pulsa' },
  { to: '/pulsa?tab=paket', label: 'Paket', category: 'paket' },
  { to: '/riwayat', label: 'Riwayat', icon: 'history', tone: 'slate' },
];

/** Nominal rupiah yang "menghitung" ke nilai baru; pembaca layar hanya membaca nilai akhir. */
function AnimatedRupiah({ value }) {
  const shown = useCountUp(value);
  return (
    <>
      <span aria-hidden="true">{formatRupiah(shown)}</span>
      <span className="sr-only">{formatRupiah(value)}</span>
    </>
  );
}

function BalanceCard({ onTopUp }) {
  const { state, dispatch } = useApp();
  const hidden = state.settings.hideBalance;
  return (
    <article className="relative isolate flex h-full flex-col justify-between gap-6 overflow-hidden rounded-xl bg-brand-animated p-5 text-white shadow-brand-lg transition-transform duration-500 ease-surface-enter hover:scale-[1.01] sm:p-6">
      {/* Ornamen dekoratif */}
      <span aria-hidden="true" className="absolute -right-10 -top-16 -z-10 h-52 w-52 animate-blob rounded-full bg-white/15 blur-2xl" />
      <span aria-hidden="true" className="absolute -bottom-20 left-1/3 -z-10 h-48 w-48 animate-blob rounded-full bg-cyan-300/30 blur-3xl [animation-delay:-6s]" />
      <svg aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full opacity-[0.12]" preserveAspectRatio="none" viewBox="0 0 400 200">
        <path d="M0 150 C 100 100, 180 210, 400 120" stroke="white" strokeWidth="1.5" fill="none" />
        <path d="M0 175 C 120 130, 220 230, 400 150" stroke="white" strokeWidth="1.5" fill="none" />
      </svg>

      <header className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 font-label text-label-md backdrop-blur">
          <Icon name="account_balance_wallet" fill className="text-[16px]" /> Saldo TitipBayar
        </span>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_SETTING', key: 'hideBalance', value: !hidden })}
          aria-label={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
          aria-pressed={hidden}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-white"
        >
          <Icon name={hidden ? 'visibility_off' : 'visibility'} className="text-[20px]" />
        </button>
      </header>
      <div>
        <p className="font-label text-label-md text-white/75">Saldo aktif</p>
        <p className="mt-1 font-display text-display-lg-mobile tracking-tight tabular-nums sm:text-display-lg" aria-live="polite">
          {hidden ? <span key="hidden" className="inline-block animate-fade-in">Rp••••••</span> : <AnimatedRupiah value={state.balance} />}
        </p>
      </div>
      <footer className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onTopUp}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-label text-label-lg font-semibold text-teal-800 shadow-lg shadow-teal-950/20 transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
        >
          <Icon name="add_circle" fill className="text-[18px]" /> Top Up
        </button>
        <Link
          to="/riwayat"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 font-label text-label-lg font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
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
  const [dir, setDir] = useState(1);
  const go = (i, d = i > index ? 1 : -1) => {
    setDir(d);
    setIndex((i + promos.length) % promos.length);
  };

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (paused || reduce) return undefined;
    const t = setInterval(() => {
      setDir(1);
      setIndex((i) => (i + 1) % promos.length);
    }, 5000);
    return () => clearInterval(t);
  }, [paused]);

  const navBtn =
    'inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 focus-visible:outline-white';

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
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
      className={`relative isolate flex h-full min-h-[200px] flex-col justify-between gap-4 overflow-hidden rounded-xl bg-gradient-to-br p-5 text-white shadow-lift sm:p-6 ${promo.gradient}`}
    >
      <Icon
        key={`deco-${promo.id}`}
        name={promo.icon}
        fill
        className="pointer-events-none absolute -right-3 top-1/2 -z-10 -translate-y-1/2 rotate-[-12deg] animate-pop-in text-[140px] text-white/20"
      />
      <span aria-hidden="true" className="absolute -left-10 -top-10 -z-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
      <Link
        key={promo.id}
        to={promo.to}
        className={`flex flex-col items-start gap-2 rounded-md focus-visible:outline-white ${dir > 0 ? 'animate-slide-in-right' : 'animate-slide-in-left'}`}
        aria-roledescription="slide"
        aria-label={`${index + 1} dari ${promos.length}: ${promo.title}`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 font-label text-label-sm font-bold uppercase tracking-wider backdrop-blur">
          <Icon name="local_fire_department" fill className="text-[14px]" /> Promo
        </span>
        <span className="max-w-[22ch] font-headline text-title-lg font-extrabold leading-snug text-balance sm:text-headline-md">
          {promo.title}
        </span>
        <span className="max-w-[46ch] text-body-md text-white/85 text-pretty">{promo.desc}</span>
      </Link>
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2" role="group" aria-label="Pilih slide promo">
          {promos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index}
              className={`rounded-full transition-all duration-state-change ${
                i === index ? 'h-2 w-6 bg-white' : 'h-2 w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(index - 1, -1)} aria-label="Promo sebelumnya" className={navBtn}>
            <Icon name="chevron_left" className="text-[18px]" />
          </button>
          <button type="button" onClick={() => go(index + 1, 1)} aria-label="Promo berikutnya" className={navBtn}>
            <Icon name="chevron_right" className="text-[18px]" />
          </button>
        </div>
      </div>
    </article>
  );
}

function StatCard({ title, value, format, icon, tone }) {
  const shown = useCountUp(value);
  return (
    <article className="group card lift flex h-full flex-col justify-between gap-4 p-4 sm:p-5">
      <header className="flex items-start justify-between gap-2">
        <h3 className="font-label text-label-md text-on-surface-variant">{title}</h3>
        <CategoryIcon icon={icon} tone={tone} size="sm" className="transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110" />
      </header>
      <p className="font-headline text-title-lg font-extrabold tracking-tight tabular-nums text-on-surface sm:text-headline-md">
        <span aria-hidden="true">{format(shown)}</span>
        <span className="sr-only">{format(value)}</span>
      </p>
    </article>
  );
}

export default function Dashboard() {
  useDocumentTitle('Beranda');
  const { state } = useApp();
  const [topUpOpen, setTopUpOpen] = useState(false);
  const revealRef = useReveal();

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
      <section aria-label="Saldo dan promo" className="stagger grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <BalanceCard onTopUp={() => setTopUpOpen(true)} />
        </div>
        <div className="lg:col-span-6">
          <PromoCarousel />
        </div>
      </section>

      <section aria-labelledby="layanan-title" className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 id="layanan-title" className="font-headline text-title-lg font-extrabold tracking-tight text-on-surface">
            Layanan
          </h2>
          <span className="text-label-md text-on-surface-variant">Bayar apa aja, sekali klik</span>
        </div>
        <ul className="stagger grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {SERVICES.map((s) => (
            <li key={s.label}>
              <Link
                to={s.to}
                className="group flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-outline-variant/80 bg-surface-container-lowest px-1 py-3.5 text-center shadow-soft
                  transition-all duration-state-change hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift active:scale-95 sm:p-4"
              >
                <CategoryIcon
                  category={s.category}
                  icon={s.icon}
                  tone={s.tone}
                  size="lg"
                  className="transition-transform duration-state-change group-hover:-translate-y-1 group-hover:rotate-[-6deg] group-hover:scale-110"
                />
                <span className="font-label text-label-md font-semibold text-on-surface sm:text-label-lg">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        ref={revealRef}
        aria-label="Ringkasan bulan ini dan transaksi terakhir"
        className="reveal grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-6">
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:col-span-5">
          <StatCard title="Pengeluaran bulan ini" value={month.total} format={formatRupiah} icon="payments" tone="teal" />
          <StatCard title="Transaksi bulan ini" value={month.count} format={(n) => `${n} kali`} icon="receipt_long" tone="violet" />
        </div>

        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-outline-variant/80 px-5 py-4">
            <h2 className="font-headline text-title-lg font-extrabold tracking-tight text-on-surface">Transaksi Terakhir</h2>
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
            <ul className="stagger divide-y divide-outline-variant/70">
              {recent.map((t) => {
                const [label, id] = trxShortLabel(t);
                return (
                  <li key={t.id}>
                    <Link
                      to={`/riwayat/${t.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-state-change hover:bg-surface-container-low sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <CategoryIcon category={t.category} />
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

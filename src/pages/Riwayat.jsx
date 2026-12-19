/**
 * Riwayat Transaksi: statistik, grafik, pencarian, filter, tabel (desktop) /
 * kartu (mobile), paginasi, ekspor CSV, dan hapus semua riwayat.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import ConfirmModal from '../components/ui/ConfirmModal';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import SpendingCharts from '../components/features/SpendingCharts';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks';
import { CATEGORIES, getCategory, trxShortLabel } from '../utils/categories';
import { formatDateTime, formatMonthYear, formatRupiah, formatShortDateTime } from '../utils/format';
import { methodLabel, STATUS } from '../utils/payment';

const PAGE_SIZE = 10;
const EMPTY_FILTER = { category: 'all', status: 'all', method: 'all', from: '', to: '', sort: 'newest' };

const CATEGORY_OPTIONS = [['all', 'Semua'], ...Object.values(CATEGORIES).map((c) => [c.id, c.label])];
const STATUS_OPTIONS = [['all', 'Semua'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])];
const METHOD_OPTIONS = [
  ['all', 'Semua'],
  ['va', 'Virtual Account'],
  ['qris', 'QRIS'],
  ['teller', 'Teller / Kasir'],
  ['saldo', 'Saldo'],
];
const SORT_OPTIONS = [
  ['newest', 'Terbaru'],
  ['oldest', 'Terlama'],
  ['highest', 'Nominal tertinggi'],
  ['lowest', 'Nominal terendah'],
];

function Select({ label, value, onChange, options }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field py-2 pl-3 pr-8 text-body-md">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Kumpulan kontrol filter (dipakai inline di desktop & di bottom sheet mobile). */
function FilterFields({ filter, setFilter }) {
  const set = (key) => (v) => setFilter((f) => ({ ...f, [key]: v }));
  return (
    <>
      <Select label="Kategori" value={filter.category} onChange={set('category')} options={CATEGORY_OPTIONS} />
      <Select label="Status" value={filter.status} onChange={set('status')} options={STATUS_OPTIONS} />
      <Select label="Metode" value={filter.method} onChange={set('method')} options={METHOD_OPTIONS} />
      <label className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-variant">Dari tanggal</span>
        <input type="date" value={filter.from} max={filter.to || undefined} onChange={(e) => set('from')(e.target.value)} className="field px-3 py-2 text-body-md" />
      </label>
      <label className="flex flex-col gap-1">
        <span className="font-label text-label-sm text-on-surface-variant">Sampai tanggal</span>
        <input type="date" value={filter.to} min={filter.from || undefined} onChange={(e) => set('to')(e.target.value)} className="field px-3 py-2 text-body-md" />
      </label>
      <Select label="Urutkan" value={filter.sort} onChange={set('sort')} options={SORT_OPTIONS} />
    </>
  );
}

/** Ekspor transaksi ke file CSV. */
function exportCsv(rows) {
  const header = ['ID Transaksi', 'Tanggal', 'Kategori', 'Layanan', 'ID/Nomor', 'Nama', 'Metode', 'Subtotal', 'Admin', 'Total', 'Status'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((t) =>
    [t.id, formatDateTime(t.paidAt ?? t.createdAt), getCategory(t.category).label, t.title, t.customerId, t.customerName, methodLabel(t), t.subtotal, t.adminFee, t.total, STATUS[t.status]?.label]
      .map(esc)
      .join(','),
  );
  const blob = new Blob([`\uFEFF${[header.map(esc).join(','), ...lines].join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `riwayat-titipbayar-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Riwayat() {
  useDocumentTitle('Riwayat Transaksi');
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { transactions } = state;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const searchRef = useRef(null);

  const activeFilterCount = ['category', 'status', 'method', 'from', 'to'].filter(
    (k) => filter[k] && filter[k] !== 'all',
  ).length;

  // ----- Statistik -----
  const stats = useMemo(() => {
    const ok = transactions.filter((t) => t.status === 'success');
    const cat = {};
    ok.forEach((t) => {
      cat[t.category] = (cat[t.category] ?? 0) + t.total;
    });
    const top = Object.entries(cat).sort((a, b) => b[1] - a[1])[0];
    return {
      spent: ok.reduce((s, t) => s + t.total, 0),
      count: transactions.length,
      success: ok.length,
      top: top ? getCategory(top[0]).label : '—',
    };
  }, [transactions]);

  // ----- Pencarian + filter + urutan -----
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const from = filter.from ? new Date(`${filter.from}T00:00:00`) : null;
    const to = filter.to ? new Date(`${filter.to}T23:59:59`) : null;
    const list = transactions.filter((t) => {
      const d = new Date(t.paidAt ?? t.createdAt);
      if (filter.category !== 'all' && t.category !== filter.category) return false;
      if (filter.status !== 'all' && t.status !== filter.status) return false;
      if (filter.method !== 'all' && t.paymentMethod !== filter.method) return false;
      if (from && d < from) return false;
      if (to && d > to) return false;
      if (q) {
        const hay = `${t.id} ${t.title} ${t.customerId} ${t.customerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const time = (t) => new Date(t.paidAt ?? t.createdAt).getTime();
    const sorters = {
      newest: (a, b) => time(b) - time(a),
      oldest: (a, b) => time(a) - time(b),
      highest: (a, b) => b.total - a.total,
      lowest: (a, b) => a.total - b.total,
    };
    return [...list].sort(sorters[filter.sort]);
  }, [transactions, query, filter]);

  // Kembali ke halaman 1 setiap filter berubah
  useEffect(() => setPage(1), [query, filter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const pageRows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // Kelompok per bulan untuk tampilan kartu mobile
  const groups = useMemo(() => {
    const map = new Map();
    pageRows.forEach((t) => {
      const key = formatMonthYear(t.paidAt ?? t.createdAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return [...map.entries()];
  }, [pageRows]);

  const resetFilter = () => {
    setFilter(EMPTY_FILTER);
    setQuery('');
  };

  const clearHistory = () => {
    dispatch({ type: 'CLEAR_HISTORY' });
    setConfirmOpen(false);
    showToast({ type: 'success', title: 'Riwayat berhasil dihapus' });
  };

  const handleExport = () => {
    exportCsv(filtered);
    showToast({ type: 'success', title: 'Riwayat diekspor', message: `${filtered.length} transaksi ke file CSV.` });
  };

  const isEmpty = transactions.length === 0;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Aksi halaman */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-md text-on-surface-variant">
          {isEmpty ? 'Belum ada transaksi tersimpan.' : `${transactions.length} transaksi tersimpan di perangkat ini.`}
        </p>
        <div className="flex gap-2">
          <Button variant="tonal" size="sm" icon="download" onClick={handleExport} disabled={!filtered.length}>
            Ekspor CSV
          </Button>
          <Button variant="danger-tonal" size="sm" icon="delete" onClick={() => setConfirmOpen(true)} disabled={isEmpty}>
            Hapus
          </Button>
        </div>
      </div>

      {isEmpty ? (
        <div className="card">
          <EmptyState
            icon="receipt_long"
            title="Belum ada transaksi"
            message="Transaksi yang Anda lakukan akan tersimpan di sini lengkap dengan struknya."
            action={
              <Button as={Link} to="/" icon="add">
                Mulai Transaksi
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Statistik */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Ringkasan transaksi">
            {[
              ['Total keluar', formatRupiah(stats.spent), 'text-on-surface'],
              ['Jumlah transaksi', stats.count, 'text-on-surface'],
              ['Kategori teratas', stats.top, 'text-primary'],
              ['Berhasil', `${stats.success} / ${stats.count}`, 'text-success'],
            ].map(([label, value, cls]) => (
              <article key={label} className="card p-4">
                <p className="font-label text-label-md text-on-surface-variant">{label}</p>
                <p className={`mt-1 truncate font-headline text-title-lg tabular-nums sm:text-headline-md ${cls}`}>{value}</p>
              </article>
            ))}
          </section>

          <button
            type="button"
            onClick={() => setShowStats((s) => !s)}
            aria-expanded={showStats}
            className="-mt-1 inline-flex w-fit items-center gap-1 font-label text-label-lg text-primary lg:hidden"
          >
            <Icon name={showStats ? 'expand_less' : 'expand_more'} />
            {showStats ? 'Sembunyikan statistik' : 'Lihat statistik'}
          </button>
          <section className={`${showStats ? 'grid' : 'hidden'} grid-cols-1 gap-5 lg:grid lg:grid-cols-2 lg:gap-6`} aria-label="Grafik pengeluaran">
            <SpendingCharts transactions={transactions} />
          </section>

          {/* Pencarian + filter + daftar */}
          <section className="card overflow-hidden" aria-label="Daftar transaksi">
            <div className="flex flex-col gap-3 border-b border-outline-variant p-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari ID, nama, atau nomor…"
                    aria-label="Cari transaksi"
                    className="field py-2.5 pl-9 pr-3 text-body-md"
                  />
                </div>
                <Button variant="outline" icon="tune" onClick={() => setSheetOpen(true)} className="lg:hidden">
                  Filter{activeFilterCount ? ` (${activeFilterCount})` : ''}
                </Button>
              </div>
              <div className="hidden grid-cols-6 gap-3 lg:grid">
                <FilterFields filter={filter} setFilter={setFilter} />
              </div>
              {(activeFilterCount > 0 || query) && (
                <div className="flex items-center justify-between gap-2 text-label-md text-on-surface-variant">
                  <span>{filtered.length} transaksi cocok</span>
                  <button type="button" onClick={resetFilter} className="font-label text-primary hover:underline">
                    Reset filter
                  </button>
                </div>
              )}
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon="filter_alt_off"
                title="Tidak ada transaksi yang cocok"
                message="Ubah kata kunci atau filter untuk melihat transaksi lain."
                action={
                  <Button variant="outline" onClick={resetFilter}>
                    Reset Filter
                  </Button>
                }
              />
            ) : (
              <>
                {/* Desktop: tabel */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">Riwayat transaksi</caption>
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface-variant">
                        <th scope="col" className="px-4 py-3">ID Transaksi</th>
                        <th scope="col" className="px-3 py-3">Tanggal</th>
                        <th scope="col" className="px-3 py-3">Layanan</th>
                        <th scope="col" className="px-3 py-3">Metode</th>
                        <th scope="col" className="px-3 py-3 text-right">Total</th>
                        <th scope="col" className="px-3 py-3">Status</th>
                        <th scope="col" className="px-4 py-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant text-body-md">
                      {pageRows.map((t) => {
                        const [label, id] = trxShortLabel(t);
                        return (
                          <tr
                            key={t.id}
                            onClick={() => navigate(`/riwayat/${t.id}`)}
                            className="cursor-pointer transition-colors duration-state-change hover:bg-surface-container-low"
                          >
                            <td className="px-4 py-3.5 font-mono text-mono-md">{t.id}</td>
                            <td className="whitespace-nowrap px-3 py-3.5 tabular-nums">{formatShortDateTime(t.paidAt ?? t.createdAt)}</td>
                            <td className="px-3 py-3.5">
                              <span className="inline-flex items-center gap-2">
                                <Icon name={getCategory(t.category).icon} className="text-[18px] text-primary" />
                                {label} <span className="font-mono text-mono-md text-on-surface-variant">{id}</span>
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3.5">{methodLabel(t, { short: true })}</td>
                            <td className="whitespace-nowrap px-3 py-3.5 text-right font-label tabular-nums">{formatRupiah(t.total)}</td>
                            <td className="px-3 py-3.5">
                              <StatusBadge status={t.status} />
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <Link
                                to={`/riwayat/${t.id}`}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Lihat struk ${t.id}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-primary hover:bg-secondary-container"
                              >
                                <Icon name="visibility" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile: kartu dikelompokkan per bulan */}
                <div className="lg:hidden">
                  {groups.map(([month, list]) => (
                    <div key={month}>
                      <h3 className="bg-surface-container-low px-4 py-2 font-label text-label-md text-on-surface-variant">{month}</h3>
                      <ul className="divide-y divide-outline-variant">
                        {list.map((t) => (
                          <li key={t.id}>
                            <Link to={`/riwayat/${t.id}`} className="flex items-start gap-3 px-4 py-3.5 hover:bg-surface-container-low">
                              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                                <Icon name={getCategory(t.category).icon} />
                              </span>
                              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="truncate font-label text-label-lg text-on-surface">{t.title}</span>
                                <span className="truncate text-label-sm text-on-surface-variant">
                                  <span className="font-mono">{trxShortLabel(t)[1]}</span> · {methodLabel(t, { short: true })}
                                </span>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                  <span className="text-label-sm tabular-nums text-on-surface-variant">
                                    {formatShortDateTime(t.paidAt ?? t.createdAt)}
                                  </span>
                                  <span className="font-label text-label-lg tabular-nums text-on-surface">{formatRupiah(-t.total)}</span>
                                </div>
                                <span className="self-end">
                                  <StatusBadge status={t.status} />
                                </span>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Paginasi */}
                <nav aria-label="Paginasi" className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant px-4 py-3">
                  <span className="text-label-md text-on-surface-variant">
                    Menampilkan {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} dari {filtered.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPage(current - 1)}
                      disabled={current === 1}
                      aria-label="Halaman sebelumnya"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high disabled:opacity-40"
                    >
                      <Icon name="chevron_left" />
                    </button>
                    {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPage(p)}
                        aria-current={p === current ? 'page' : undefined}
                        className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-full px-2 font-label text-label-lg ${
                          p === current ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPage(current + 1)}
                      disabled={current === pageCount}
                      aria-label="Halaman berikutnya"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high disabled:opacity-40"
                    >
                      <Icon name="chevron_right" />
                    </button>
                  </div>
                </nav>
              </>
            )}
          </section>
        </>
      )}

      {/* Filter: bottom sheet di mobile */}
      <Modal
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filter Transaksi"
        footer={
          <>
            <Button variant="outline" onClick={() => setFilter(EMPTY_FILTER)}>
              Reset
            </Button>
            <Button onClick={() => setSheetOpen(false)}>Terapkan Filter</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FilterFields filter={filter} setFilter={setFilter} />
        </div>
      </Modal>

      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={clearHistory}
        title="Hapus semua riwayat?"
        message={`Sebanyak ${transactions.length} transaksi akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.`}
        icon="delete"
        danger
        confirmLabel="Hapus Semua"
      />
    </div>
  );
}

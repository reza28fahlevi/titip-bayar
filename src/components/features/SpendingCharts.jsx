/**
 * Grafik pengeluaran (Chart.js): donat per kategori + batang per bulan (6 bulan terakhir).
 * Warna dibaca dari CSS variable tema sehingga ikut berubah di mode gelap.
 */
import { useMemo } from 'react';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext';
import { getCategory } from '../../utils/categories';
import { formatRupiah, monthShort } from '../../utils/format';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

/** Palet kategorikal yang terbaca di mode terang & gelap. */
const PALETTE = ['#0d9488', '#d97706', '#6366f1', '#0284c7', '#db2777', '#65a30d', '#64748b'];

const cssColor = (name, alpha = 1) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  return `rgb(${v} / ${alpha})`;
};

export default function SpendingCharts({ transactions }) {
  const { theme } = useTheme();

  const { byCategory, byMonth } = useMemo(() => {
    const ok = transactions.filter((t) => t.status === 'success');
    const cat = {};
    ok.forEach((t) => {
      cat[t.category] = (cat[t.category] ?? 0) + t.total;
    });
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: monthShort(d.getMonth()), total: 0 };
    });
    ok.forEach((t) => {
      const d = new Date(t.paidAt ?? t.createdAt);
      const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (m) m.total += t.total;
    });
    return { byCategory: Object.entries(cat).sort((a, b) => b[1] - a[1]), byMonth: months };
  }, [transactions]);

  // Warna teks & grid mengikuti tema aktif
  const colors = useMemo(
    () => ({
      text: cssColor('on-surface-variant'),
      grid: cssColor('outline-variant', 0.6),
      primary: cssColor('primary'),
      soft: cssColor('secondary-container'),
      surface: cssColor('surface-container-lowest'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  );

  const totalAll = byCategory.reduce((s, [, v]) => s + v, 0);
  const tooltip = { callbacks: { label: (ctx) => ` ${formatRupiah(ctx.parsed.y ?? ctx.parsed)}` } };

  return (
    <>
      <article className="card flex flex-col gap-4 p-5">
        <h2 className="font-headline text-title-lg text-on-surface">Pengeluaran per Kategori</h2>
        {totalAll === 0 ? (
          <p className="py-8 text-center text-body-md text-on-surface-variant">Belum ada transaksi berhasil.</p>
        ) : (
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="h-36 w-36 shrink-0">
              <Doughnut
                aria-label="Grafik donat pengeluaran per kategori"
                role="img"
                data={{
                  labels: byCategory.map(([c]) => getCategory(c).label),
                  datasets: [
                    {
                      data: byCategory.map(([, v]) => v),
                      backgroundColor: byCategory.map(([c], i) => getCategory(c).hex ?? PALETTE[i % PALETTE.length]),
                      borderColor: colors.surface,
                      borderWidth: 2,
                    },
                  ],
                }}
                options={{
                  cutout: '62%',
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false }, tooltip },
                }}
              />
            </div>
            <ul className="flex w-full flex-col gap-2 text-body-md">
              {byCategory.map(([c, v], i) => (
                <li key={c} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-on-surface">
                    <span className="h-3 w-3 rounded-full" style={{ background: getCategory(c).hex ?? PALETTE[i % PALETTE.length] }} />
                    {getCategory(c).label}
                  </span>
                  <span className="tabular-nums text-on-surface-variant">
                    {formatRupiah(v)} · {Math.round((v / totalAll) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      <article className="card flex flex-col gap-4 p-5">
        <h2 className="font-headline text-title-lg text-on-surface">Pengeluaran per Bulan</h2>
        <div className="h-44">
          <Bar
            aria-label="Grafik batang pengeluaran 6 bulan terakhir"
            role="img"
            data={{
              labels: byMonth.map((m) => m.label),
              datasets: [
                {
                  data: byMonth.map((m) => m.total),
                  backgroundColor: byMonth.map((_, i) => (i === byMonth.length - 1 ? colors.primary : colors.soft)),
                  borderRadius: 10,
                  borderSkipped: false,
                  maxBarThickness: 32,
                },
              ],
            }}
            options={{
              maintainAspectRatio: false,
              plugins: { legend: { display: false }, tooltip },
              scales: {
                x: { grid: { display: false }, ticks: { color: colors.text } },
                y: {
                  grid: { color: colors.grid },
                  border: { display: false },
                  ticks: {
                    color: colors.text,
                    maxTicksLimit: 4,
                    callback: (v) => (v >= 1e6 ? `${v / 1e6} jt` : v >= 1e3 ? `${v / 1e3} rb` : v),
                  },
                },
              },
            }}
          />
        </div>
      </article>
    </>
  );
}

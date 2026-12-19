/**
 * Bantuan / FAQ: pencarian pertanyaan, filter kategori, accordion,
 * data uji coba untuk demo, dan kontak CS (simulasi).
 */
import { useMemo, useState } from 'react';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { useToast } from '../context/ToastContext';
import { useCopy, useDocumentTitle } from '../hooks';
import { faqCategories, faqs, testData } from '../data/content';

export default function Bantuan() {
  useDocumentTitle('Bantuan & FAQ');
  const { showToast } = useToast();
  const copy = useCopy();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      if (category !== 'Semua' && f.category !== category) return false;
      if (!q) return true;
      return `${f.q} ${f.a ?? ''} ${(f.steps ?? []).join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
      <section className="card flex flex-col gap-5 p-5 sm:p-6 lg:col-span-8" aria-label="Pertanyaan yang sering diajukan">
        <div className="relative">
          <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari pertanyaan…"
            aria-label="Cari pertanyaan"
            className="field py-3 pl-9 pr-3 text-body-md"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori FAQ">
          {faqCategories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`chip ${
                category === c
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState icon="search_off" title="Pertanyaan tidak ditemukan" message="Coba kata kunci lain atau hubungi CS kami." />
        ) : (
          <div className="stagger divide-y divide-outline-variant overflow-hidden rounded-md border border-outline-variant">
            {list.map((f, i) => (
              <details key={f.id} open={i === 0} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 font-title text-title-md text-on-surface hover:bg-surface-container-low">
                  {f.q}
                  <Icon name="expand_more" className="text-[22px] text-on-surface-variant transition-transform group-open:rotate-180" />
                </summary>
                <div className="animate-slide-up px-4 pb-4 text-body-md text-on-surface-variant">
                  {f.steps ? (
                    <ol className="list-decimal space-y-1 pl-5">
                      {f.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  ) : (
                    <p>{f.a}</p>
                  )}
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      <aside className="flex flex-col gap-5 lg:col-span-4">
        <section className="card flex flex-col gap-4 p-5" aria-labelledby="test-data-title">
          <div className="flex items-center gap-2">
            <Icon name="assignment" className="text-primary" />
            <h2 id="test-data-title" className="font-headline text-title-lg text-on-surface">
              Data Uji Coba
            </h2>
          </div>
          <p className="-mt-2 text-label-sm text-on-surface-variant">Ketuk untuk menyalin nomor contoh.</p>
          <dl className="flex flex-col divide-y divide-outline-variant">
            {testData.map((d) => (
              <div key={d.label} className="flex items-center justify-between gap-3 py-2">
                <dt className="text-body-md text-on-surface-variant">{d.label}</dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => copy(d.value, d.label)}
                    className="inline-flex items-center gap-1.5 rounded-sm font-mono text-mono-md text-on-surface hover:text-primary"
                    aria-label={`Salin ${d.label} ${d.value}`}
                  >
                    {d.value}
                    <Icon name="content_copy" className="text-[14px] text-on-surface-variant" />
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="card flex flex-col gap-3 p-5">
          <h2 className="font-headline text-title-lg text-on-surface">Masih butuh bantuan?</h2>
          <p className="text-body-md text-on-surface-variant">Tim CS kami siap membantu setiap hari pukul 08.00–22.00 WIB.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="tonal"
              icon="chat"
              onClick={() => showToast({ type: 'info', title: 'Chat CS (simulasi)', message: 'Fitur chat tidak tersedia pada versi demo.' })}
            >
              Chat CS
            </Button>
            <Button
              variant="outline"
              icon="mail"
              onClick={() => showToast({ type: 'info', title: 'Email CS (simulasi)', message: 'cs@titipbayar.id' })}
            >
              Email
            </Button>
          </div>
        </section>
      </aside>
    </div>
  );
}

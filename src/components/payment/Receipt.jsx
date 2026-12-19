import { useState } from 'react';
import Icon from '../ui/Icon';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { useToast } from '../../context/ToastContext';
import { buildReceipt, downloadReceiptPdf, receiptText } from '../../utils/receipt';

/**
 * Struk / bukti pembayaran. Elemen ber-class "receipt" adalah satu-satunya
 * bagian halaman yang ikut tercetak saat window.print() (lihat index.css).
 */
export default function Receipt({ trx, animated = false }) {
  const { header, items, total, status } = buildReceipt(trx);
  const success = trx.status === 'success';

  return (
    <article className="receipt card relative flex flex-col gap-5 overflow-hidden p-5 pt-6 sm:p-6 sm:pt-7" aria-label="Bukti pembayaran">
      <span aria-hidden="true" className="no-print absolute inset-x-0 top-0 h-1.5 bg-brand" />
      <header className="flex items-center justify-between gap-4 border-b border-dashed border-outline-variant pb-4">
        <div className="flex items-center gap-2.5">
          <span className="print-accent inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand text-white">
            <Icon name="account_balance_wallet" fill className="text-[18px]" />
          </span>
          <span className="font-headline text-title-md font-extrabold tracking-tight text-on-surface">TitipBayar</span>
        </div>
        <span className="font-label text-label-md text-on-surface-variant">BUKTI PEMBAYARAN</span>
      </header>

      <div className="flex flex-col items-center gap-2 py-1 text-center">
        <span
          className={`inline-flex h-14 w-14 items-center justify-center rounded-full ring-8 ${
            success ? 'bg-success-container text-on-success-container ring-success-container/40' : 'bg-warning-container text-on-warning-container ring-warning-container/40'
          } ${animated ? 'animate-check-pop' : ''}`}
        >
          <Icon name={success ? 'check_circle' : status.icon} fill className="text-[28px]" />
        </span>
        <p className={`font-label text-label-lg ${success ? 'text-success' : 'text-warning'}`}>
          {success ? 'Pembayaran Berhasil' : `Pembayaran ${status.label}`}
        </p>
        <p className="font-display text-display-lg-mobile tracking-tight tabular-nums text-on-surface">{total}</p>
      </div>

      <dl className="flex flex-col gap-2.5 border-t border-dashed border-outline-variant pt-4 text-body-md">
        {header.map(([label, value, opt = {}]) => (
          <div key={label} className="flex items-start justify-between gap-4">
            <dt className="shrink-0 text-on-surface-variant">{label}</dt>
            <dd className={`min-w-0 break-words text-right text-on-surface ${opt.mono ? 'font-mono text-mono-md' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <dl className="flex flex-col gap-2 border-t border-dashed border-outline-variant pt-4 text-body-md">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4">
            <dt className="text-on-surface-variant">{label}</dt>
            <dd className="shrink-0 tabular-nums text-on-surface">{value}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-2">
          <dt className="font-title text-title-md text-on-surface">TOTAL</dt>
          <dd className="font-headline text-title-lg tabular-nums text-primary">{total}</dd>
        </div>
      </dl>

      <footer className="flex items-center justify-between gap-3 border-t border-outline-variant pt-3">
        <Badge tone={success ? 'success' : status.tone}>{success ? 'LUNAS' : status.label.toUpperCase()}</Badge>
        <span className="text-label-sm text-on-surface-variant">*Transaksi simulasi, bukan bukti pembayaran sah</span>
      </footer>
    </article>
  );
}

/** Tombol aksi struk: Cetak, Unduh PDF, Bagikan. */
export function ReceiptActions({ trx }) {
  const { showToast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const onPdf = async () => {
    setDownloading(true);
    try {
      await downloadReceiptPdf(trx);
      showToast({ type: 'success', title: 'Struk PDF diunduh', message: `struk-${trx.id}.pdf` });
    } catch {
      showToast({ type: 'error', title: 'Gagal membuat PDF' });
    } finally {
      setDownloading(false);
    }
  };

  const onShare = async () => {
    const text = receiptText(trx);
    try {
      if (navigator.share) {
        await navigator.share({ title: `Struk ${trx.id}`, text });
      } else {
        await navigator.clipboard.writeText(text);
        showToast({ type: 'success', title: 'Ringkasan struk disalin', message: 'Tempel untuk membagikan.' });
      }
    } catch (err) {
      if (err?.name !== 'AbortError') showToast({ type: 'error', title: 'Gagal membagikan struk' });
    }
  };

  return (
    <div className="no-print grid grid-cols-3 gap-2 sm:gap-3">
      <Button variant="outline" icon="print" onClick={() => window.print()}>
        Cetak
      </Button>
      <Button icon="download" onClick={onPdf} loading={downloading} loadingText="PDF…">
        <span>
          <span className="hidden sm:inline">Unduh </span>PDF
        </span>
      </Button>
      <Button variant="tonal" icon="share" onClick={onShare}>
        Bagikan
      </Button>
    </div>
  );
}

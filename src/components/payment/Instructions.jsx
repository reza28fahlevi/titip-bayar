/**
 * Instruksi pembayaran per metode: Virtual Account, QRIS, dan Teller/Kasir.
 * Dipakai di alur pembayaran dan di halaman Detail Transaksi ("Lanjutkan Bayar").
 */
import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Icon from '../ui/Icon';
import Button from '../ui/Button';
import { StatusBadge } from '../ui/Badge';
import ProcessingOverlay from './ProcessingOverlay';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { useCompletePayment, useCopy, useCountdown } from '../../hooks';
import { qrisWallets, tellerLocations } from '../../data/payment';
import { formatCountdown, formatDateTime, formatRupiah, groupDigits } from '../../utils/format';
import { getBank, renewPaymentInfo } from '../../utils/payment';

/** Kotak kode besar dengan tombol salin. */
function CodeBox({ label, value, display, copyLabel }) {
  const copy = useCopy();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-container-low p-4">
      <div className="min-w-0">
        <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
        <p className="mt-0.5 break-all font-mono text-title-lg tracking-wide text-on-surface">{display ?? value}</p>
      </div>
      <Button variant="outline" size="sm" icon="content_copy" onClick={() => copy(value, copyLabel ?? label)} className="!text-primary">
        Salin
      </Button>
    </div>
  );
}

function TotalRow({ total }) {
  const copy = useCopy();
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-body-md text-on-surface-variant">Total Bayar</span>
      <span className="flex items-center gap-2">
        <span className="font-headline text-title-lg tabular-nums text-on-surface">{formatRupiah(total)}</span>
        <button
          type="button"
          onClick={() => copy(trxTotalPlain(total), 'Nominal')}
          aria-label="Salin nominal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-primary hover:bg-secondary-container"
        >
          <Icon name="content_copy" className="text-[18px]" />
        </button>
      </span>
    </div>
  );
}
const trxTotalPlain = (n) => String(Math.round(n));

/* ---------------------------- Virtual Account ---------------------------- */
function VaPanel({ trx }) {
  const info = trx.paymentInfo;
  const bank = getBank(info.bankId);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-md text-on-surface-variant">
        Bayar sebelum <strong className="text-on-surface">{formatDateTime(info.expiresAt)} WIB</strong>
      </p>
      <CodeBox label="Nomor Virtual Account" value={info.vaNumber} display={groupDigits(info.vaNumber)} copyLabel="Nomor VA" />
      <TotalRow total={trx.total} />
      <div className="flex flex-col gap-2">
        <p className="font-label text-label-lg text-on-surface">Cara Pembayaran</p>
        <div className="divide-y divide-outline-variant overflow-hidden rounded-md border border-outline-variant">
          {bank?.instructions.map((ins, i) => (
            <details key={ins.channel} open={i === 0} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-label text-label-lg text-on-surface hover:bg-surface-container-low">
                {ins.channel}
                <Icon name="expand_more" className="text-[20px] text-on-surface-variant transition-transform group-open:rotate-180" />
              </summary>
              <ol className="list-decimal space-y-1 px-4 pb-4 pl-9 text-body-md text-on-surface-variant">
                {ins.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- QRIS ---------------------------------- */
function QrisPanel({ trx, expired, onRenew }) {
  const info = trx.paymentInfo;
  const remaining = useCountdown(info.expiresAt);
  const total = 5 * 60;
  const pct = Math.max(0, Math.min(100, (remaining / total) * 100));
  const minutesLeft = Math.ceil(remaining / 60);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="relative rounded-lg border border-outline-variant bg-white p-4">
        <QRCodeSVG
          value={info.payload}
          size={196}
          level="M"
          bgColor="#ffffff"
          fgColor="#181c1c"
          className={expired ? 'opacity-30 blur-[3px]' : ''}
          aria-label="Kode QRIS untuk dipindai"
          role="img"
        />
        {expired && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[#181c1c]">
            <Icon name="hourglass_disabled" className="text-[32px]" />
            <span className="font-label text-label-lg">Kedaluwarsa</span>
          </div>
        )}
      </div>
      <p className="font-mono text-mono-md text-on-surface-variant">NMID: {info.nmid}</p>

      {expired ? (
        <div className="flex flex-col items-center gap-3">
          <p className="text-body-md text-on-surface-variant">Waktu pembayaran habis. Buat kode QR baru untuk melanjutkan.</p>
          <Button variant="tonal" icon="refresh" onClick={onRenew}>
            Buat QR Baru
          </Button>
        </div>
      ) : (
        <div className="flex w-full max-w-xs flex-col items-center gap-2">
          <p className="text-body-md text-on-surface-variant">
            Selesaikan dalam{' '}
            <span className={`font-mono text-title-md tabular-nums ${remaining < 60 ? 'text-error' : 'text-on-surface'}`}>
              {formatCountdown(remaining)}
            </span>
          </p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${remaining < 60 ? 'bg-error' : 'bg-primary'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          {/* Diumumkan per menit saja agar tidak mengganggu pengguna screen reader */}
          <span className="sr-only" aria-live="polite">
            Sisa waktu sekitar {minutesLeft} menit
          </span>
        </div>
      )}

      <div className="w-full">
        <TotalRow total={trx.total} />
      </div>
      <p className="text-label-sm text-on-surface-variant">Didukung: {qrisWallets.join(' · ')}</p>
    </div>
  );
}

/* ----------------------------- Teller / Kasir ---------------------------- */
function TellerPanel({ trx }) {
  const info = trx.paymentInfo;
  return (
    <div className="flex flex-col gap-4">
      <CodeBox label="Kode Pembayaran" value={info.payCode} copyLabel="Kode pembayaran" />
      <p className="-mt-2 text-label-sm text-on-surface-variant">Berlaku s/d {formatDateTime(info.expiresAt)} WIB</p>
      <TotalRow total={trx.total} />
      <div>
        <p className="mb-2 font-label text-label-lg text-on-surface">Langkah pembayaran</p>
        <ol className="list-decimal space-y-1 pl-5 text-body-md text-on-surface-variant">
          <li>Datang ke salah satu lokasi pembayaran di bawah.</li>
          <li>Sebutkan &quot;Pembayaran TitipBayar&quot; kepada kasir.</li>
          <li>Tunjukkan kode pembayaran di atas.</li>
          <li>Bayar tunai sesuai total dan simpan struk dari kasir.</li>
        </ol>
      </div>
      <div>
        <p className="mb-2 font-label text-label-lg text-on-surface">Lokasi pembayaran</p>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {tellerLocations.map((loc) => (
            <li key={loc.id} className="flex gap-2.5 rounded-md border border-outline-variant p-3">
              <Icon name="location_on" className="mt-0.5 text-[18px] text-primary" />
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-surface">{loc.name}</p>
                <p className="text-label-sm text-on-surface-variant">{loc.address}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-label-sm text-on-surface-variant">
                  <Icon name="schedule" className="text-[14px]" /> {loc.hours}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const HEAD = {
  va: { icon: 'account_balance', title: (t) => `Virtual Account ${t.paymentInfo.bankName}`, action: 'Saya Sudah Transfer' },
  qris: { icon: 'qr_code_2', title: () => 'QRIS', action: 'Simulasikan Scan & Bayar' },
  teller: { icon: 'storefront', title: () => 'Bayar di Teller / Kasir', action: 'Konfirmasi Pembayaran di Kasir' },
};

/**
 * Kartu instruksi pembayaran untuk transaksi berstatus "Menunggu".
 * @param {Function} onPaid dipanggil setelah pembayaran berhasil diproses
 */
export default function PaymentInstructions({ trx, onPaid }) {
  const { dispatch } = useApp();
  const { showToast } = useToast();
  const { processing, complete } = useCompletePayment();
  const head = HEAD[trx.paymentMethod];
  const hasExpiry = Boolean(trx.paymentInfo?.expiresAt);
  const remaining = useCountdown(trx.paymentInfo?.expiresAt);
  const expired = trx.status === 'expired' || (hasExpiry && trx.status === 'pending' && remaining <= 0);
  const announced = useRef(false);

  // Tandai kedaluwarsa segera saat hitung mundur habis
  useEffect(() => {
    if (hasExpiry && trx.status === 'pending' && remaining <= 0 && !announced.current) {
      announced.current = true;
      dispatch({ type: 'EXPIRE_OVERDUE' });
      showToast({ type: 'warning', title: 'Kode pembayaran kedaluwarsa', message: 'Buat kode baru untuk melanjutkan.' });
    }
    if (remaining > 0) announced.current = false;
  }, [hasExpiry, remaining, trx.status, dispatch, showToast]);

  if (!head) return null;

  const renew = () => {
    dispatch({ type: 'UPDATE_TRANSACTION', id: trx.id, patch: { status: 'pending', paymentInfo: renewPaymentInfo(trx) } });
    showToast({ type: 'info', title: 'Kode pembayaran baru dibuat' });
  };

  const pay = async () => {
    if (await complete(trx)) onPaid?.(trx);
  };

  return (
    <section className="card flex flex-col gap-5 p-5 sm:p-6" aria-labelledby="instr-title">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Icon name={head.icon} className="text-[22px] text-primary" />
          <h2 id="instr-title" className="font-title text-title-md text-on-surface">
            {head.title(trx)}
          </h2>
        </div>
        <StatusBadge status={expired ? 'expired' : trx.status} />
      </div>

      {trx.paymentMethod === 'va' && <VaPanel trx={trx} />}
      {trx.paymentMethod === 'qris' && <QrisPanel trx={trx} expired={expired} onRenew={renew} />}
      {trx.paymentMethod === 'teller' && <TellerPanel trx={trx} />}

      {expired && trx.paymentMethod !== 'qris' && (
        <div className="flex flex-col items-start gap-3 rounded-md bg-warning-container p-4 text-on-warning-container">
          <p className="text-body-md">Batas waktu pembayaran sudah lewat.</p>
          <Button variant="outline" size="sm" icon="refresh" onClick={renew}>
            Buat Kode Baru
          </Button>
        </div>
      )}

      <div className="rounded-md bg-surface-container-low p-3.5 text-label-sm text-on-surface-variant">
        <Icon name="info" className="mr-1 text-[16px] text-primary" />
        Ini simulasi. Tekan tombol di bawah untuk mensimulasikan pembayaran berhasil.
      </div>

      <Button block size="lg" icon="check_circle" onClick={pay} disabled={expired || processing} loading={processing} loadingText="Memproses…">
        {head.action}
      </Button>
      <ProcessingOverlay open={processing} />
    </section>
  );
}

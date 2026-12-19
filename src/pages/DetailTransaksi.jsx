/**
 * Detail Transaksi / Struk.
 * - Berhasil   : tampilkan struk + Cetak / Unduh PDF / Bagikan / Bayar Lagi
 * - Menunggu   : tampilkan instruksi pembayaran untuk melanjutkan
 * - Kedaluwarsa: instruksi dengan opsi buat kode baru
 */
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Receipt, { ReceiptActions } from '../components/payment/Receipt';
import PaymentInstructions from '../components/payment/Instructions';
import OrderSummary from '../components/payment/OrderSummary';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks';

/** Rute "Bayar Lagi" per kategori, beserta nomor yang diisi otomatis. */
function repeatTarget(trx) {
  if (['pln', 'pdam', 'internet', 'seminar'].includes(trx.category)) return `/tagihan/${trx.category}`;
  if (trx.category === 'pulsa') return '/pulsa';
  if (trx.category === 'paket') return '/pulsa?tab=paket';
  return '/kuliah';
}

export default function DetailTransaksi() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useApp();
  const trx = state.transactions.find((t) => t.id === id);
  useDocumentTitle(trx ? `Struk ${trx.id}` : 'Transaksi tidak ditemukan');

  if (!trx) {
    return (
      <div className="card mx-auto max-w-md">
        <EmptyState
          tone="error"
          icon="receipt_long"
          title="Transaksi tidak ditemukan"
          message={`Transaksi ${id} tidak ada di riwayat. Mungkin sudah dihapus.`}
          action={
            <Button as={Link} to="/riwayat" icon="history">
              Kembali ke Riwayat
            </Button>
          }
        />
      </div>
    );
  }

  const breadcrumb = (
    <nav aria-label="Breadcrumb" className="no-print hidden items-center gap-1.5 text-body-md text-on-surface-variant lg:flex">
      <Link to="/riwayat" className="inline-flex items-center gap-1 text-primary hover:underline">
        <Icon name="arrow_back" className="text-[18px]" /> Riwayat
      </Link>
      <span aria-hidden="true">/</span>
      <span className="font-mono text-mono-md text-on-surface">{trx.id}</span>
    </nav>
  );

  // Transaksi belum dibayar → lanjutkan pembayaran
  if (trx.status === 'pending' || trx.status === 'expired') {
    return (
      <div className="flex flex-col gap-5">
        {breadcrumb}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <PaymentInstructions trx={trx} />
          </div>
          <OrderSummary order={trx} adminFee={trx.adminFee} total={trx.total} className="lg:col-span-5" />
        </div>
      </div>
    );
  }

  const canRepeat = trx.category !== 'spp';

  return (
    <div className="flex flex-col gap-5">
      {breadcrumb}
      <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4">
        <Receipt trx={trx} />
        <ReceiptActions trx={trx} />
        {canRepeat && (
          <Button
            variant="outline"
            icon="replay"
            className="no-print"
            onClick={() => navigate(repeatTarget(trx), { state: { prefill: trx.customerId } })}
          >
            Bayar Lagi
          </Button>
        )}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import Receipt, { ReceiptActions } from './Receipt';

/** Layar sukses setelah pembayaran: struk + aksi lanjutan. */
export default function SuccessView({ trx, onDone, doneLabel = 'Transaksi Baru' }) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] animate-slide-up flex-col gap-4">
      <div className="no-print text-center">
        <h2 className="font-headline text-headline-md text-on-surface">Pembayaran Berhasil!</h2>
        <p className="text-body-md text-on-surface-variant">Struk tersimpan otomatis di menu Riwayat.</p>
      </div>
      <Receipt trx={trx} animated />
      <ReceiptActions trx={trx} />
      <div className="no-print grid grid-cols-2 gap-2 sm:gap-3">
        <Button as={Link} to="/" variant="outline" icon="home">
          Ke Beranda
        </Button>
        <Button as={Link} to="/riwayat" variant="outline" icon="history">
          Lihat Riwayat
        </Button>
      </div>
      {onDone && (
        <Button variant="ghost" icon="add" onClick={onDone} className="no-print">
          {doneLabel}
        </Button>
      )}
    </div>
  );
}

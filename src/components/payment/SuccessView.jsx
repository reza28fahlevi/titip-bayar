import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import Confetti from '../ui/Confetti';
import Receipt, { ReceiptActions } from './Receipt';

/** Layar sukses setelah pembayaran: struk + aksi lanjutan. */
export default function SuccessView({ trx, onDone, doneLabel = 'Transaksi Baru' }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[480px] animate-slide-up flex-col gap-4">
      {trx.status === 'success' && <Confetti />}
      <div className="no-print animate-pop-in text-center">
        <h2 className="font-headline text-headline-md font-extrabold tracking-tight text-on-surface">Pembayaran <span className="text-brand">Berhasil!</span> 🎉</h2>
        <p className="text-body-md text-on-surface-variant">Struk tersimpan otomatis di menu Riwayat.</p>
      </div>
      <Receipt trx={trx} animated />
      <div className="animate-slide-up [animation-delay:250ms]">
        <ReceiptActions trx={trx} />
      </div>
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

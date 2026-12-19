/**
 * Alur pembayaran yang dipakai ulang oleh semua menu (Tagihan, SPP, Pulsa).
 *
 *   method      → pilih metode (VA/QRIS/Kasir/Saldo) + validasi
 *   (konfirmasi) → modal ringkasan, wajib dicentang
 *   instruction → nomor VA / QR + countdown / kode kasir, lalu simulasi bayar
 *   success     → struk + cetak / PDF
 *
 * @param {object}   order    { category, title, customerId, customerName, details, items, subtotal, meta }
 * @param {Function} onBack   kembali ke halaman rincian (sebelum transaksi dibuat)
 * @param {Function} onDone   dipanggil saat pengguna memulai transaksi baru
 */
import { useRef, useState } from 'react';
import Button from '../ui/Button';
import ConfirmModal from '../ui/ConfirmModal';
import DetailList from '../ui/DetailList';
import EmptyState from '../ui/EmptyState';
import Icon from '../ui/Icon';
import Stepper from '../ui/Stepper';
import MethodPicker from './MethodPicker';
import OrderSummary from './OrderSummary';
import PaymentInstructions from './Instructions';
import ProcessingOverlay from './ProcessingOverlay';
import SuccessView from './SuccessView';
import MobileActionBar from '../features/MobileActionBar';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { useCompletePayment } from '../../hooks';
import { createPaymentCode } from '../../services/fakeApi';
import { formatRupiah } from '../../utils/format';
import { generateTrxId } from '../../utils/generators';
import { adminFee, buildPaymentInfo, getBank, PAYMENT_METHODS } from '../../utils/payment';

export default function PaymentFlow({ order, onBack, onDone, backLabel = 'Kembali ke rincian', doneLabel }) {
  const { state, dispatch } = useApp();
  const { showToast } = useToast();
  const { processing, complete } = useCompletePayment();

  const [step, setStep] = useState('method');
  const [method, setMethod] = useState('');
  const [bank, setBank] = useState('');
  const [errors, setErrors] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [creating, setCreating] = useState(false);
  const [trxId, setTrxId] = useState(null);
  const pickerRef = useRef(null);

  const trx = state.transactions.find((t) => t.id === trxId);
  const fee = method ? adminFee(method, order.subtotal) : 0;
  const total = order.subtotal + fee;
  const methodInfo = PAYMENT_METHODS.find((m) => m.id === method);

  const chooseMethod = (id) => {
    setMethod(id);
    setErrors({});
  };

  /** Validasi sebelum membuka konfirmasi. */
  const handlePay = () => {
    const errs = {};
    if (!method) errs.method = 'Pilih metode pembayaran terlebih dahulu';
    else if (method === 'va' && !bank) errs.bank = 'Pilih bank tujuan';
    else if (method === 'saldo' && state.balance < total) {
      errs.method = `Saldo tidak cukup (${formatRupiah(state.balance)}). Top up di Beranda atau pilih metode lain.`;
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      showToast({ type: 'warning', title: errs.method ?? errs.bank });
      pickerRef.current?.focus();
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setAgreed(false);
    setConfirmOpen(true);
  };

  /** Pengguna menyetujui konfirmasi → buat transaksi (status menunggu). */
  const handleConfirm = async () => {
    setCreating(true);
    await createPaymentCode();
    const now = new Date();
    const id = generateTrxId(now);
    const newTrx = {
      id,
      createdAt: now.toISOString(),
      category: order.category,
      title: order.title,
      customerId: order.customerId,
      customerName: order.customerName,
      details: order.details,
      items: order.items,
      subtotal: order.subtotal,
      adminFee: fee,
      total,
      paymentMethod: method,
      paymentInfo: buildPaymentInfo({ method, bankId: bank, customerId: order.customerId, trxId: id, total, now }),
      status: 'pending',
      meta: order.meta ?? {},
    };
    dispatch({ type: 'ADD_TRANSACTION', trx: newTrx });
    setTrxId(id);
    setCreating(false);
    setConfirmOpen(false);

    if (method === 'saldo') {
      // Saldo langsung diproses tanpa instruksi
      if (await complete(newTrx)) setStep('success');
      else setStep('instruction');
    } else {
      setStep('instruction');
      showToast({ type: 'info', title: 'Kode pembayaran dibuat', message: 'Selesaikan pembayaran sesuai instruksi.' });
    }
  };

  /** Batalkan transaksi menunggu dan kembali memilih metode. */
  const changeMethod = () => {
    if (trx && trx.status !== 'success') dispatch({ type: 'REMOVE_TRANSACTION', id: trx.id });
    setTrxId(null);
    setStep('method');
  };

  const stepIndex = step === 'success' ? 3 : 2;
  const confirmRows = [
    ['Layanan', order.title],
    ['ID / Nomor', order.customerId, { mono: true }],
    ['Nama', order.customerName],
    ['Metode', method === 'va' ? `Virtual Account ${getBank(bank)?.name ?? ''}` : methodInfo?.label],
    ['Biaya Admin', formatRupiah(fee)],
  ];

  // Transaksi hilang (mis. riwayat dihapus di tab lain)
  if (step !== 'method' && !trx) {
    return (
      <div className="card">
        <EmptyState
          icon="receipt_long"
          title="Transaksi tidak ditemukan"
          message="Transaksi ini sudah dihapus dari riwayat."
          action={<Button onClick={onDone ?? onBack}>Mulai lagi</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Stepper current={stepIndex} />

      {step === 'success' && trx ? (
        <SuccessView trx={trx} onDone={onDone} doneLabel={doneLabel} />
      ) : (
        <>
          {step === 'method' && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="no-print inline-flex w-fit items-center gap-1 font-label text-label-lg text-primary hover:underline"
            >
              <Icon name="arrow_back" className="text-[18px]" />
              {backLabel}
            </button>
          )}

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col gap-5 lg:col-span-7">
              {step === 'method' ? (
                <MethodPicker
                  ref={pickerRef}
                  method={method}
                  onMethod={chooseMethod}
                  bank={bank}
                  onBank={(b) => {
                    setBank(b);
                    setErrors({});
                  }}
                  errors={errors}
                  balance={state.balance}
                />
              ) : (
                <>
                  <PaymentInstructions trx={trx} onPaid={() => setStep('success')} />
                  <Button variant="outline" icon="swap_horiz" onClick={changeMethod} className="w-full sm:w-fit">
                    Ganti Metode Pembayaran
                  </Button>
                </>
              )}
            </div>

            <OrderSummary
              order={order}
              adminFee={step === 'method' ? fee : trx.adminFee}
              total={step === 'method' ? total : trx.total}
              methodChosen={Boolean(method)}
              className="lg:col-span-5"
            >
              {step === 'method' && (
                <Button block size="lg" onClick={handlePay} className="hidden lg:inline-flex">
                  Bayar Sekarang
                </Button>
              )}
            </OrderSummary>
          </div>

          {step === 'method' && (
            <MobileActionBar label="Total Bayar" value={formatRupiah(total)}>
              <Button onClick={handlePay}>Bayar Sekarang</Button>
            </MobileActionBar>
          )}
        </>
      )}

      <ConfirmModal
        open={confirmOpen}
        onClose={() => !creating && setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Konfirmasi Pembayaran"
        confirmLabel="Ya, Bayar"
        confirmDisabled={!agreed}
        loading={creating}
      >
        <p className="text-body-md text-on-surface-variant">Anda akan membayar:</p>
        <DetailList rows={confirmRows} dense />
        <div className="flex items-center justify-between border-t border-outline-variant pt-3">
          <span className="font-title text-title-md text-on-surface">Total</span>
          <span className="font-headline text-headline-md tabular-nums text-primary">{formatRupiah(total)}</span>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 rounded-md bg-surface-container-low p-3 text-body-md text-on-surface">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4"
            data-autofocus
          />
          Saya sudah memeriksa data di atas dan data sudah benar.
        </label>
      </ConfirmModal>

      <ProcessingOverlay open={processing} />
    </div>
  );
}

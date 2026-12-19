import { useState } from 'react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import TextField from '../ui/TextField';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { delay } from '../../services/fakeApi';
import { formatNumber, formatRupiah } from '../../utils/format';
import { digitsOnly, validateTopUp } from '../../utils/validators';

const QUICK = [100000, 250000, 500000, 1000000];

/** Modal top up saldo simulasi (dipakai di Beranda & Profil). */
export default function TopUpModal({ open, onClose }) {
  const { dispatch } = useApp();
  const { showToast } = useToast();
  const [amount, setAmount] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const error = touched ? validateTopUp(amount) : '';

  const close = () => {
    if (loading) return;
    setAmount('');
    setTouched(false);
    onClose();
  };

  const submit = async (e) => {
    e?.preventDefault();
    setTouched(true);
    if (validateTopUp(amount)) return;
    setLoading(true);
    await delay(700, 1000);
    dispatch({ type: 'TOP_UP', amount: Number(amount) });
    showToast({ type: 'success', title: 'Top up berhasil', message: `${formatRupiah(amount)} masuk ke saldo Anda.` });
    setLoading(false);
    setAmount('');
    setTouched(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Top Up Saldo"
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Batal
          </Button>
          <Button onClick={submit} loading={loading} loadingText="Memproses…">
            Top Up Sekarang
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setAmount(String(q));
                setTouched(true);
              }}
              className={`chip justify-center ${
                Number(amount) === q
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary'
              }`}
            >
              {q >= 1000000 ? `${q / 1000000} jt` : `${q / 1000} rb`}
            </button>
          ))}
        </div>
        <TextField
          label="Nominal lain"
          prefixText="Rp"
          inputMode="numeric"
          value={amount ? formatNumber(amount) : ''}
          onChange={(e) => setAmount(digitsOnly(e.target.value).slice(0, 8))}
          onBlur={() => setTouched(true)}
          error={error}
          placeholder="0"
          hint="Minimal Rp10.000 · maksimal Rp10.000.000 (simulasi)"
        />
      </form>
    </Modal>
  );
}

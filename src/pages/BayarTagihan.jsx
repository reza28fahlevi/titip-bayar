/**
 * Bayar Tagihan: PLN, PDAM, Internet, Seminar/Event.
 * Alur: input ID → validasi → Cek Tagihan (loading) → rincian → PaymentFlow.
 */
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import Badge, { PaidBadge } from '../components/ui/Badge';
import DetailList from '../components/ui/DetailList';
import EmptyState from '../components/ui/EmptyState';
import { SkeletonCard } from '../components/ui/Skeleton';
import Stepper from '../components/ui/Stepper';
import Tabs from '../components/ui/Tabs';
import TextField from '../components/ui/TextField';
import PaymentFlow from '../components/payment/PaymentFlow';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks';
import { checkBill, NotFoundError } from '../services/fakeApi';
import { BILL_FORMS, CATEGORIES, describeBill } from '../utils/categories';
import { daysBetween, formatDate, formatDateTime, formatRupiah } from '../utils/format';

const TAB_IDS = ['pln', 'pdam', 'internet', 'seminar'];
const TABS = TAB_IDS.map((id) => ({ id, label: CATEGORIES[id].label, icon: CATEGORIES[id].icon }));

/** Baris rincian yang ikut dicetak di struk. */
function receiptDetails(category, id, bill) {
  const rows = [[category === 'seminar' ? 'Kode Booking' : 'ID Pelanggan', id, { mono: true }], ['Nama', bill.name]];
  if (category === 'pln') rows.push(['Tarif / Daya', bill.tariff]);
  if (category === 'pdam') rows.push(['Pemakaian', bill.usage]);
  if (category === 'internet') rows.push(['Paket', `${bill.provider} ${bill.plan}`]);
  if (category === 'seminar') rows.push(['Event', bill.event], ['Tiket', bill.ticket]);
  if (bill.period) rows.push(['Periode', bill.period]);
  return rows;
}

/** Kartu hasil cek tagihan. */
function BillResult({ category, id, bill, paidRecord, onPay }) {
  const { state } = useApp();
  const cat = CATEGORIES[category];
  const paid = bill.status === 'paid' || Boolean(paidRecord);
  const paidAt = paidRecord?.paidAt ?? bill.paidAt;
  const overdueDays = daysBetween(bill.dueDate, new Date());
  const total = bill.amount + (bill.penalty || 0);
  const receiptTrx = paidRecord && state.transactions.find((t) => t.id === paidRecord.trxId);

  return (
    <div className="flex animate-slide-up flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
            <Icon name={cat.icon} />
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">{cat.title}</h2>
        </div>
        {paid ? (
          <PaidBadge paid />
        ) : overdueDays > 0 ? (
          <Badge tone="error" icon="warning">Terlambat {overdueDays} hari</Badge>
        ) : (
          <Badge tone="warning" icon="schedule">Belum Lunas</Badge>
        )}
      </div>

      <DetailList
        rows={[
          ...describeBill(category, id, bill),
          ['Jatuh Tempo', formatDate(bill.dueDate) + (overdueDays > 0 && !paid ? ' ⚠' : '')],
        ]}
      />

      {paid ? (
        <div className="flex flex-col gap-3 rounded-md bg-success-container p-4 text-on-success-container">
          <div className="flex items-start gap-3">
            <Icon name="verified" fill className="text-[28px]" />
            <div>
              <p className="font-title text-title-md">Tagihan sudah LUNAS</p>
              <p className="text-body-md">
                Tagihan {bill.period ?? 'ini'} sudah dibayar{paidAt ? ` pada ${formatDateTime(paidAt)}` : ''}.
              </p>
            </div>
          </div>
          {receiptTrx && (
            <Button as={Link} to={`/riwayat/${receiptTrx.id}`} variant="outline" icon="receipt_long" className="w-fit">
              Lihat Struk
            </Button>
          )}
        </div>
      ) : (
        <>
          <hr className="border-outline-variant" />
          <dl className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-body-md text-on-surface-variant">Tagihan Pokok</dt>
              <dd className="font-label text-label-lg tabular-nums text-on-surface">{formatRupiah(bill.amount)}</dd>
            </div>
            {bill.penalty > 0 && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-body-md text-error">Denda</dt>
                <dd className="font-label text-label-lg tabular-nums text-error">{formatRupiah(bill.penalty)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-2.5">
              <dt className="font-title text-title-md text-on-surface">Total</dt>
              <dd className="font-headline text-headline-md tabular-nums text-primary">{formatRupiah(total)}</dd>
            </div>
          </dl>
          <Button block size="lg" iconRight="chevron_right" onClick={onPay}>
            Lanjut Bayar
          </Button>
        </>
      )}
    </div>
  );
}

/** Isi satu tab kategori. Di-remount saat kategori berganti (key) sehingga state ter-reset. */
function BillCategory({ category, prefill }) {
  const { state } = useApp();
  const { showToast } = useToast();
  const form = BILL_FORMS[category];
  const cat = CATEGORIES[category];
  const inputRef = useRef(null);

  const [value, setValue] = useState(prefill ?? '');
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | loading | error | done
  const [errorMsg, setErrorMsg] = useState('');
  const [bill, setBill] = useState(null);
  const [checkedId, setCheckedId] = useState('');
  const [order, setOrder] = useState(null);

  const error = form.validate(value);
  const showError = touched && value ? error : '';

  const runCheck = async (id) => {
    setStatus('loading');
    setBill(null);
    try {
      const result = await checkBill(category, id);
      setBill(result);
      setCheckedId(id);
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof NotFoundError ? err.message : 'Terjadi kesalahan. Coba lagi.');
      showToast({ type: 'error', title: 'Tagihan tidak ditemukan', message: err.message });
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (error) {
      inputRef.current?.focus();
      return;
    }
    runCheck(value);
  };

  // "Bayar Lagi" dari halaman detail transaksi → langsung cek
  useEffect(() => {
    if (prefill && !form.validate(prefill)) runCheck(prefill);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paymentView = order && (
      <PaymentFlow
        order={order}
        onBack={() => setOrder(null)}
        onDone={() => {
          setOrder(null);
          setValue('');
          setTouched(false);
          setBill(null);
          setStatus('idle');
        }}
        doneLabel="Bayar tagihan lain"
      />
  );

  const startPayment = () => {
    const items = [{ label: 'Tagihan Pokok', amount: bill.amount }];
    if (bill.penalty > 0) items.push({ label: 'Denda', amount: bill.penalty, danger: true });
    setOrder({
      category,
      title: cat.title,
      customerId: checkedId,
      customerName: bill.name,
      details: receiptDetails(category, checkedId, bill),
      items,
      subtotal: bill.amount + (bill.penalty || 0),
      meta: { billKey: checkedId },
    });
  };

  const paidRecord = bill ? state.paidBills[category]?.[checkedId] : null;
  const stepIndex = status === 'done' ? 1 : 0;

  return (
    <>
    {paymentView}
    {/* Form tetap ter-mount saat membayar agar data tidak hilang ketika kembali ke rincian */}
    <div hidden={Boolean(order)} className="flex flex-col gap-5 sm:gap-6">
      <Stepper current={stepIndex} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <form onSubmit={onSubmit} noValidate className="card flex flex-col gap-5 p-5 sm:p-6 lg:col-span-6">
          <TextField
            ref={inputRef}
            label={form.inputLabel}
            value={value}
            onChange={(e) => {
              setValue(form.sanitize(e.target.value).slice(0, form.maxLength));
              if (status === 'error') setStatus('idle');
            }}
            onBlur={() => setTouched(true)}
            onClear={() => {
              setValue('');
              setTouched(false);
              inputRef.current?.focus();
            }}
            inputMode={form.inputMode}
            autoComplete="off"
            autoCapitalize={category === 'seminar' ? 'characters' : 'off'}
            placeholder={form.placeholder}
            maxLength={form.maxLength}
            mono
            error={showError}
            valid={!error && Boolean(value)}
            counter={form.counter(value)}
          />

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Coba nomor contoh:</span>
            <div className="flex flex-wrap gap-2">
              {form.samples.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setValue(s);
                    setTouched(true);
                  }}
                  className={`chip font-mono text-mono-md ${
                    value === s
                      ? 'border-transparent bg-secondary-container text-on-secondary-container'
                      : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" block size="lg" icon="search" loading={status === 'loading'} loadingText="Mengecek tagihan…" disabled={!value}>
            Cek Tagihan
          </Button>

          <div className="flex items-start gap-2.5 rounded-md bg-surface-container-low p-3.5">
            <Icon name="info" className="mt-0.5 text-[18px] text-primary" />
            <p className="text-body-md text-on-surface-variant">{form.helper}</p>
          </div>
        </form>

        <section aria-live="polite" aria-busy={status === 'loading'} className="card p-5 sm:p-6 lg:col-span-6">
          {status === 'idle' && (
            <EmptyState
              icon={cat.icon}
              title="Masukkan ID untuk melihat tagihan"
              message={`Rincian ${cat.title} akan tampil di sini setelah Anda menekan Cek Tagihan.`}
            />
          )}
          {status === 'loading' && <SkeletonCard rows={6} />}
          {status === 'error' && (
            <EmptyState
              tone="error"
              icon="search_off"
              title="Tagihan tidak ditemukan"
              message={`${errorMsg}. Periksa kembali nomor Anda atau gunakan nomor contoh.`}
            />
          )}
          {status === 'done' && bill && (
            <BillResult category={category} id={checkedId} bill={bill} paidRecord={paidRecord} onPay={startPayment} />
          )}
        </section>
      </div>
    </div>
    </>
  );
}

export default function BayarTagihan() {
  const { kategori } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  useDocumentTitle(`Bayar Tagihan ${CATEGORIES[kategori]?.label ?? ''}`);

  if (!TAB_IDS.includes(kategori)) return <Navigate to="/tagihan/pln" replace />;
  const prefill = location.state?.prefill;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="border-b border-outline-variant pb-3">
        <Tabs
          tabs={TABS}
          value={kategori}
          onChange={(id) => navigate(`/tagihan/${id}`)}
          label="Kategori tagihan"
          idPrefix="bill-tab"
          scrollable
        />
      </div>
      <div id="bill-tab-panel" role="tabpanel" aria-labelledby={`bill-tab-${kategori}`}>
        <BillCategory key={`${kategori}-${location.key}`} category={kategori} prefill={prefill} />
      </div>
    </div>
  );
}

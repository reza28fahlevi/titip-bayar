/**
 * Biaya Kuliah / SPP — fitur unggulan.
 *  Tab "Cek dengan NIM"   : daftar cicilan satu semester, pilih beberapa sekaligus, total otomatis
 *  Tab "Cek Kode Tagihan" : detail satu tagihan dari kode 15 digit
 */
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import { PaidBadge } from '../components/ui/Badge';
import DetailList from '../components/ui/DetailList';
import EmptyState from '../components/ui/EmptyState';
import Skeleton, { SkeletonCard } from '../components/ui/Skeleton';
import Stepper from '../components/ui/Stepper';
import Tabs from '../components/ui/Tabs';
import TextField from '../components/ui/TextField';
import PaymentFlow from '../components/payment/PaymentFlow';
import MobileActionBar from '../components/features/MobileActionBar';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks';
import { getInstallmentByCode, getStudentByNim, NotFoundError } from '../services/fakeApi';
import { formatDate, formatDateTime, formatRupiah, initials } from '../utils/format';
import { digitsOnly, validateBillCode, validateNim } from '../utils/validators';

const TABS = [
  { id: 'nim', label: 'Cek dengan NIM', icon: 'badge' },
  { id: 'kode', label: 'Cek Kode Tagihan', icon: 'tag' },
];

/** Membuat order untuk PaymentFlow dari daftar cicilan terpilih. */
function buildSppOrder(student, installments) {
  return {
    category: 'spp',
    title: installments.length === 1 ? installments[0].desc : `Biaya Kuliah (${installments.length} tagihan)`,
    customerId: student.nim,
    customerName: student.name,
    details: [
      ['NIM', student.nim, { mono: true }],
      ['Nama', student.name],
      ['Program Studi', student.major],
      ['Semester', `${student.semester} (${student.semesterLabel})`],
      ...(installments.length === 1 ? [['Kode Tagihan', installments[0].code, { mono: true }]] : []),
    ],
    items: installments.map((i) => ({ label: i.desc, amount: i.amount })),
    subtotal: installments.reduce((s, i) => s + i.amount, 0),
    meta: { sppIds: installments.map((i) => i.id) },
  };
}

/** Status efektif cicilan: lunas dari data awal ATAU sudah dibayar lewat aplikasi. */
const useIsPaid = () => {
  const { state } = useApp();
  return (inst) => inst.status === 'paid' || Boolean(state.paidBills.spp[inst.id]);
};

/* -------------------------------------------------------------------------- */
/*                               TAB: CEK DENGAN NIM                          */
/* -------------------------------------------------------------------------- */
function NimTab({ onPay }) {
  const { showToast } = useToast();
  const isPaid = useIsPaid();
  const inputRef = useRef(null);
  const [nim, setNim] = useState('');
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState('idle');
  const [student, setStudent] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [selected, setSelected] = useState(() => new Set());

  const error = validateNim(nim);

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (error) {
      inputRef.current?.focus();
      return;
    }
    setStatus('loading');
    setSelected(new Set());
    try {
      const data = await getStudentByNim(nim);
      setStudent(data);
      setStatus('done');
    } catch (err) {
      setStudent(null);
      setStatus('error');
      setErrorMsg(err instanceof NotFoundError ? err.message : 'Terjadi kesalahan');
      showToast({ type: 'error', title: 'NIM tidak ditemukan', message: err.message });
    }
  };

  const unpaid = student ? student.installments.filter((i) => !isPaid(i)) : [];
  const paidCount = student ? student.installments.length - unpaid.length : 0;
  const chosen = student ? student.installments.filter((i) => selected.has(i.id) && !isPaid(i)) : [];
  const total = chosen.reduce((s, i) => s + i.amount, 0);
  const allSelected = unpaid.length > 0 && chosen.length === unpaid.length;

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(unpaid.map((i) => i.id)));

  const pay = () => {
    if (!chosen.length) {
      showToast({ type: 'warning', title: 'Pilih minimal 1 tagihan' });
      return;
    }
    onPay(buildSppOrder(student, chosen), () => setSelected(new Set()));
  };

  const payLabel = chosen.length ? `Bayar ${chosen.length} Tagihan` : 'Bayar';

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Stepper current={status === 'done' ? 1 : 0} />

      <form onSubmit={submit} noValidate className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-3">
        <TextField
          ref={inputRef}
          label="NIM (Nomor Induk Mahasiswa)"
          className="flex-1"
          value={nim}
          onChange={(e) => setNim(digitsOnly(e.target.value).slice(0, 12))}
          onBlur={() => setTouched(true)}
          onClear={() => {
            setNim('');
            setTouched(false);
          }}
          inputMode="numeric"
          placeholder="Contoh: 202310000001"
          autoComplete="off"
          mono
          error={touched && nim ? error : ''}
          valid={!error}
          counter={`${nim.length}/12 digit`}
          hint={
            <>
              Contoh:{' '}
              {['202310000001', '202310000002', '202110000007'].map((s, i) => (
                <span key={s}>
                  <button
                    type="button"
                    onClick={() => {
                      setNim(s);
                      setTouched(true);
                    }}
                    className="font-mono text-primary underline-offset-2 hover:underline"
                  >
                    {s}
                  </button>
                  {i < 2 ? ', ' : ''}
                </span>
              ))}
            </>
          }
        />
        <Button type="submit" size="lg" icon="school" loading={status === 'loading'} loadingText="Memuat…" className="sm:mt-7" disabled={!nim}>
          Lihat Tagihan Semester
        </Button>
      </form>

      {status === 'idle' && (
        <div className="card">
          <EmptyState icon="school" title="Masukkan NIM Anda" message="Daftar cicilan biaya kuliah satu semester akan tampil di sini." />
        </div>
      )}

      {status === 'error' && (
        <div className="card">
          <EmptyState
            tone="error"
            icon="person_search"
            title="NIM tidak ditemukan"
            message={`${errorMsg}. Periksa kembali NIM Anda atau gunakan NIM contoh.`}
          />
        </div>
      )}

      {status === 'loading' && (
        <div className="card flex flex-col gap-4 p-5" role="status" aria-label="Memuat tagihan">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 !rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
          <Skeleton className="h-2 w-full" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      )}

      {status === 'done' && student && (
        <div className="grid animate-slide-up grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="card overflow-hidden lg:col-span-8">
            {/* Kartu info mahasiswa */}
            <div className="flex flex-col gap-4 border-b border-outline-variant p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-container font-headline text-title-md text-on-secondary-container">
                    {initials(student.name)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-headline text-title-lg text-on-surface">
                      {student.name} · <span className="font-mono text-mono-md">{student.nim}</span>
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {student.major} · Semester {student.semester} ({student.semesterLabel})
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-md tabular-nums text-primary">
                  {paidCount} dari {student.installments.length} lunas
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={student.installments.length}
                aria-valuenow={paidCount}
                aria-label="Progres pelunasan"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-surface-enter"
                  style={{ width: `${(paidCount / student.installments.length) * 100}%` }}
                />
              </div>
            </div>

            {unpaid.length === 0 ? (
              <EmptyState
                tone="success"
                icon="celebration"
                title="Semua tagihan semester ini sudah lunas 🎉"
                message="Tidak ada cicilan yang perlu dibayar."
              />
            ) : (
              <label className="flex cursor-pointer items-center gap-3 border-b border-outline-variant bg-surface-container-low px-4 py-3 font-label text-label-lg text-on-surface lg:hidden">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="h-4 w-4" />
                Pilih semua yang belum lunas ({unpaid.length})
              </label>
            )}

            {/* Desktop: tabel */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">Daftar cicilan biaya kuliah semester {student.semester}</caption>
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface-variant">
                    <th scope="col" className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        disabled={!unpaid.length}
                        aria-label="Pilih semua yang belum lunas"
                        className="h-4 w-4"
                      />
                    </th>
                    <th scope="col" className="px-3 py-3">No</th>
                    <th scope="col" className="px-3 py-3">Deskripsi</th>
                    <th scope="col" className="px-3 py-3">Jatuh Tempo</th>
                    <th scope="col" className="px-3 py-3 text-right">Jumlah</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-body-md">
                  {student.installments.map((inst, idx) => {
                    const paid = isPaid(inst);
                    const checked = selected.has(inst.id) && !paid;
                    return (
                      <tr
                        key={inst.id}
                        onClick={() => !paid && toggle(inst.id)}
                        className={`${paid ? 'text-on-surface-variant' : 'cursor-pointer hover:bg-surface-container-low'} ${
                          checked ? '!bg-secondary-container/30' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={paid}
                            onChange={() => toggle(inst.id)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Pilih ${inst.desc}`}
                            className="h-4 w-4"
                          />
                        </td>
                        <td className="px-3 py-3 tabular-nums">{idx + 1}</td>
                        <td className="px-3 py-3">
                          <span className={checked ? 'font-medium text-on-surface' : ''}>{inst.desc}</span>
                          <span className="block font-mono text-label-sm text-on-surface-variant">{inst.code}</span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 tabular-nums">{formatDate(inst.dueDate)}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatRupiah(inst.amount)}</td>
                        <td className="px-4 py-3">
                          <PaidBadge paid={paid} short />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile/tablet: card list */}
            <ul className="divide-y divide-outline-variant lg:hidden">
              {student.installments.map((inst, idx) => {
                const paid = isPaid(inst);
                const checked = selected.has(inst.id) && !paid;
                return (
                  <li key={inst.id}>
                    <label
                      className={`flex items-start gap-3 px-4 py-3.5 ${paid ? 'opacity-70' : 'cursor-pointer'} ${
                        checked ? 'bg-secondary-container/30' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={paid}
                        onChange={() => toggle(inst.id)}
                        className="mt-1 h-4 w-4 shrink-0"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="font-label text-label-lg text-on-surface">
                          {idx + 1}. {inst.desc}
                        </span>
                        <span className="font-mono text-label-sm text-on-surface-variant">{inst.code}</span>
                        <span className="text-label-sm text-on-surface-variant">Jatuh tempo {formatDate(inst.dueDate)}</span>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-lg tabular-nums text-on-surface">{formatRupiah(inst.amount)}</span>
                          <PaidBadge paid={paid} short />
                        </div>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Desktop: ringkasan sticky */}
          <aside className="card hidden flex-col gap-4 p-6 lg:sticky lg:top-24 lg:col-span-4 lg:flex">
            <h2 className="font-headline text-title-lg text-on-surface">Ringkasan</h2>
            <div className="flex items-center justify-between">
              <span className="text-body-md text-on-surface-variant">Dipilih</span>
              <span className="font-label text-label-lg tabular-nums text-on-surface">{chosen.length} tagihan</span>
            </div>
            {chosen.length > 0 && (
              <ul className="flex flex-col gap-1.5 text-label-sm text-on-surface-variant">
                {chosen.map((c) => (
                  <li key={c.id} className="flex justify-between gap-3">
                    <span className="truncate">{c.desc}</span>
                    <span className="shrink-0 tabular-nums">{formatRupiah(c.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex items-center justify-between border-t border-outline-variant pt-3">
              <span className="font-title text-title-md text-on-surface">Subtotal</span>
              <span className="font-headline text-headline-md tabular-nums text-primary" aria-live="polite">
                {formatRupiah(total)}
              </span>
            </div>
            {!chosen.length && unpaid.length > 0 && (
              <p className="text-label-sm text-on-surface-variant">Pilih minimal 1 tagihan untuk dibayar.</p>
            )}
            <Button block size="lg" iconRight="chevron_right" disabled={!chosen.length} onClick={pay}>
              {payLabel}
            </Button>
          </aside>

          {unpaid.length > 0 && (
            <MobileActionBar label={`${chosen.length} tagihan dipilih`} value={formatRupiah(total)}>
              <Button disabled={!chosen.length} onClick={pay} iconRight="chevron_right">
                {payLabel}
              </Button>
            </MobileActionBar>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                             TAB: CEK KODE TAGIHAN                          */
/* -------------------------------------------------------------------------- */
function KodeTab({ onPay }) {
  const { state } = useApp();
  const { showToast } = useToast();
  const isPaid = useIsPaid();
  const inputRef = useRef(null);
  const [code, setCode] = useState('');
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const error = validateBillCode(code);

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (error) {
      inputRef.current?.focus();
      return;
    }
    setStatus('loading');
    try {
      setResult(await getInstallmentByCode(code));
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message);
      showToast({ type: 'error', title: 'Kode tagihan tidak terdaftar', message: err.message });
    }
  };

  const paid = result ? isPaid(result.installment) : false;
  const record = result ? state.paidBills.spp[result.installment.id] : null;
  const receiptTrx = record && state.transactions.find((t) => t.id === record.trxId);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Stepper current={status === 'done' ? 1 : 0} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <form onSubmit={submit} noValidate className="card flex flex-col gap-5 p-5 sm:p-6 lg:col-span-5">
          <TextField
            ref={inputRef}
            label="Kode Tagihan"
            value={code}
            onChange={(e) => {
              setCode(digitsOnly(e.target.value).slice(0, 15));
              if (status === 'error') setStatus('idle');
            }}
            onBlur={() => setTouched(true)}
            onClear={() => {
              setCode('');
              setTouched(false);
            }}
            inputMode="numeric"
            placeholder="Contoh: 986248962486438"
            autoComplete="off"
            mono
            error={touched && code ? error : ''}
            valid={!error}
            counter={`${code.length}/15 digit`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Contoh:</span>
            {['986248962486438', '986248962487107'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setCode(s);
                  setTouched(true);
                }}
                className="chip border-outline-variant bg-surface-container-low font-mono text-mono-md text-on-surface-variant hover:bg-surface-container-high"
              >
                {s}
              </button>
            ))}
          </div>
          <Button type="submit" block size="lg" icon="search" loading={status === 'loading'} loadingText="Mengecek…" disabled={!code}>
            Cek Kode Tagihan
          </Button>
          <div className="flex items-start gap-2.5 rounded-md bg-surface-container-low p-3.5">
            <Icon name="info" className="mt-0.5 text-[18px] text-primary" />
            <p className="text-body-md text-on-surface-variant">
              Kode tagihan 15 digit tercantum di portal akademik atau surat tagihan dari bagian keuangan kampus.
            </p>
          </div>
        </form>

        <section aria-live="polite" className="card p-5 sm:p-6 lg:col-span-7">
          {status === 'idle' && (
            <EmptyState icon="receipt_long" title="Masukkan kode tagihan" message="Detail tagihan kuliah akan tampil di sini." />
          )}
          {status === 'loading' && <SkeletonCard rows={5} />}
          {status === 'error' && (
            <EmptyState tone="error" icon="search_off" title="Kode tagihan tidak terdaftar" message={`${errorMsg}. Periksa kembali kode Anda.`} />
          )}
          {status === 'done' && result && (
            <div className="flex animate-slide-up flex-col gap-5">
              {/* Ringkasan satu baris sesuai spesifikasi */}
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-surface-container-low p-3.5 text-body-md text-on-surface">
                <span className="font-mono text-mono-md">{result.installment.code}</span>
                <span className="text-outline">|</span>
                <span className="font-medium">{result.installment.desc}</span>
                <span className="text-outline">|</span>
                <span>Semester {result.student.semester}</span>
                <span className="text-outline">|</span>
                <PaidBadge paid={paid} />
              </p>
              <DetailList
                rows={[
                  ['Mahasiswa', result.student.name],
                  ['NIM', result.student.nim, { mono: true }],
                  ['Program Studi', result.student.major],
                  ['Jenis Tagihan', result.installment.type],
                  ['Jatuh Tempo', formatDate(result.installment.dueDate)],
                ]}
              />
              <div className="flex items-center justify-between border-t border-outline-variant pt-3">
                <span className="font-title text-title-md text-on-surface">Jumlah</span>
                <span className="font-headline text-headline-md tabular-nums text-primary">
                  {formatRupiah(result.installment.amount)}
                </span>
              </div>
              {paid ? (
                <div className="flex flex-col gap-3 rounded-md bg-success-container p-4 text-on-success-container">
                  <p className="flex items-center gap-2 font-title text-title-md">
                    <Icon name="verified" fill /> Tagihan sudah lunas
                  </p>
                  {record?.paidAt && <p className="text-body-md">Dibayar pada {formatDateTime(record.paidAt)}.</p>}
                  {receiptTrx && (
                    <Button as={Link} to={`/riwayat/${receiptTrx.id}`} variant="outline" icon="receipt_long" className="w-fit">
                      Lihat Struk
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  block
                  size="lg"
                  iconRight="chevron_right"
                  onClick={() => onPay(buildSppOrder(result.student, [result.installment]))}
                >
                  Bayar Tagihan
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function BiayaKuliah() {
  useDocumentTitle('Biaya Kuliah / SPP');
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'kode' ? 'kode' : 'nim';
  const [payment, setPayment] = useState(null); // { order, onFinish }
  // key agar form ter-reset setelah transaksi selesai
  const [round, setRound] = useState(0);

  const onPay = useMemo(() => (order, onFinish) => setPayment({ order, onFinish }), []);

  return (
    <>
      {payment && (
        <PaymentFlow
          order={payment.order}
          onBack={() => setPayment(null)}
          backLabel="Kembali ke daftar tagihan"
          doneLabel="Kembali ke Biaya Kuliah"
          onDone={() => {
            payment.onFinish?.();
            setPayment(null);
            setRound((r) => r + 1);
          }}
        />
      )}
      {/* Form tetap ter-mount (disembunyikan) selama pembayaran agar data tidak hilang saat kembali */}
      <div hidden={Boolean(payment)}>
        <SppTabs tab={tab} setParams={setParams} round={round} onPay={onPay} />
      </div>
    </>
  );
}

function SppTabs({ tab, setParams, round, onPay }) {
  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Tabs
        tabs={TABS}
        value={tab}
        onChange={(id) => setParams(id === 'kode' ? { tab: 'kode' } : {}, { replace: true })}
        label="Metode pencarian tagihan kuliah"
        idPrefix="spp-tab"
      />
      <div id="spp-tab-panel" role="tabpanel" aria-labelledby={`spp-tab-${tab}`}>
        <div hidden={tab !== 'nim'}>
          <NimTab key={`nim-${round}`} onPay={onPay} />
        </div>
        <div hidden={tab !== 'kode'}>
          <KodeTab key={`kode-${round}`} onPay={onPay} />
        </div>
      </div>
    </div>
  );
}

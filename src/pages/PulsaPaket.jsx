/**
 * Isi Pulsa & Paket Data.
 * Alur: nomor HP (provider terdeteksi otomatis) → pilih nominal/paket → Periksa Pesanan → PaymentFlow.
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import DetailList from '../components/ui/DetailList';
import Stepper from '../components/ui/Stepper';
import Tabs from '../components/ui/Tabs';
import TextField from '../components/ui/TextField';
import PaymentFlow from '../components/payment/PaymentFlow';
import MobileActionBar from '../components/features/MobileActionBar';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks';
import { dataPackages, providers, PULSA_SERVICE_FEE, pulsaNominals } from '../data/pulsa';
import { formatNumber, formatPhone, formatRupiah } from '../utils/format';
import { detectProvider, getProvider } from '../utils/provider';
import { digitsOnly, phonePrefixWarning, validateCustomNominal, validatePhone } from '../utils/validators';

const PRODUCT_TABS = [
  { id: 'pulsa', label: 'Pulsa', icon: 'smartphone' },
  { id: 'paket', label: 'Paket Data', icon: 'cell_tower' },
];

export default function PulsaPaket() {
  useDocumentTitle('Isi Pulsa & Paket Data');
  const { showToast } = useToast();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'paket' ? 'paket' : 'pulsa';

  const phoneRef = useRef(null);
  const [phone, setPhone] = useState(location.state?.prefill ?? '');
  const [phoneTouched, setPhoneTouched] = useState(Boolean(location.state?.prefill));
  const [providerId, setProviderId] = useState(() => detectProvider(location.state?.prefill ?? ''));
  const [nominal, setNominal] = useState(null);
  const [customMode, setCustomMode] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [customTouched, setCustomTouched] = useState(false);
  const [pkgId, setPkgId] = useState(null);
  const [productError, setProductError] = useState('');
  const [stage, setStage] = useState('form'); // form | preview | pay
  const [order, setOrder] = useState(null);

  const detected = detectProvider(phone);
  const provider = getProvider(providerId);
  const phoneError = validatePhone(phone);
  const prefixWarn = phonePrefixWarning(phone);
  const mismatch = detected && providerId && detected !== providerId;

  // Pilih provider otomatis sesuai prefix nomor
  useEffect(() => {
    if (detected) setProviderId(detected);
  }, [detected]);

  // Reset paket bila provider berganti
  useEffect(() => {
    setPkgId(null);
  }, [providerId]);

  // ----- Produk yang dipilih -----
  const customError = customMode ? validateCustomNominal(customValue) : '';
  const pulsaAmount = customMode ? (customError ? 0 : Number(customValue)) : nominal ?? 0;
  const pkg = providerId && pkgId ? dataPackages[providerId]?.find((p) => p.id === pkgId) : null;
  const product =
    tab === 'pulsa'
      ? pulsaAmount
        ? { label: `Pulsa ${formatNumber(pulsaAmount)}`, price: pulsaAmount, fee: PULSA_SERVICE_FEE }
        : null
      : pkg
        ? { label: pkg.name, price: pkg.price, fee: 0, validity: pkg.validity, quota: pkg.quota }
        : null;
  const total = product ? product.price + product.fee : 0;

  const switchTab = (id) => {
    setParams(id === 'paket' ? { tab: 'paket' } : {}, { replace: true });
    setProductError('');
  };

  /** Validasi semua isian sebelum ke halaman Periksa Pesanan. */
  const next = () => {
    setPhoneTouched(true);
    if (customMode) setCustomTouched(true);
    let msg = '';
    if (phoneError) msg = phoneError;
    else if (!providerId) msg = 'Pilih provider terlebih dahulu';
    else if (!product) msg = tab === 'pulsa' ? (customMode ? customError : 'Pilih nominal pulsa') : 'Pilih paket data';
    if (msg) {
      if (!phoneError && providerId) setProductError(msg);
      showToast({ type: 'warning', title: msg });
      if (phoneError) phoneRef.current?.focus();
      return;
    }
    setProductError('');
    setStage('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toPayment = () => {
    const isPulsa = tab === 'pulsa';
    setOrder({
      category: isPulsa ? 'pulsa' : 'paket',
      title: isPulsa ? `Pulsa ${provider.name} ${formatNumber(product.price)}` : `${product.label} (${provider.name})`,
      customerId: phone,
      customerName: provider.name,
      details: [
        ['Nomor Tujuan', formatPhone(phone), { mono: true }],
        ['Provider', provider.name],
        ['Produk', product.label],
        ...(isPulsa ? [] : [['Kuota', product.quota], ['Masa Aktif', product.validity]]),
      ],
      items: isPulsa
        ? [
            { label: product.label, amount: product.price },
            { label: 'Biaya Layanan', amount: product.fee },
          ]
        : [{ label: product.label, amount: product.price }],
      subtotal: total,
      meta: {},
    });
    setStage('pay');
  };

  const resetAll = () => {
    setOrder(null);
    setStage('form');
    setPhone('');
    setPhoneTouched(false);
    setProviderId(null);
    setNominal(null);
    setCustomMode(false);
    setCustomValue('');
    setPkgId(null);
  };

  if (stage === 'pay' && order) {
    return (
      <PaymentFlow
        order={order}
        onBack={() => setStage('preview')}
        backLabel="Kembali ke pesanan"
        onDone={resetAll}
        doneLabel="Isi pulsa lagi"
      />
    );
  }

  /* ------------------------------ Periksa Pesanan ------------------------------ */
  if (stage === 'preview') {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <Stepper current={1} />
        <section className="card mx-auto flex w-full max-w-lg animate-slide-up flex-col gap-5 p-5 sm:p-6">
          <h2 className="font-headline text-title-lg text-on-surface">Periksa Pesanan</h2>
          <DetailList
            rows={[
              ['Nomor Tujuan', formatPhone(phone), { mono: true }],
              ['Provider', provider.name],
              ['Produk', product.label],
              ...(product.validity ? [['Masa Aktif', product.validity]] : []),
              ['Harga', formatRupiah(product.price)],
              ...(product.fee ? [['Biaya Layanan', formatRupiah(product.fee)]] : []),
            ]}
          />
          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
            <span className="font-title text-title-md text-on-surface">Total</span>
            <span className="font-headline text-headline-md tabular-nums text-primary">{formatRupiah(total)}</span>
          </div>
          <div className="flex items-start gap-2.5 rounded-md bg-warning-container p-3.5 text-on-warning-container">
            <Icon name="warning" className="mt-0.5 text-[18px]" />
            <p className="text-body-md">Pastikan nomor sudah benar. {tab === 'pulsa' ? 'Pulsa' : 'Paket'} yang terkirim tidak dapat dibatalkan.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" icon="chevron_left" onClick={() => setStage('form')}>
              Ubah
            </Button>
            <Button iconRight="chevron_right" onClick={toPayment}>
              Pilih Pembayaran
            </Button>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------------------------- Form ---------------------------------- */
  const packages = providerId ? dataPackages[providerId] ?? [] : [];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <Stepper current={0} />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <section className="card flex flex-col gap-6 p-5 sm:p-6 lg:col-span-8">
          {/* Nomor HP */}
          <TextField
            ref={phoneRef}
            label="Nomor HP"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="Contoh: 081234567890"
            value={phone}
            onChange={(e) => setPhone(digitsOnly(e.target.value).slice(0, 13))}
            onBlur={() => setPhoneTouched(true)}
            onClear={() => {
              setPhone('');
              setPhoneTouched(false);
              phoneRef.current?.focus();
            }}
            mono
            leading={
              <span
                className={`inline-flex min-w-[40px] justify-center rounded px-2 py-0.5 font-label text-label-sm ${
                  provider ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {provider ? provider.short : <Icon name="smartphone" className="text-[16px]" />}
              </span>
            }
            error={phoneTouched && phone ? phoneError : ''}
            warning={prefixWarn}
            valid={!phoneError && Boolean(detected)}
            validText={detected ? `${getProvider(detected).name} terdeteksi` : 'Valid'}
            counter={`${phone.length}/10–13 digit`}
          />

          {/* Provider */}
          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2.5 font-label text-label-lg text-on-surface">Provider</legend>
            <div className="stagger grid grid-cols-3 gap-2.5 sm:grid-cols-6" role="radiogroup" aria-label="Provider">
              {providers.map((p) => {
                const active = providerId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setProviderId(p.id)}
                    className={`relative rounded-md px-2 py-2.5 font-label text-label-md transition-colors duration-state-change ${
                      active
                        ? 'border-2 border-primary bg-primary/[0.08] text-primary'
                        : 'border border-outline-variant text-on-surface-variant hover:border-primary'
                    }`}
                  >
                    {p.name.replace(' Ooredoo', '').replace(' Axiata', '')}
                    {active && <Icon name="check_circle" fill className="absolute -right-1.5 -top-1.5 text-[16px] text-primary" />}
                  </button>
                );
              })}
            </div>
            {mismatch && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-warning-container p-3 text-on-warning-container">
                <span className="inline-flex items-center gap-1.5 text-body-md">
                  <Icon name="warning" className="text-[18px]" />
                  Nomor ini terdeteksi sebagai {getProvider(detected).name}.
                </span>
                <Button size="sm" variant="outline" onClick={() => setProviderId(detected)}>
                  Ganti ke {getProvider(detected).name}
                </Button>
              </div>
            )}
          </fieldset>

          {/* Pulsa / Paket */}
          <div className="flex flex-col gap-4">
            <div className="border-b border-outline-variant pb-3">
              <Tabs tabs={PRODUCT_TABS} value={tab} onChange={switchTab} label="Pilih jenis produk" idPrefix="product-tab" />
            </div>

            <div id="product-tab-panel" role="tabpanel" aria-labelledby={`product-tab-${tab}`}>
              {tab === 'pulsa' ? (
                <div className="flex flex-col gap-4">
                  <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Nominal pulsa">
                    {pulsaNominals.map((n) => {
                      const active = !customMode && nominal === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setNominal(n);
                            setCustomMode(false);
                            setProductError('');
                          }}
                          className={`rounded-lg p-4 text-left transition-colors duration-state-change ${
                            active ? 'border-2 border-primary bg-primary/[0.06]' : 'border border-outline-variant hover:border-primary'
                          }`}
                        >
                          <span className="flex items-center justify-between">
                            <span className="font-title text-title-md tabular-nums text-on-surface">{formatNumber(n)}</span>
                            {active && <Icon name="check_circle" fill className="text-[18px] text-primary" />}
                          </span>
                          <span className={`mt-1 block text-body-md tabular-nums ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
                            {formatRupiah(n + PULSA_SERVICE_FEE)}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={customMode}
                      onClick={() => {
                        setCustomMode(true);
                        setProductError('');
                      }}
                      className={`flex items-center gap-2 rounded-lg p-4 text-left transition-colors duration-state-change ${
                        customMode ? 'border-2 border-primary bg-primary/[0.06]' : 'border border-dashed border-outline hover:border-primary'
                      }`}
                    >
                      <Icon name="edit" className="text-[18px] text-primary" />
                      <span className="font-label text-label-lg text-on-surface">Nominal lain</span>
                    </button>
                  </div>
                  {customMode && (
                    <TextField
                      label="Nominal lain"
                      prefixText="Rp"
                      inputMode="numeric"
                      placeholder="75.000"
                      value={customValue ? formatNumber(customValue) : ''}
                      onChange={(e) => setCustomValue(digitsOnly(e.target.value).slice(0, 7))}
                      onBlur={() => setCustomTouched(true)}
                      error={customTouched ? customError : ''}
                      valid={!customError}
                      validText={`Harga ${formatRupiah(Number(customValue) + PULSA_SERVICE_FEE)}`}
                      hint="Min Rp5.000 · maks Rp1.000.000 · kelipatan Rp1.000"
                      autoFocus
                    />
                  )}
                </div>
              ) : !providerId ? (
                <p className="flex items-center gap-2 rounded-md bg-surface-container-low p-4 text-body-md text-on-surface-variant">
                  <Icon name="info" className="text-[18px] text-primary" />
                  Masukkan nomor HP atau pilih provider untuk melihat paket data.
                </p>
              ) : (
                <div key={providerId} className="stagger flex flex-col gap-3" role="radiogroup" aria-label={`Paket data ${provider.name}`}>
                  {packages.map((p) => {
                    const active = pkgId === p.id;
                    return (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg p-4 transition-colors duration-state-change ${
                          active ? 'border-2 border-primary bg-primary/[0.06]' : 'border border-outline-variant hover:border-primary'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paket"
                            checked={active}
                            onChange={() => {
                              setPkgId(p.id);
                              setProductError('');
                            }}
                            className="h-4 w-4"
                          />
                          <span>
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-title text-title-md text-on-surface">{p.name}</span>
                              {p.popular && (
                                <Badge tone="warning" icon="local_fire_department">
                                  Laris
                                </Badge>
                              )}
                            </span>
                            <span className="text-label-md text-on-surface-variant">
                              Kuota {p.quota} · Masa aktif {p.validity}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 font-label text-label-lg tabular-nums text-primary">{formatRupiah(p.price)}</span>
                      </label>
                    );
                  })}
                </div>
              )}
              {productError && (
                <p role="alert" className="mt-3 inline-flex items-center gap-1.5 font-label text-label-md text-error">
                  <Icon name="error" className="text-[16px]" /> {productError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Ringkasan (desktop sticky) */}
        <aside className="card hidden flex-col gap-4 p-6 lg:sticky lg:top-24 lg:col-span-4 lg:flex">
          <h2 className="font-headline text-title-lg text-on-surface">Ringkasan</h2>
          <DetailList
            rows={[
              ['Nomor', phone ? formatPhone(phone) : '—', { mono: true }],
              ['Provider', provider?.name ?? '—'],
              ['Produk', product?.label ?? '—'],
              ...(product?.fee ? [['Biaya Layanan', formatRupiah(product.fee)]] : []),
            ]}
          />
          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
            <span className="font-title text-title-md text-on-surface">Total</span>
            <span className="font-headline text-headline-md tabular-nums text-primary">{formatRupiah(total)}</span>
          </div>
          <Button block size="lg" iconRight="chevron_right" onClick={next}>
            Lanjut
          </Button>
        </aside>
      </div>

      <MobileActionBar label={product ? `${product.label} · ${provider?.name ?? ''}` : 'Pilih nominal atau paket'} value={formatRupiah(total)}>
        <Button iconRight="chevron_right" onClick={next}>
          Lanjut
        </Button>
      </MobileActionBar>
    </div>
  );
}

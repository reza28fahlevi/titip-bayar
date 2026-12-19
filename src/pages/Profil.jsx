/**
 * Profil (fake login): form masuk, kartu profil, ubah profil, top up saldo,
 * mode gelap, sembunyikan saldo, reset data aplikasi, dan keluar.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import ConfirmModal from '../components/ui/ConfirmModal';
import Modal from '../components/ui/Modal';
import Switch from '../components/ui/Switch';
import TextField from '../components/ui/TextField';
import TopUpModal from '../components/features/TopUpModal';
import { STORAGE_KEY, useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks';
import { delay } from '../services/fakeApi';
import { formatPhone, formatRupiah, initials } from '../utils/format';
import { digitsOnly, validateEmail, validateName, validatePhone } from '../utils/validators';

/** Form profil (dipakai untuk login & ubah profil). */
function ProfileForm({ initial, submitLabel, onSubmit, loading, formId }) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});
  const errors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone),
  };

  const set = (key, sanitize = (v) => v) => (e) => setValues((v) => ({ ...v, [key]: sanitize(e.target.value) }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const submit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true });
    const firstError = Object.keys(errors).find((k) => errors[k]);
    if (firstError) {
      document.getElementById(`${formId}-${firstError}`)?.focus();
      return;
    }
    onSubmit({ name: values.name.trim(), email: values.email.trim(), phone: values.phone });
  };

  return (
    <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <TextField
        id={`${formId}-name`}
        label="Nama Lengkap"
        value={values.name}
        onChange={set('name')}
        onBlur={blur('name')}
        error={touched.name ? errors.name : ''}
        autoComplete="name"
        placeholder="Ahmad Reza Fahlevi"
      />
      <TextField
        id={`${formId}-email`}
        label="Email"
        type="email"
        value={values.email}
        onChange={set('email')}
        onBlur={blur('email')}
        error={touched.email ? errors.email : ''}
        autoComplete="email"
        placeholder="nama@mail.com"
      />
      <TextField
        id={`${formId}-phone`}
        label="Nomor HP"
        type="tel"
        inputMode="numeric"
        value={values.phone}
        onChange={set('phone', (v) => digitsOnly(v).slice(0, 13))}
        onBlur={blur('phone')}
        error={touched.phone ? errors.phone : ''}
        autoComplete="tel-national"
        placeholder="081234567890"
        mono
      />
      {submitLabel && (
        <Button type="submit" block size="lg" loading={loading} loadingText="Memproses…">
          {submitLabel}
        </Button>
      )}
    </form>
  );
}

export default function Profil() {
  useDocumentTitle('Profil');
  const { state, dispatch } = useApp();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { user, settings } = state;

  const [loading, setLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const login = async (data) => {
    setLoading(true);
    await delay(800, 1100);
    dispatch({ type: 'LOGIN', user: data });
    setLoading(false);
    showToast({ type: 'success', title: `Selamat datang, ${data.name.split(' ')[0]}!` });
  };

  const saveProfile = (data) => {
    dispatch({ type: 'UPDATE_PROFILE', user: data });
    setEditOpen(false);
    showToast({ type: 'success', title: 'Profil diperbarui' });
  };

  const resetApp = () => {
    dispatch({ type: 'RESET_APP' });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* abaikan */
    }
    setResetOpen(false);
    showToast({ type: 'success', title: 'Data aplikasi direset', message: 'Riwayat, saldo, dan status tagihan kembali ke awal.' });
    navigate('/');
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    setLogoutOpen(false);
    showToast({ type: 'info', title: 'Anda telah keluar', message: 'Riwayat transaksi tetap tersimpan.' });
  };

  /* ------------------------------ Belum login ------------------------------ */
  if (!user.isLoggedIn) {
    return (
      <div className="mx-auto w-full max-w-md">
        <section className="card flex flex-col gap-5 p-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-primary text-on-primary">
              <Icon name="account_balance_wallet" className="text-[26px]" />
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">Masuk ke TitipBayar</h2>
            <p className="text-body-md text-on-surface-variant">Masuk untuk menyimpan profil Anda.</p>
          </div>
          <ProfileForm
            formId="login"
            initial={{ name: '', email: '', phone: '' }}
            submitLabel="Masuk"
            onSubmit={login}
            loading={loading}
          />
          <p className="text-center text-label-sm text-on-surface-variant">*Login simulasi, tanpa password. Data disimpan di browser.</p>
        </section>
      </div>
    );
  }

  /* ------------------------------ Sudah login ------------------------------ */
  const rowCls =
    'flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors duration-state-change hover:bg-surface-container-low';

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3 lg:gap-6">
      <section className="card flex flex-col items-center gap-4 p-6 text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-primary font-headline text-headline-md text-on-primary">
          {initials(user.name)}
        </span>
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">{user.name}</h2>
          <p className="text-body-md text-on-surface-variant">{user.email}</p>
          <p className="font-mono text-mono-md text-on-surface-variant">{formatPhone(user.phone)}</p>
        </div>
        <div className="flex w-full items-center justify-between gap-3 rounded-md bg-surface-container-low p-4 text-left">
          <div>
            <p className="font-label text-label-md text-on-surface-variant">Saldo TitipBayar</p>
            <p className="font-headline text-title-lg tabular-nums text-on-surface">
              {settings.hideBalance ? 'Rp••••••' : formatRupiah(state.balance)}
            </p>
          </div>
          <Button size="sm" icon="add" onClick={() => setTopUpOpen(true)}>
            Top Up
          </Button>
        </div>
      </section>

      <section className="card overflow-hidden lg:col-span-2" aria-labelledby="settings-title">
        <div className="border-b border-outline-variant px-5 py-4">
          <h2 id="settings-title" className="font-headline text-title-lg text-on-surface">
            Pengaturan Akun & Aplikasi
          </h2>
        </div>
        <ul className="stagger divide-y divide-outline-variant">
          <li>
            <button type="button" className={rowCls} onClick={() => setEditOpen(true)}>
              <span className="flex items-center gap-3 font-label text-label-lg text-on-surface">
                <Icon name="edit" className="text-on-surface-variant" /> Ubah Profil
              </span>
              <Icon name="chevron_right" className="text-on-surface-variant" />
            </button>
          </li>
          <li className="flex items-center justify-between gap-3 px-5 py-4">
            <label htmlFor="dark-switch" className="flex items-center gap-3 font-label text-label-lg text-on-surface">
              <Icon name="dark_mode" className="text-on-surface-variant" /> Mode Gelap
            </label>
            <Switch id="dark-switch" checked={theme === 'dark'} onChange={(v) => setTheme(v ? 'dark' : 'light')} label="Mode gelap" />
          </li>
          <li className="flex items-center justify-between gap-3 px-5 py-4">
            <label htmlFor="hide-switch" className="flex items-center gap-3 font-label text-label-lg text-on-surface">
              <Icon name="visibility_off" className="text-on-surface-variant" /> Sembunyikan saldo di Beranda
            </label>
            <Switch
              id="hide-switch"
              checked={settings.hideBalance}
              onChange={(v) => dispatch({ type: 'SET_SETTING', key: 'hideBalance', value: v })}
              label="Sembunyikan saldo"
            />
          </li>
          <li>
            <Link to="/bantuan" className={rowCls}>
              <span className="flex items-center gap-3 font-label text-label-lg text-on-surface">
                <Icon name="help" className="text-on-surface-variant" /> Bantuan & FAQ
              </span>
              <Icon name="chevron_right" className="text-on-surface-variant" />
            </Link>
          </li>
          <li>
            <button type="button" className={rowCls} onClick={() => setResetOpen(true)}>
              <span className="flex items-center gap-3 font-label text-label-lg text-error">
                <Icon name="restart_alt" /> Reset Data Aplikasi
              </span>
              <Icon name="chevron_right" className="text-on-surface-variant" />
            </button>
          </li>
          <li>
            <button type="button" className={rowCls} onClick={() => setLogoutOpen(true)}>
              <span className="flex items-center gap-3 font-label text-label-lg text-on-surface">
                <Icon name="logout" className="text-on-surface-variant" /> Keluar
              </span>
              <Icon name="chevron_right" className="text-on-surface-variant" />
            </button>
          </li>
        </ul>
      </section>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Ubah Profil"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="edit-profile">
              Simpan
            </Button>
          </>
        }
      >
        <ProfileForm formId="edit-profile" initial={{ name: user.name, email: user.email, phone: user.phone }} onSubmit={saveProfile} />
      </Modal>

      <TopUpModal open={topUpOpen} onClose={() => setTopUpOpen(false)} />

      <ConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetApp}
        title="Reset data aplikasi?"
        message="Semua riwayat transaksi, saldo, profil, dan status tagihan akan dikembalikan ke data awal."
        icon="restart_alt"
        danger
        confirmLabel="Reset Data"
      />
      <ConfirmModal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={logout}
        title="Keluar dari akun?"
        message="Riwayat transaksi tetap tersimpan di perangkat ini."
        icon="logout"
        confirmLabel="Keluar"
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import { IconButton } from '../ui/Button';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { initials } from '../../utils/format';
import { isSubPage, pageTitle } from './nav';

/** Dropdown menu akun (Profil, Bantuan, Masuk/Keluar). Tutup dengan Esc / klik di luar. */
function AccountMenu() {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { user } = state;
  const firstName = user.isLoggedIn ? user.name.split(' ')[0] : 'Tamu';

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const itemCls =
    'flex w-full items-center gap-3 px-4 py-2.5 text-left font-label text-label-lg text-on-surface hover:bg-surface-container-low';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu akun ${firstName}`}
        onClick={() => setOpen((o) => !o)}
        className="group/acc inline-flex items-center gap-2 rounded-full border border-outline-variant/70 bg-surface-container-lowest/70 py-1 pl-1 pr-1 text-on-surface hover:bg-surface-container-high sm:pr-3"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 font-label transition-transform duration-300 group-hover/acc:rotate-[-8deg] group-hover/acc:scale-110 text-label-md font-bold text-white">
          {user.isLoggedIn ? initials(user.name) : <Icon name="person" className="text-[18px]" />}
        </span>
        <span className="hidden font-label text-label-lg sm:inline">{firstName}</span>
        <Icon name="expand_more" className={`hidden text-[18px] text-on-surface-variant transition-transform duration-200 sm:inline-block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-40 w-56 animate-scale-in overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest py-1.5 shadow-float"
        >
          <div className="border-b border-outline-variant px-4 pb-2.5 pt-1.5">
            <p className="font-label text-label-lg text-on-surface">{user.isLoggedIn ? user.name : 'Belum masuk'}</p>
            <p className="truncate text-label-sm text-on-surface-variant">
              {user.isLoggedIn ? user.email : 'Masuk untuk menyimpan profil'}
            </p>
          </div>
          <Link role="menuitem" to="/profil" className={itemCls} onClick={() => setOpen(false)}>
            <Icon name="person" className="text-[20px] text-on-surface-variant" /> Profil
          </Link>
          <Link role="menuitem" to="/bantuan" className={itemCls} onClick={() => setOpen(false)}>
            <Icon name="help" className="text-[20px] text-on-surface-variant" /> Bantuan & FAQ
          </Link>
          <Link role="menuitem" to="/riwayat" className={itemCls} onClick={() => setOpen(false)}>
            <Icon name="history" className="text-[20px] text-on-surface-variant" /> Riwayat Transaksi
          </Link>
        </div>
      )}
    </div>
  );
}

/** Header sticky: judul halaman (atau sapaan di Beranda), tombol tema, menu akun. */
export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { state } = useApp();
  const { theme, toggleTheme } = useTheme();
  const isHome = pathname === '/';
  const sub = isSubPage(pathname);
  const title = pageTitle(pathname);
  const firstName = state.user.isLoggedIn ? state.user.name.split(' ')[0] : 'Tamu';

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));

  return (
    <header className="no-print glass sticky top-0 z-20 border-b border-outline-variant/60 px-4 py-3 sm:px-6 sm:py-3.5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {sub && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Kembali"
              className="-ml-2 inline-flex h-10 w-10 shrink-0 animate-slide-in-left items-center justify-center rounded-full text-on-surface transition-transform hover:bg-surface-container-high active:-translate-x-0.5 lg:hidden"
            >
              <Icon name="arrow_back" />
            </button>
          )}
          {/* Logo kecil di mobile pada halaman utama */}
          {!sub && (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-brand text-white shadow-brand lg:hidden">
              <Icon name="account_balance_wallet" fill className="text-[19px]" />
            </span>
          )}
          {isHome ? (
            <h1 className="flex items-center gap-2 truncate font-headline text-title-lg font-extrabold tracking-tight text-on-surface sm:text-headline-md">
              Hai, {firstName}
              <span className="inline-block origin-[70%_80%] animate-wave" aria-hidden="true">👋</span>
            </h1>
          ) : (
            <h1 className="truncate font-headline text-title-lg font-extrabold tracking-tight text-on-surface sm:text-headline-md"><span key={title} className="inline-block animate-slide-in-right">{title}</span></h1>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <IconButton
            icon={theme === 'dark' ? 'light_mode' : 'dark_mode'}
            label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            onClick={toggleTheme}
          />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

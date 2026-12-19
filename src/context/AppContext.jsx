/**
 * State global aplikasi (Context API + useReducer).
 *
 * Isi state:
 *  - user          : profil (fake login)
 *  - balance       : saldo simulasi
 *  - transactions  : riwayat transaksi (terbaru di depan)
 *  - paidBills     : tagihan yang sudah dibayar lewat aplikasi { kategori: { id: { paidAt, trxId } } }
 *  - settings      : preferensi (sembunyikan saldo)
 *
 * State otomatis disimpan ke localStorage setiap kali berubah, dan dimuat
 * kembali (hydrate) saat aplikasi dibuka.
 */
import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { useToast } from './ToastContext';

export const STORAGE_KEY = 'titipbayar:state';
const STATE_VERSION = 1;

export const initialState = {
  version: STATE_VERSION,
  user: {
    name: 'Ahmad Reza Fahlevi',
    email: 'reza@mail.com',
    phone: '081234567890',
    isLoggedIn: true,
  },
  balance: 5000000,
  transactions: [],
  paidBills: { pln: {}, pdam: {}, internet: {}, seminar: {}, spp: {} },
  settings: { hideBalance: false },
};

/** Akun bawaan versi lama; jika masih tersimpan apa adanya, diganti ke akun bawaan baru. */
const LEGACY_DEFAULT_USER = { name: 'Budi Santoso', email: 'budi@mail.com' };

function migrateUser(user = {}) {
  const isLegacyDefault = user.name === LEGACY_DEFAULT_USER.name && user.email === LEGACY_DEFAULT_USER.email;
  return isLegacyDefault
    ? { ...user, name: initialState.user.name, email: initialState.user.email }
    : user;
}

/** Membaca state dari localStorage. Jika rusak, kembali ke state awal. */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: initialState, corrupted: false };
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.transactions)) throw new Error('invalid');
    return {
      corrupted: false,
      state: {
        ...initialState,
        ...saved,
        version: STATE_VERSION,
        user: { ...initialState.user, ...migrateUser(saved.user) },
        paidBills: { ...initialState.paidBills, ...saved.paidBills },
        settings: { ...initialState.settings, ...saved.settings },
      },
    };
  } catch {
    return { state: initialState, corrupted: true };
  }
}

/** Tandai tagihan yang ikut dibayar oleh transaksi sebagai lunas. */
function markPaid(paidBills, trx, paidAt) {
  const meta = trx.meta ?? {};
  const record = { paidAt, trxId: trx.id };
  if (trx.category === 'spp' && Array.isArray(meta.sppIds)) {
    const spp = { ...paidBills.spp };
    meta.sppIds.forEach((id) => {
      spp[id] = record;
    });
    return { ...paidBills, spp };
  }
  if (meta.billKey && paidBills[trx.category]) {
    return { ...paidBills, [trx.category]: { ...paidBills[trx.category], [meta.billKey]: record } };
  }
  return paidBills;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.trx, ...state.transactions] };

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
      };

    case 'REMOVE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };

    // Pembayaran sukses: ubah status, tandai tagihan lunas, potong saldo bila bayar pakai saldo
    case 'COMPLETE_TRANSACTION': {
      const trx = state.transactions.find((t) => t.id === action.id);
      if (!trx || trx.status === 'success') return state;
      const paidAt = action.paidAt ?? new Date().toISOString();
      return {
        ...state,
        balance: trx.paymentMethod === 'saldo' ? state.balance - trx.total : state.balance,
        paidBills: markPaid(state.paidBills, trx, paidAt),
        transactions: state.transactions.map((t) => (t.id === trx.id ? { ...t, status: 'success', paidAt } : t)),
      };
    }

    // Transaksi menunggu yang lewat batas waktu → kedaluwarsa
    case 'EXPIRE_OVERDUE': {
      const now = Date.now();
      let changed = false;
      const transactions = state.transactions.map((t) => {
        if (t.status === 'pending' && t.paymentInfo?.expiresAt && new Date(t.paymentInfo.expiresAt).getTime() <= now) {
          changed = true;
          return { ...t, status: 'expired' };
        }
        return t;
      });
      return changed ? { ...state, transactions } : state;
    }

    case 'CLEAR_HISTORY':
      return { ...state, transactions: [] };

    case 'TOP_UP':
      return { ...state, balance: state.balance + action.amount };

    case 'LOGIN':
      return { ...state, user: { ...state.user, ...action.user, isLoggedIn: true } };

    case 'LOGOUT':
      return { ...state, user: { ...state.user, isLoggedIn: false } };

    case 'UPDATE_PROFILE':
      return { ...state, user: { ...state.user, ...action.user } };

    case 'SET_SETTING':
      return { ...state, settings: { ...state.settings, [action.key]: action.value } };

    case 'RESET_APP':
      return initialState;

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const loaded = useRef(null);
  if (loaded.current === null) loaded.current = loadState();

  const [state, dispatch] = useReducer(reducer, loaded.current.state);
  const { showToast } = useToast();

  // Peringatan bila data localStorage rusak
  useEffect(() => {
    if (loaded.current.corrupted) {
      showToast({
        type: 'warning',
        title: 'Data lokal tidak dapat dibaca',
        message: 'Aplikasi dikembalikan ke data awal.',
      });
    }
  }, [showToast]);

  // Persist ke localStorage setiap kali state berubah
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast({ type: 'error', title: 'Gagal menyimpan data', message: 'Penyimpanan browser penuh atau diblokir.' });
    }
  }, [state, showToast]);

  // Periksa transaksi yang kedaluwarsa saat dibuka dan setiap 10 detik
  useEffect(() => {
    dispatch({ type: 'EXPIRE_OVERDUE' });
    const timer = setInterval(() => dispatch({ type: 'EXPIRE_OVERDUE' }), 10000);
    return () => clearInterval(timer);
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam <AppProvider>');
  return ctx;
}

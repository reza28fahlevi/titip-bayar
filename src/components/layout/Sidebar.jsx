import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/format';
import { MAIN_NAV, SECONDARY_NAV } from './nav';

function SideLink({ item }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `group/side flex items-center gap-3 rounded-md px-3 py-2.5 font-label text-label-lg transition-all duration-state-change ${
          isActive
            ? 'bg-brand font-semibold text-white shadow-brand'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span className={`inline-flex transition-transform duration-300 ${isActive ? 'animate-pop-in' : 'group-hover/side:translate-x-0.5 group-hover/side:scale-110'}`}>
            <Icon name={item.icon} fill={isActive} />
          </span>
          <span className="transition-transform duration-300 group-hover/side:translate-x-0.5">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

/** Sidebar tetap 240px untuk desktop (≥1024px). */
export default function Sidebar() {
  const { state } = useApp();
  const hidden = state.settings.hideBalance;

  return (
    <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-outline-variant/70 bg-surface-container-lowest/70 p-4 backdrop-blur-xl lg:flex">
      <div className="flex flex-col gap-6">
        <NavLink to="/" className="flex items-center gap-3 px-2 pt-1" aria-label="TitipBayar, ke Beranda">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] bg-brand text-white shadow-brand">
            <Icon name="account_balance_wallet" fill />
          </span>
          <span className="font-headline text-title-lg font-extrabold tracking-tight text-on-surface">
            Titip<span className="text-brand">Bayar</span>
          </span>
        </NavLink>

        <nav aria-label="Menu utama">
          <ul className="flex flex-col gap-1">
            {MAIN_NAV.map((item) => (
              <li key={item.to}>
                <SideLink item={item} />
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-2 px-3 font-label text-label-sm uppercase tracking-wider text-on-surface-variant/80">Lainnya</p>

        <nav aria-label="Pengaturan dan bantuan">
          <ul className="flex flex-col gap-1">
            {SECONDARY_NAV.map((item) => (
              <li key={item.to}>
                <SideLink item={item} />
              </li>
            ))}
          </ul>
        </nav>
        </div>
      </div>

      <div className="relative mt-6 overflow-hidden rounded-lg bg-brand-animated p-4 text-white shadow-brand">
        <span aria-hidden="true" className="absolute -right-6 -top-8 h-24 w-24 animate-blob rounded-full bg-white/15 blur-sm" />
        <span aria-hidden="true" className="absolute -bottom-10 right-8 h-20 w-20 rounded-full bg-cyan-300/30 blur-md" />
        <p className="relative flex items-center gap-1.5 font-label text-label-md text-white/80">
          <Icon name="account_balance_wallet" className="text-[16px]" /> Saldo TitipBayar
        </p>
        <p className="relative mt-1 font-title text-title-md font-bold tabular-nums">
          {hidden ? 'Rp••••••' : formatRupiah(state.balance)}
        </p>
      </div>
    </aside>
  );
}

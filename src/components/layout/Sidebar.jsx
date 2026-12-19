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
        `flex items-center gap-3 rounded-md border-l-4 px-3 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
          isActive
            ? 'border-primary bg-secondary-container text-on-secondary-container'
            : 'border-transparent text-on-surface-variant hover:bg-surface-container'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon name={item.icon} fill={isActive} />
          <span>{item.label}</span>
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
    <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-outline-variant bg-surface-container-low p-4 lg:flex">
      <div className="flex flex-col gap-6">
        <NavLink to="/" className="flex items-center gap-3 px-2 pt-1" aria-label="TitipBayar, ke Beranda">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
            <Icon name="account_balance_wallet" />
          </span>
          <span className="font-headline text-title-lg text-on-surface">TitipBayar</span>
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

        <hr className="border-outline-variant" />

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

      <div className="mt-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-3.5 shadow-sm">
        <p className="font-label text-label-md text-on-surface-variant">Saldo</p>
        <p className="mt-0.5 font-title text-title-md tabular-nums text-on-surface">
          {hidden ? 'Rp••••••' : formatRupiah(state.balance)}
        </p>
      </div>
    </aside>
  );
}

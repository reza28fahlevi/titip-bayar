import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';
import { MAIN_NAV } from './nav';

/** Navigasi bawah untuk mobile & tablet (<1024px), gaya Material 3 navigation bar. */
export default function BottomNav() {
  return (
    <nav
      aria-label="Menu utama"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface-container-low/95 backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {MAIN_NAV.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-center gap-0.5 font-label text-label-sm ${
                  isActive ? 'text-on-surface' : 'text-on-surface-variant'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-state-change ${
                      isActive ? 'bg-secondary-container text-on-secondary-container' : ''
                    }`}
                  >
                    <Icon name={item.icon} fill={isActive} className="text-[22px]" />
                  </span>
                  <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

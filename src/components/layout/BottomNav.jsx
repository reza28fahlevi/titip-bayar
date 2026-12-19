import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';
import { MAIN_NAV } from './nav';

/** Navigasi bawah untuk mobile & tablet (<1024px), gaya Material 3 navigation bar. */
export default function BottomNav() {
  return (
    <nav
      aria-label="Menu utama"
      className="no-print glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-xl rounded-xl border border-outline-variant/70 shadow-float lg:hidden"
    >
      <ul className="grid h-16 grid-cols-5 px-1">
        {MAIN_NAV.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group/nav flex h-full flex-col items-center justify-center gap-0.5 font-label text-label-sm transition-colors ${
                  isActive ? 'text-primary' : 'text-on-surface-variant'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    key={isActive ? 'on' : 'off'}
                    className={`inline-flex h-8 w-12 items-center justify-center rounded-full transition-all duration-state-change ${
                      isActive ? 'animate-pop-in bg-brand text-white shadow-brand' : 'group-active/nav:scale-90'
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

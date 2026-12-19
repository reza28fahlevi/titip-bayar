import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import BottomNav from './BottomNav';

/**
 * Kerangka aplikasi:
 * - Desktop (≥1024px): Sidebar kiri 240px + header sticky + konten max-w-6xl
 * - Mobile/tablet: header + konten 1 kolom + bottom navigation
 */
export default function Layout() {
  const { pathname } = useLocation();

  // Gulir ke atas setiap pindah halaman
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Lewati ke konten utama
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 px-4 pb-28 pt-5 outline-none sm:px-6 lg:p-6">
          <div key={pathname.split('/')[1]} className="mx-auto max-w-6xl animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

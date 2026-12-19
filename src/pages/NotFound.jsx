import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Button from '../components/ui/Button';
import { useDocumentTitle } from '../hooks';

/** Halaman 404 untuk route yang tidak dikenal. */
export default function NotFound() {
  useDocumentTitle('Halaman tidak ditemukan');
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <section className="card flex w-full max-w-md flex-col items-center gap-4 p-8 text-center">
        <span className="inline-flex h-20 w-20 animate-float items-center justify-center rounded-[26px] bg-brand text-white shadow-brand-lg">
          <Icon name="explore_off" fill className="text-[38px]" />
        </span>
        <p className="font-display text-[64px] leading-none font-extrabold tracking-tight tabular-nums text-brand">404</p>
        <h2 className="font-headline text-headline-md text-on-surface">Halaman tidak ditemukan</h2>
        <p className="text-body-md text-on-surface-variant">
          Sepertinya kamu tersesat. Halaman yang dicari tidak tersedia atau sudah dipindahkan.
        </p>
        <Button as={Link} to="/" size="lg" icon="home" className="mt-2">
          Kembali ke Beranda
        </Button>
      </section>
    </div>
  );
}

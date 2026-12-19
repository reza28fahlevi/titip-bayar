import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import BayarTagihan from './pages/BayarTagihan';
import BiayaKuliah from './pages/BiayaKuliah';
import PulsaPaket from './pages/PulsaPaket';
import Riwayat from './pages/Riwayat';
import DetailTransaksi from './pages/DetailTransaksi';
import Profil from './pages/Profil';
import Bantuan from './pages/Bantuan';
import NotFound from './pages/NotFound';

/** Definisi route SPA. Semua halaman dibungkus Layout (sidebar/header/bottom nav). */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="tagihan" element={<Navigate to="/tagihan/pln" replace />} />
        <Route path="tagihan/:kategori" element={<BayarTagihan />} />
        <Route path="kuliah" element={<BiayaKuliah />} />
        <Route path="pulsa" element={<PulsaPaket />} />
        <Route path="riwayat" element={<Riwayat />} />
        <Route path="riwayat/:id" element={<DetailTransaksi />} />
        <Route path="profil" element={<Profil />} />
        <Route path="bantuan" element={<Bantuan />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

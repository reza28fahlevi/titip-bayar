/**
 * Data simulasi Pulsa & Paket Data.
 * `prefixes` dipakai untuk mendeteksi provider secara otomatis dari 4 digit awal nomor HP.
 */
export const providers = [
  {
    id: 'telkomsel',
    name: 'Telkomsel',
    short: 'Tsel',
    prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'],
  },
  { id: 'xl', name: 'XL Axiata', short: 'XL', prefixes: ['0817', '0818', '0819', '0859', '0877', '0878'] },
  {
    id: 'indosat',
    name: 'Indosat Ooredoo',
    short: 'IM3',
    prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'],
  },
  { id: 'tri', name: 'Tri (3)', short: 'Tri', prefixes: ['0895', '0896', '0897', '0898', '0899'] },
  {
    id: 'smartfren',
    name: 'Smartfren',
    short: 'SF',
    prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'],
  },
  { id: 'axis', name: 'Axis', short: 'Axis', prefixes: ['0831', '0832', '0833', '0838'] },
];

/** Nominal pulsa yang tersedia. Harga jual = nominal + PULSA_SERVICE_FEE. */
export const pulsaNominals = [10000, 25000, 50000, 100000, 200000];
export const PULSA_SERVICE_FEE = 1500;
export const CUSTOM_PULSA = { min: 5000, max: 1000000, step: 1000 };

/** Paket data populer per provider. */
export const dataPackages = {
  telkomsel: [
    { id: 'tsel-1', name: 'Internet 5 GB', quota: '5 GB', validity: '30 hari', price: 35000 },
    { id: 'tsel-2', name: 'Internet 12 GB', quota: '12 GB', validity: '30 hari', price: 65000, popular: true },
    { id: 'tsel-3', name: 'Combo 25 GB + Nelpon', quota: '25 GB', validity: '30 hari', price: 100000 },
    { id: 'tsel-4', name: 'Harian 1 GB', quota: '1 GB', validity: '1 hari', price: 7000 },
  ],
  xl: [
    { id: 'xl-1', name: 'Xtra Combo 6 GB', quota: '6 GB', validity: '30 hari', price: 40000 },
    { id: 'xl-2', name: 'Xtra Combo 15 GB', quota: '15 GB', validity: '30 hari', price: 70000, popular: true },
    { id: 'xl-3', name: 'Xtra Combo 30 GB', quota: '30 GB', validity: '30 hari', price: 110000 },
  ],
  indosat: [
    { id: 'im3-1', name: 'Freedom 7 GB', quota: '7 GB', validity: '30 hari', price: 38000 },
    { id: 'im3-2', name: 'Freedom 18 GB', quota: '18 GB', validity: '30 hari', price: 68000, popular: true },
    { id: 'im3-3', name: 'Freedom Unlimited', quota: 'Unlimited', validity: '30 hari', price: 120000 },
  ],
  tri: [
    { id: 'tri-1', name: 'AlwaysOn 6 GB', quota: '6 GB', validity: '30 hari', price: 30000 },
    { id: 'tri-2', name: 'Happy 20 GB', quota: '20 GB', validity: '30 hari', price: 60000, popular: true },
    { id: 'tri-3', name: 'Happy 42 GB', quota: '42 GB', validity: '30 hari', price: 95000 },
  ],
  smartfren: [
    { id: 'sf-1', name: 'Unlimited Nonstop 6 GB', quota: '6 GB', validity: '28 hari', price: 32000 },
    { id: 'sf-2', name: 'Kuota 30 GB', quota: '30 GB', validity: '30 hari', price: 75000, popular: true },
    { id: 'sf-3', name: 'Kuota 60 GB', quota: '60 GB', validity: '30 hari', price: 120000 },
  ],
  axis: [
    { id: 'axis-1', name: 'Bronet 4 GB', quota: '4 GB', validity: '30 hari', price: 25000 },
    { id: 'axis-2', name: 'Bronet 12 GB', quota: '12 GB', validity: '30 hari', price: 55000, popular: true },
    { id: 'axis-3', name: 'Owsem 24 GB', quota: '24 GB', validity: '30 hari', price: 85000 },
  ],
};

/**
 * Menyusun isi struk dari objek transaksi. Dipakai oleh komponen <Receipt>
 * (tampilan + cetak) dan generator PDF (jsPDF) agar isinya selalu sama.
 */
import { formatDateTime, formatRupiah, groupDigits } from './format';
import { getCategory } from './categories';
import { methodLabel, STATUS } from './payment';

export function buildReceipt(trx) {
  const info = trx.paymentInfo ?? {};
  const header = [
    ['No. Transaksi', trx.id, { mono: true }],
    ['Tanggal', formatDateTime(trx.paidAt ?? trx.createdAt)],
    ['Layanan', trx.title || getCategory(trx.category).title],
    ...(trx.details ?? []),
    ['Metode', methodLabel(trx)],
  ];
  if (trx.paymentMethod === 'va' && info.vaNumber) header.push(['No. VA', groupDigits(info.vaNumber), { mono: true }]);
  if (trx.paymentMethod === 'teller' && info.payCode) header.push(['Kode Bayar', info.payCode, { mono: true }]);
  if (trx.paymentMethod === 'qris' && info.nmid) header.push(['NMID', info.nmid, { mono: true }]);

  const items = [
    ...(trx.items ?? []).map((it) => [it.label, formatRupiah(it.amount), { danger: it.danger }]),
    ['Biaya Admin', formatRupiah(trx.adminFee)],
  ];

  return {
    header,
    items,
    total: formatRupiah(trx.total),
    status: STATUS[trx.status] ?? STATUS.pending,
  };
}

/** Membuat & mengunduh struk PDF memakai jsPDF (dimuat saat dibutuhkan saja). */
export async function downloadReceiptPdf(trx) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: [90, 200] });
  const { header, items, total, status } = buildReceipt(trx);
  const W = 90;
  const M = 7;
  let y = 10;

  // Kop struk
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, W, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TitipBayar', M, 11);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('BUKTI PEMBAYARAN', W - M, 11, { align: 'right' });

  y = 27;
  doc.setTextColor(22, 101, 52);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(trx.status === 'success' ? 'Pembayaran Berhasil' : `Status: ${status.label}`, W / 2, y, { align: 'center' });
  y += 7;
  doc.setTextColor(24, 28, 28);
  doc.setFontSize(16);
  doc.text(total, W / 2, y, { align: 'center' });
  y += 6;

  const dashed = () => {
    doc.setDrawColor(190, 201, 200);
    doc.setLineDashPattern([1, 1], 0);
    doc.line(M, y, W - M, y);
    doc.setLineDashPattern([], 0);
    y += 5;
  };

  const row = (label, value, bold = false) => {
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(62, 73, 72);
    doc.text(String(label), M, y);
    doc.setTextColor(24, 28, 28);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(String(value ?? '-'), 46);
    doc.text(lines, W - M, y, { align: 'right' });
    y += 4.6 * lines.length;
  };

  dashed();
  header.forEach(([l, v]) => row(l, v));
  y += 1;
  dashed();
  items.forEach(([l, v]) => row(l, v));
  y += 1;
  doc.setDrawColor(190, 201, 200);
  doc.line(M, y - 2, W - M, y - 2);
  y += 3;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL', M, y);
  doc.setTextColor(15, 118, 110);
  doc.text(total, W - M, y, { align: 'right' });
  y += 8;
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(22, 101, 52);
  doc.text(trx.status === 'success' ? 'LUNAS' : status.label.toUpperCase(), M, y);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(110, 121, 121);
  doc.text('*Transaksi simulasi, bukan bukti pembayaran sah', W - M, y, { align: 'right' });

  doc.save(`struk-${trx.id}.pdf`);
}

/** Teks ringkas struk untuk fitur "Bagikan". */
export function receiptText(trx) {
  const { header, total, status } = buildReceipt(trx);
  return [
    'TitipBayar — Bukti Pembayaran',
    ...header.map(([l, v]) => `${l}: ${v}`),
    `Total: ${total}`,
    `Status: ${status.label}`,
    '(Transaksi simulasi)',
  ].join('\n');
}

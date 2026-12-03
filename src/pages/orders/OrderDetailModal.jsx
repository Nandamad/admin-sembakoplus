import { useMemo, useState } from 'react'
import StatusBadge from '../../components/StatusBadge.jsx'
import { ORDER_STATUS_META, formatOrderDate, formatRupiah } from './ordersData.js'
import './OrderDetailModal.css'

const STATUS_OPTIONS = [
  { value: 'created', label: 'Menunggu Proses' },
  { value: 'processing', label: 'Sedang Diproses / Packing' },
  { value: 'delivering', label: 'Sedang Diantar' },
  { value: 'arrived', label: 'Tiba di Tujuan' },
  { value: 'completed', label: 'Selesai' },
  { value: 'failed_delivery', label: 'Pengantaran Gagal' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

function OrderDetailModal({
  order,
  couriers,
  courierId,
  onCourierChange,
  onClose,
  onDispatch,
  onStatusUpdate,
  onConfirmPayment,
  onUploadProof,
  onRefund,
  onVerifyInvoice,
  onPrint,
  canDispatch,
  busy = false,
}) {
  const [nextStatus, setNextStatus] = useState(order.order_status || 'processing')
  const [statusNote, setStatusNote] = useState('')
  const [verifyResult, setVerifyResult] = useState(null)
  const [proofFile, setProofFile] = useState(null)
  const [proofRecipient, setProofRecipient] = useState(order.recipient_name || '')
  const [proofNotes, setProofNotes] = useState('')
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')
  const [restoreStock, setRestoreStock] = useState(true)

  const items = useMemo(() => order.items ?? [], [order.items])
  const subtotal = useMemo(
    () => items.reduce((total, item) => total + Number(item.line_total ?? item.unit_price * item.quantity), 0),
    [items],
  )

  const statusMeta = ORDER_STATUS_META[order.order_status] || {
    label: order.order_status,
    tone: 'neutral',
  }
  const activeAssignment =
    (order.courier_assignments ?? []).find((item) => !['completed', 'failed', 'cancelled'].includes(item.status)) ??
    (order.courier_assignments ?? [])[0] ??
    order.courier_assignment ??
    null
  const hasActiveAssignment = (order.courier_assignments ?? []).some(
    (item) => !['completed', 'failed', 'cancelled'].includes(item.status),
  ) || Boolean(
    order.courier_assignment &&
    !['completed', 'failed', 'cancelled'].includes(order.courier_assignment.status),
  )
  const proofUrl = (order.courier_assignments ?? []).find((item) => item.proof_photo_url)?.proof_photo_url
  const totalDiscount =
    Number(order.product_discount_total || 0) +
    Number(order.voucher_discount_total || 0) +
    Number(order.coin_discount_total || 0) +
    Number(order.shipping_discount || 0)

  async function handleCheckInvoice() {
    if (!order.invoice_number || !onVerifyInvoice) return
    const res = await onVerifyInvoice(order.invoice_number)
    setVerifyResult(res)
  }

  return (
    <div
      className="order-detail__backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="order-detail-title"
        aria-modal="true"
        className="order-detail"
        role="dialog"
      >
        <header className="order-detail__header">
          <div>
            <div className="order-detail__title-row">
              <h2 id="order-detail-title">Rincian Pesanan #{order.order_number}</h2>
              <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
            </div>
            <p>
              Waktu Pesanan: {formatOrderDate(order.placed_at)} <span aria-hidden="true">•</span>{' '}
              Metode: {(order.payment?.payment_method || 'qris').toUpperCase()} (
              {order.payment_status === 'paid' ? 'Lunas' : 'Belum Dibayar'})
            </p>
          </div>
        </header>

        <div className="order-detail__content">
          <section className="order-detail__recipient">
            <strong>
              Penerima: {order.recipient_name} ({order.recipient_phone})
            </strong>
            <span>Alamat: {order.address_snapshot}</span>
            {order.delivery_schedule?.delivery_date && (
              <span>
                Jadwal: {order.delivery_schedule.delivery_date} • {order.delivery_schedule.start_time}–
                {order.delivery_schedule.end_time} WIB
              </span>
            )}
            {order.notes && (
              <p>
                <strong>Catatan Pembeli:</strong> {order.notes}
              </p>
            )}
            {order.invoice_number && (
              <p style={{ marginTop: 6 }}>
                <strong>Invoice:</strong> {order.invoice_number}{' '}
                <button
                  className="order-detail__button order-detail__button--print"
                  onClick={handleCheckInvoice}
                  style={{ padding: '3px 8px', fontSize: 10, marginLeft: 6 }}
                  type="button"
                >
                  Verifikasi Invoice
                </button>
                {verifyResult && (
                  <small style={{ display: 'block', marginTop: 4, color: '#166534' }}>
                    {verifyResult.valid
                      ? `Valid: ${verifyResult.order_number} (${verifyResult.payment_status})`
                      : 'Nomor invoice tidak ditemukan'}
                  </small>
                )}
              </p>
            )}
          </section>

          <section aria-label="Rincian item belanja" className="order-detail__items">
            <div className="order-detail__items-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Item Belanjaan</th>
                    <th scope="col">Qty</th>
                    <th scope="col">Harga Satuan</th>
                    <th scope="col">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.id ?? `${item.product_name}-${index}`}>
                      <td>
                        {item.product_name} {item.variant_name ? `(${item.variant_name})` : ''}
                      </td>
                      <td>{item.quantity}</td>
                      <td>{formatRupiah(item.unit_price)}</td>
                      <td>{formatRupiah(item.line_total ?? item.unit_price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="order-detail__totals">
              <div>
                <dt>Subtotal Produk ({items.length} Baris)</dt>
                <dd>{formatRupiah(order.subtotal ?? subtotal)}</dd>
              </div>
              <div>
                <dt>Ongkos Kirim ({order.delivery_service_type || 'regular'})</dt>
                <dd>{formatRupiah(order.shipping_cost)}</dd>
              </div>
              {totalDiscount > 0 && (
                <div>
                  <dt>Total Diskon / Subsidi / Koin</dt>
                  <dd className="order-detail__discount">-{formatRupiah(totalDiscount)}</dd>
                </div>
              )}
              <div className="order-detail__grand-total">
                <dt>TOTAL TAGIHAN ({(order.payment?.payment_method || 'QRIS').toUpperCase()})</dt>
                <dd>{formatRupiah(order.total)}</dd>
              </div>
            </dl>
          </section>

          {proofUrl && (
            <section className="order-detail__recipient">
              <strong>Bukti Foto Pesanan Selesai</strong>
              <a href={proofUrl} rel="noreferrer" target="_blank" style={{ color: '#2f6f18', fontSize: 11 }}>
                Buka Foto Bukti Pengantaran
              </a>
              <a href={proofUrl} rel="noreferrer" target="_blank" aria-label={`Lihat bukti pengantaran pesanan ${order.order_number}`}>
                <img
                  src={proofUrl}
                  alt={`Bukti foto pesanan ${order.order_number} telah diserahkan`}
                  loading="lazy"
                  style={{ display: 'block', maxWidth: '100%', maxHeight: 320, objectFit: 'contain', marginTop: 8, borderRadius: 8 }}
                />
              </a>
            </section>
          )}

          {activeAssignment && onUploadProof && (
            <section className="order-detail__courier">
              <strong>Unggah Bukti Pengantaran Manual (Admin)</strong>
              <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setProofFile(event.target.files?.[0] ?? null)}
                  style={{ fontSize: 11 }}
                  type="file"
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <input
                    onChange={(event) => setProofRecipient(event.target.value)}
                    placeholder="Nama penerima (opsional)"
                    style={{ flex: '1 1 140px', padding: '6px 8px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
                    value={proofRecipient}
                  />
                  <input
                    onChange={(event) => setProofNotes(event.target.value)}
                    placeholder="Catatan pengantaran (opsional)"
                    style={{ flex: '1 1 160px', padding: '6px 8px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
                    value={proofNotes}
                  />
                  <button
                    className="order-detail__button order-detail__button--print"
                    disabled={busy || !proofFile}
                    onClick={async () => {
                      const ok = await onUploadProof(order.id, {
                        photo: proofFile,
                        recipientName: proofRecipient.trim(),
                        notes: proofNotes.trim(),
                      })
                      if (ok) {
                        setProofFile(null)
                        setProofNotes('')
                      }
                    }}
                    type="button"
                  >
                    Unggah Bukti
                  </button>
                </div>
              </div>
            </section>
          )}

          <section className="order-detail__courier">
            <strong>Penugasan Kurir Toko untuk Dispatch</strong>
            <label htmlFor="order-courier-select">
              {activeAssignment
                ? `Kurir Saat Ini: ${activeAssignment.courier?.name || activeAssignment.courier_name || '-'} (${activeAssignment.status})`
                : 'Pilih Kurir Pengantar *'}
            </label>
            <select
              id="order-courier-select"
              disabled={busy || hasActiveAssignment}
              onChange={(event) => onCourierChange(event.target.value)}
              value={courierId}
            >
              <option value="">Pilih kurir pengantar...</option>
              {couriers.map((courier) => (
                <option
                  key={courier.id}
                  value={String(courier.id)}
                  disabled={courier.accepting_orders === false}
                >
                  {courier.name} ({courier.phone || courier.email})
                  {courier.accepting_orders === false ? ' (tidak menerima)' : ''}
                </option>
              ))}
            </select>
            <small className="order-detail__courier-help">
              {hasActiveAssignment
                ? 'Tugas ini sudah dikirim ke kurir.'
                : 'Memilih kurir belum mengirim tugas. Kurir menerima tugas setelah tombol Dispatch ditekan.'}
            </small>
          </section>

          <section className="order-detail__courier">
            <strong>Ubah Status Pesanan &amp; Konfirmasi Pembayaran</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              <select
                onChange={(event) => setNextStatus(event.target.value)}
                value={nextStatus}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                onChange={(event) => setStatusNote(event.target.value)}
                placeholder="Catatan perubahan status (opsional)"
                style={{ flex: '1 1 160px', padding: '6px 8px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
                value={statusNote}
              />
              <button
                className="order-detail__button order-detail__button--print"
                disabled={busy}
                onClick={() => onStatusUpdate(order.id, nextStatus, statusNote)}
                type="button"
              >
                Simpan Status
              </button>
              {order.payment_status !== 'paid' && order.payment_status !== 'refunded' && (
                <button
                  className="order-detail__button order-detail__button--dispatch"
                  disabled={busy}
                  onClick={() => onConfirmPayment(order)}
                  type="button"
                >
                  Konfirmasi Lunas Manual
                </button>
              )}
            </div>
          </section>

          {onRefund && ['paid', 'partially_refunded'].includes(order.payment_status) && (
            <section className="order-detail__courier">
              <strong>Refund Pembayaran Pesanan ({order.payment_status})</strong>
              <p style={{ margin: '4px 0 8px', fontSize: 11, color: '#5c6b54' }}>
                Sudah direfund: {formatRupiah(order.refunded_total || 0)} dari{' '}
                {formatRupiah(order.payment?.gross_amount ?? order.total)}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <input
                  min="1"
                  onChange={(event) => setRefundAmount(event.target.value)}
                  placeholder={`Nominal (maks ${Math.max(0, Number(order.payment?.gross_amount ?? order.total) - Number(order.refunded_total || 0))})`}
                  style={{ width: 170, padding: '6px 8px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
                  type="number"
                  value={refundAmount}
                />
                <input
                  onChange={(event) => setRefundReason(event.target.value)}
                  placeholder="Alasan refund (wajib)"
                  style={{ flex: '1 1 160px', padding: '6px 8px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
                  value={refundReason}
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
                  <input
                    checked={restoreStock}
                    onChange={(event) => setRestoreStock(event.target.checked)}
                    type="checkbox"
                  />
                  Kembalikan stok (jika full)
                </label>
                <button
                  className="order-detail__button order-detail__button--close"
                  disabled={busy || !refundAmount || !refundReason.trim()}
                  onClick={async () => {
                    const ok = await onRefund(order.id, {
                      amount: refundAmount,
                      reason: refundReason.trim(),
                      restoreStock,
                    })
                    if (ok) {
                      setRefundAmount('')
                      setRefundReason('')
                    }
                  }}
                  type="button"
                >
                  Proses Refund
                </button>
              </div>
              {(order.refunds ?? []).length > 0 && (
                <ul style={{ margin: '8px 0 0', paddingLeft: 16, fontSize: 11, color: '#4c5c43' }}>
                  {order.refunds.map((ref) => (
                    <li key={ref.id}>
                      {formatRupiah(ref.amount)} ({ref.refund_type}) — {ref.reason}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <footer className="order-detail__footer">
          <button
            className="order-detail__button order-detail__button--close"
            onClick={onClose}
            type="button"
          >
            Tutup
          </button>
          <button
            className="order-detail__button order-detail__button--print"
            onClick={onPrint}
            type="button"
          >
            Cetak Resi Gudang
          </button>
          <button
            className="order-detail__button order-detail__button--dispatch"
            disabled={busy || !courierId || !canDispatch || hasActiveAssignment}
            onClick={onDispatch}
            type="button"
          >
            {hasActiveAssignment ? 'Kurir Sudah Ditugaskan' : 'Dispatch & Tugaskan Kurir'}
          </button>
        </footer>
      </section>
    </div>
  )
}

export default OrderDetailModal

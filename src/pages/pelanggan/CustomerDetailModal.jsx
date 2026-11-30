import { KeyRound, Power, X } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge.jsx'

function formatRupiah(value) {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Number(value || 0))}`
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function CustomerDetailModal({
  detail,
  loading,
  busy,
  onClose,
  onToggleActive,
  onRevokeSessions,
}) {
  if (!detail && !loading) return null
  const user = detail?.user

  return (
    <div className="customer-modal-backdrop" role="dialog" aria-modal="true">
      <div className="customer-modal">
        <div className="customer-modal__header">
          <div>
            <h2>{user?.name || 'Detail Pelanggan'}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#61705a' }}>
              {user?.email || '—'} • {user?.phone || '—'}
            </p>
          </div>
          <button type="button" className="customer-btn" onClick={onClose} aria-label="Tutup">
            <X size={15} />
          </button>
        </div>

        {loading ? (
          <p style={{ margin: 0, fontSize: 13, color: '#5c6b54' }}>Memuat detail pelanggan...</p>
        ) : (
          <>
            <div className="customer-modal__meta">
              <div>
                <strong>Status Akun</strong>
                <div style={{ marginTop: 4 }}>
                  <StatusBadge tone={user?.is_active ? 'green' : 'red'}>
                    {user?.is_active ? 'Aktif' : 'Nonaktif'}
                  </StatusBadge>
                </div>
              </div>
              <div>
                <strong>Saldo Koin</strong>
                <div style={{ marginTop: 4 }}>{user?.coin_balance ?? 0} koin</div>
              </div>
              <div>
                <strong>Total Pesanan</strong>
                <div style={{ marginTop: 4 }}>{user?.orders_count ?? 0} pesanan</div>
              </div>
              <div>
                <strong>Sesi Token Aktif</strong>
                <div style={{ marginTop: 4 }}>{detail?.active_sessions_count ?? 0} sesi</div>
              </div>
              <div>
                <strong>Login Terakhir</strong>
                <div style={{ marginTop: 4 }}>{formatDate(user?.last_login_at)}</div>
              </div>
            </div>

            <div className="customer-actions">
              <button
                type="button"
                className="customer-btn"
                disabled={busy}
                onClick={() => onToggleActive(user)}
              >
                <Power size={14} />
                {user?.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
              </button>
              <button
                type="button"
                className="customer-btn customer-btn--danger"
                disabled={busy || !(detail?.active_sessions_count > 0)}
                onClick={() => onRevokeSessions(user)}
              >
                <KeyRound size={14} />
                Cabut Semua Sesi
              </button>
            </div>

            <div className="customer-modal__section">
              <h3>Riwayat Pesanan Terbaru ({detail?.recent_orders?.length || 0})</h3>
              {detail?.recent_orders?.length ? (
                <div className="customer-modal__list">
                  {detail.recent_orders.map((order) => (
                    <div className="customer-modal__row" key={order.id}>
                      <div>
                        <strong>{order.order_number}</strong>
                        <div style={{ color: '#697761' }}>{formatDate(order.placed_at)}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>{formatRupiah(order.total)}</strong>
                        <div style={{ color: '#697761' }}>
                          {order.order_status} • {order.payment_status}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: 12, color: '#75826d' }}>Belum ada pesanan.</p>
              )}
            </div>

            <div className="customer-modal__section">
              <h3>Voucher Pelanggan ({detail?.vouchers?.length || 0})</h3>
              {detail?.vouchers?.length ? (
                <div className="customer-modal__list">
                  {detail.vouchers.map((voucher) => (
                    <div className="customer-modal__row" key={voucher.id}>
                      <div>
                        <strong>{voucher.name || 'Voucher'}</strong>
                        <div style={{ color: '#697761' }}>
                          Kode: {voucher.code || 'Otomatis'} • Exp: {formatDate(voucher.expires_at)}
                        </div>
                      </div>
                      <StatusBadge tone={voucher.status === 'available' ? 'green' : 'gray'}>
                        {voucher.status}
                      </StatusBadge>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: 12, color: '#75826d' }}>Belum memiliki voucher.</p>
              )}
            </div>

            <div className="customer-modal__section">
              <h3>Riwayat Koin ({detail?.coin_transactions?.length || 0})</h3>
              {detail?.coin_transactions?.length ? (
                <div className="customer-modal__list">
                  {detail.coin_transactions.map((tx) => (
                    <div className="customer-modal__row" key={tx.id}>
                      <div>
                        <strong>{tx.transaction_type}</strong>
                        <div style={{ color: '#697761' }}>{tx.description || '—'}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong>{tx.amount > 0 ? `+${tx.amount}` : tx.amount} koin</strong>
                        <div style={{ color: '#697761' }}>Saldo: {tx.balance_after}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: 12, color: '#75826d' }}>Belum ada mutasi koin.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default CustomerDetailModal

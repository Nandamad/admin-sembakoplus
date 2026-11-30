import { useCallback, useEffect, useState } from 'react'
import { Eye, KeyRound, Power, Search } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog.jsx'
import DataTable from '../../components/DataTable.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import api, { extractApiError } from '../../services/api.js'
import CustomerDetailModal from './CustomerDetailModal.jsx'
import './CustomerList.css'

const STATUS_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: '1', label: 'Aktif' },
  { key: '0', label: 'Nonaktif' },
]

function CustomerList() {
  const [customers, setCustomers] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({ text: '', isError: false })
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)

  const loadCustomers = useCallback(async (targetPage = page) => {
    setLoading(true)
    try {
      const params = { role: 'customer', page: targetPage, per_page: 15 }
      if (search.trim()) params.q = search.trim()
      if (statusFilter !== 'all') params.is_active = statusFilter
      const { data } = await api.get('/admin/users', { params })
      setCustomers(data?.data ?? [])
      setMeta(data?.meta ?? { current_page: 1, last_page: 1, total: (data?.data ?? []).length })
    } catch (error) {
      setNotice({ text: extractApiError(error, 'Daftar pelanggan gagal dimuat.'), isError: true })
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCustomers(page)
    }, 200)
    return () => clearTimeout(timer)
  }, [loadCustomers, page])

  async function openDetail(customerId) {
    setDetailLoading(true)
    setDetail({ user: { id: customerId } })
    try {
      const { data } = await api.get(`/admin/users/${customerId}`)
      setDetail(data?.data ?? null)
    } catch (error) {
      setDetail(null)
      setNotice({ text: extractApiError(error, 'Detail pelanggan gagal dimuat.'), isError: true })
    } finally {
      setDetailLoading(false)
    }
  }

  async function executeConfirmedAction() {
    if (!confirmAction) return
    const { type, user } = confirmAction
    setBusy(true)
    try {
      if (type === 'toggle') {
        const nextActive = !user.is_active
        await api.patch(`/admin/users/${user.id}`, { is_active: nextActive })
        setNotice({
          text: `Akun ${user.name} berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
          isError: false,
        })
      } else if (type === 'revoke') {
        const { data } = await api.post(`/admin/users/${user.id}/revoke-sessions`)
        const count = data?.data?.revoked_tokens_count ?? 0
        setNotice({
          text: `Berhasil mencabut ${count} sesi aktif milik ${user.name}.`,
          isError: false,
        })
      }
      setConfirmAction(null)
      await loadCustomers(page)
      if (detail?.user?.id === user.id) {
        await openDetail(user.id)
      }
    } catch (error) {
      setNotice({ text: extractApiError(error, 'Aksi pelanggan gagal diproses.'), isError: true })
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Pelanggan',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div style={{ fontSize: 11, color: '#6b7762' }}>{row.email || '—'}</div>
        </div>
      ),
    },
    { key: 'phone', label: 'No. HP', render: (row) => row.phone || '—' },
    { key: 'orders_count', label: 'Pesanan', render: (row) => `${row.orders_count ?? 0}x` },
    { key: 'coin_balance', label: 'Koin', render: (row) => `${row.coin_balance ?? 0}` },
    {
      key: 'is_active',
      label: 'Status',
      render: (row) => (
        <StatusBadge tone={row.is_active ? 'green' : 'red'}>
          {row.is_active ? 'Aktif' : 'Nonaktif'}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className="customer-actions">
          <button type="button" className="customer-btn" onClick={() => openDetail(row.id)}>
            <Eye size={13} /> Detail
          </button>
          <button
            type="button"
            className="customer-btn"
            disabled={busy}
            onClick={() => setConfirmAction({ type: 'toggle', user: row })}
          >
            <Power size={13} /> {row.is_active ? 'Nonaktifkan' : 'Aktifkan'}
          </button>
          <button
            type="button"
            className="customer-btn customer-btn--danger"
            disabled={busy}
            onClick={() => setConfirmAction({ type: 'revoke', user: row })}
          >
            <KeyRound size={13} /> Cabut Sesi
          </button>
        </div>
      ),
    },
  ]

  return (
    <section className="customer-page">
      <PageHeader
        title="Manajemen Pelanggan"
        description="Pantau akun pelanggan, riwayat pesanan, voucher, saldo koin, status aktif, dan sesi masuk."
      />

      {notice.text && (
        <p className={`customer-notice ${notice.isError ? 'is-error' : ''}`} role="status">
          {notice.text}
        </p>
      )}

      <div className="customer-toolbar">
        <label className="customer-toolbar__search">
          <Search size={15} color="#6d7a64" />
          <input
            type="search"
            placeholder="Cari nama, email, atau nomor HP..."
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
          />
        </label>

        <div className="customer-toolbar__filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`customer-filter-btn ${statusFilter === filter.key ? 'is-active' : ''}`}
              onClick={() => {
                setPage(1)
                setStatusFilter(filter.key)
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="customer-card">
        {loading ? (
          <p style={{ margin: 0, fontSize: 13, color: '#61705a' }}>Memuat daftar pelanggan...</p>
        ) : customers.length ? (
          <DataTable columns={columns} rows={customers} label="Daftar pelanggan SembakoPlus" />
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: '#61705a' }}>
            Tidak ada pelanggan yang cocok dengan filter saat ini.
          </p>
        )}

        <div className="customer-pagination">
          <span>
            Total: {meta.total ?? customers.length} pelanggan • Halaman {meta.current_page} dari{' '}
            {meta.last_page}
          </span>
          <div className="customer-actions">
            <button
              type="button"
              className="customer-btn"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </button>
            <button
              type="button"
              className="customer-btn"
              disabled={page >= (meta.last_page || 1) || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      <CustomerDetailModal
        detail={detail}
        loading={detailLoading}
        busy={busy}
        onClose={() => setDetail(null)}
        onToggleActive={(user) => setConfirmAction({ type: 'toggle', user })}
        onRevokeSessions={(user) => setConfirmAction({ type: 'revoke', user })}
      />

      {confirmAction && (
        <ConfirmDialog
          open
          title={
            confirmAction.type === 'revoke'
              ? 'Cabut Semua Sesi Pelanggan?'
              : confirmAction.user.is_active
                ? 'Nonaktifkan Akun Pelanggan?'
                : 'Aktifkan Akun Pelanggan?'
          }
          message={
            confirmAction.type === 'revoke'
              ? `Semua token login aktif milik ${confirmAction.user.name} akan dicabut.`
              : confirmAction.user.is_active
                ? `Akun ${confirmAction.user.name} akan dinonaktifkan dan sesi loginnya dicabut.`
                : `Akun ${confirmAction.user.name} akan diaktifkan kembali.`
          }
          confirmLabel={busy ? 'Memproses...' : 'Ya, Lanjutkan'}
          onCancel={() => setConfirmAction(null)}
          onConfirm={executeConfirmedAction}
        />
      )}
    </section>
  )
}

export default CustomerList

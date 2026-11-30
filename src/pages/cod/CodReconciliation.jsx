import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Wallet } from 'lucide-react'
import DataTable from '../../components/DataTable.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import api, { extractApiError } from '../../services/api.js'

const STATUS_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Belum Disetor' },
  { key: 'settled', label: 'Lunas' },
  { key: 'disputed', label: 'Selisih' },
]

function formatRupiah(value) {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Number(value || 0))}`
}

function CodReconciliation() {
  const [rows, setRows] = useState([])
  const [summary, setSummary] = useState({
    pending_count: 0,
    pending_amount: 0,
    settled_count: 0,
    settled_amount: 0,
    total_variance: 0,
  })
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [activeItem, setActiveItem] = useState(null)
  const [settledAmount, setSettledAmount] = useState('')
  const [notes, setNotes] = useState('')

  const loadData = useCallback(async () => {
    try {
      const params = {}
      if (statusFilter !== 'all') params.status = statusFilter
      const { data } = await api.get('/admin/cod-reconciliations', { params })
      setRows((data?.data ?? []).map((item) => ({ ...item, id: item.confirmation_id })))
      if (data?.summary) setSummary(data.summary)
    } catch (error) {
      setNotice(extractApiError(error, 'Data rekonsiliasi COD gagal dimuat.'))
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    let active = true
    const params = {}
    if (statusFilter !== 'all') params.status = statusFilter
    api.get('/admin/cod-reconciliations', { params })
      .then(({ data }) => {
        if (!active) return
        setRows((data?.data ?? []).map((item) => ({ ...item, id: item.confirmation_id })))
        if (data?.summary) setSummary(data.summary)
      })
      .catch((error) => {
        if (active) setNotice(extractApiError(error, 'Data rekonsiliasi COD gagal dimuat.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [statusFilter])

  async function handleSettle(event) {
    event.preventDefault()
    if (!activeItem) return
    setBusy(true)
    setNotice('')
    try {
      await api.post(`/admin/cod-reconciliations/${activeItem.confirmation_id}/settle`, {
        settled_amount: Number(settledAmount),
        notes: notes.trim() || null,
      })
      setActiveItem(null)
      setSettledAmount('')
      setNotes('')
      setNotice(`Setoran COD #${activeItem.order_number} berhasil dicatat.`)
      await loadData()
    } catch (error) {
      setNotice(extractApiError(error, 'Setoran COD gagal disimpan.'))
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'order_number',
      label: 'Pesanan',
      render: (row) => (
        <div>
          <strong>#{row.order_number}</strong>
          <div style={{ fontSize: 11, color: '#6b7762' }}>{row.recipient_name || '—'}</div>
        </div>
      ),
    },
    {
      key: 'courier',
      label: 'Kurir',
      render: (row) => row.courier?.name || '—',
    },
    {
      key: 'collected_amount',
      label: 'Tunai Diterima Kurir',
      render: (row) => formatRupiah(row.collected_amount),
    },
    {
      key: 'settlement',
      label: 'Setoran ke Kasir',
      render: (row) =>
        row.settlement ? (
          <div>
            <strong>{formatRupiah(row.settlement.settled_amount)}</strong>
            {Number(row.settlement.variance_amount) !== 0 && (
              <div style={{ fontSize: 11, color: '#b91c1c' }}>
                Selisih: {formatRupiah(row.settlement.variance_amount)}
              </div>
            )}
          </div>
        ) : (
          'Belum disetor'
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusBadge
          tone={row.status === 'settled' ? 'green' : row.status === 'disputed' ? 'red' : 'orange'}
        >
          {row.status === 'settled' ? 'Lunas' : row.status === 'disputed' ? 'Selisih' : 'Belum Disetor'}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <button
          type="button"
          className="customer-btn"
          onClick={() => {
            setActiveItem(row)
            setSettledAmount(String(row.settlement?.settled_amount ?? row.collected_amount))
            setNotes(row.settlement?.notes ?? '')
          }}
        >
          <CheckCircle2 size={13} />
          {row.settlement ? 'Perbarui Setoran' : 'Catat Setoran'}
        </button>
      ),
    },
  ]

  return (
    <section className="customer-page">
      <PageHeader
        title="Rekonsiliasi Setoran Tunai COD"
        description="Catat dan verifikasi setoran uang tunai COD dari kurir ke kasir toko beserta selisihnya."
      />

      {notice && (
        <p className="customer-notice" role="status">
          {notice}
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 12,
        }}
      >
        <div className="customer-card">
          <div style={{ fontSize: 12, color: '#61705a' }}>Belum Disetor ({summary.pending_count})</div>
          <strong style={{ fontSize: 18, color: '#b45309' }}>
            {formatRupiah(summary.pending_amount)}
          </strong>
        </div>
        <div className="customer-card">
          <div style={{ fontSize: 12, color: '#61705a' }}>Sudah Disetor ({summary.settled_count})</div>
          <strong style={{ fontSize: 18, color: '#2c5b19' }}>
            {formatRupiah(summary.settled_amount)}
          </strong>
        </div>
        <div className="customer-card">
          <div style={{ fontSize: 12, color: '#61705a' }}>Total Selisih</div>
          <strong style={{ fontSize: 18, color: Number(summary.total_variance) === 0 ? '#2c5b19' : '#b91c1c' }}>
            {formatRupiah(summary.total_variance)}
          </strong>
        </div>
      </div>

      <div className="customer-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
          <Wallet size={16} color="#3a7d1e" /> Filter Status Setoran
        </div>
        <div className="customer-toolbar__filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`customer-filter-btn ${statusFilter === filter.key ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="customer-card">
        {loading ? (
          <p style={{ margin: 0, fontSize: 13, color: '#61705a' }}>Memuat data rekonsiliasi COD...</p>
        ) : rows.length ? (
          <DataTable columns={columns} rows={rows} label="Rekonsiliasi setoran COD kurir" />
        ) : (
          <p style={{ margin: 0, fontSize: 13, color: '#61705a' }}>
            Belum ada transaksi COD yang perlu direkonsiliasi.
          </p>
        )}
      </div>

      {activeItem && (
        <div className="customer-modal-backdrop" role="dialog" aria-modal="true">
          <form className="customer-modal" onSubmit={handleSettle} style={{ maxWidth: 460 }}>
            <div className="customer-modal__header">
              <div>
                <h2>Catat Setoran COD #{activeItem.order_number}</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#61705a' }}>
                  Kurir: {activeItem.courier?.name || '—'} • Diterima: {formatRupiah(activeItem.collected_amount)}
                </p>
              </div>
            </div>

            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>Nominal Setoran Diterima Kasir (Rp)</span>
              <input
                type="number"
                min="0"
                required
                value={settledAmount}
                onChange={(e) => setSettledAmount(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #d5ddd0' }}
              />
            </label>

            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>Catatan Rekonsiliasi (Opsional)</span>
              <input
                type="text"
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mis. Uang pas / selisih kembalian"
                style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #d5ddd0' }}
              />
            </label>

            <div className="customer-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="customer-btn"
                onClick={() => setActiveItem(null)}
                disabled={busy}
              >
                Batal
              </button>
              <button type="submit" className="customer-btn customer-btn--primary" disabled={busy}>
                {busy ? 'Menyimpan...' : 'Simpan Setoran'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

export default CodReconciliation

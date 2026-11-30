import { useEffect, useState } from 'react'
import { Megaphone, Plus, Power, ShieldCheck } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge.jsx'
import api, { extractApiError } from '../../services/api.js'

function AdminAndBroadcastSection() {
  const [admins, setAdmins] = useState([])
  const [adminForm, setAdminForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [adminNotice, setAdminNotice] = useState('')
  const [adminBusy, setAdminBusy] = useState(false)

  const [broadcast, setBroadcast] = useState({
    title: '',
    message: '',
    category: 'promo',
    target: 'customers',
  })
  const [broadcastNotice, setBroadcastNotice] = useState('')
  const [broadcastBusy, setBroadcastBusy] = useState(false)

  async function loadAdmins() {
    try {
      const { data } = await api.get('/admin/admins')
      setAdmins(data?.data ?? [])
    } catch {
      // Keep UI resilient
    }
  }

  useEffect(() => {
    let active = true
    api.get('/admin/admins')
      .then(({ data }) => {
        if (active) setAdmins(data?.data ?? [])
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  async function handleCreateAdmin(event) {
    event.preventDefault()
    setAdminBusy(true)
    setAdminNotice('')
    try {
      await api.post('/admin/admins', { ...adminForm, is_active: true })
      setAdminForm({ name: '', email: '', phone: '', password: '' })
      setAdminNotice('Akun admin baru berhasil ditambahkan.')
      await loadAdmins()
    } catch (error) {
      setAdminNotice(extractApiError(error, 'Gagal menambahkan akun admin.'))
    } finally {
      setAdminBusy(false)
    }
  }

  async function handleToggleAdmin(admin) {
    setAdminBusy(true)
    setAdminNotice('')
    try {
      await api.patch(`/admin/admins/${admin.id}`, { is_active: !admin.is_active })
      setAdminNotice(`Status ${admin.name} diperbarui.`)
      await loadAdmins()
    } catch (error) {
      setAdminNotice(extractApiError(error, 'Gagal memperbarui status admin.'))
    } finally {
      setAdminBusy(false)
    }
  }

  async function handleBroadcast(event) {
    event.preventDefault()
    setBroadcastBusy(true)
    setBroadcastNotice('')
    try {
      const { data } = await api.post('/admin/notifications/broadcast', broadcast)
      setBroadcast({ title: '', message: '', category: 'promo', target: 'customers' })
      setBroadcastNotice(data?.data?.message || 'Broadcast notifikasi berhasil dikirim.')
    } catch (error) {
      setBroadcastNotice(extractApiError(error, 'Gagal mengirim broadcast notifikasi.'))
    } finally {
      setBroadcastBusy(false)
    }
  }

  return (
    <section className="store-settings__grid" style={{ marginTop: 18 }}>
      <div className="store-settings__card">
        <header className="store-settings__card-header">
          <h2><ShieldCheck size={15} /> Manajemen Akun Admin ({admins.length})</h2>
          <p>Kelola akun administrator yang memiliki akses ke dashboard.</p>
        </header>

        <form onSubmit={handleCreateAdmin} style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          <input
            onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
            placeholder="Nama lengkap admin"
            required
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            value={adminForm.name}
          />
          <input
            onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
            placeholder="Email admin"
            required
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            type="email"
            value={adminForm.email}
          />
          <input
            onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
            placeholder="No. HP (contoh: 081234567890)"
            required
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            value={adminForm.phone}
          />
          <input
            minLength={8}
            onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
            placeholder="Password minimal 8 karakter"
            required
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            type="password"
            value={adminForm.password}
          />
          <button className="store-settings__save" disabled={adminBusy} type="submit">
            <Plus size={14} /> {adminBusy ? 'Menyimpan...' : 'Tambah Akun Admin'}
          </button>
        </form>

        {adminNotice && (
          <p className="store-settings__notice" role="status" style={{ marginBottom: 10 }}>
            {adminNotice}
          </p>
        )}

        <div style={{ display: 'grid', gap: 8 }}>
          {admins.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                padding: 10,
                border: '1px solid #e6ebdf',
                borderRadius: 8,
                fontSize: 11,
              }}
            >
              <div>
                <strong>{item.name}</strong>
                <div style={{ color: '#6b7765' }}>{item.email} • {item.phone || '—'}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StatusBadge tone={item.is_active ? 'green' : 'red'}>
                  {item.is_active ? 'Aktif' : 'Nonaktif'}
                </StatusBadge>
                <button
                  disabled={adminBusy}
                  onClick={() => handleToggleAdmin(item)}
                  style={{
                    border: '1px solid #d5ddd0',
                    background: '#fff',
                    borderRadius: 6,
                    padding: '4px 8px',
                    cursor: 'pointer',
                    fontSize: 11,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  type="button"
                >
                  <Power size={12} /> {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="store-settings__card">
        <header className="store-settings__card-header">
          <h2><Megaphone size={15} /> Broadcast Notifikasi In-App</h2>
          <p>Kirim pengumuman atau promo langsung ke kotak masuk notifikasi pengguna.</p>
        </header>

        <form onSubmit={handleBroadcast} style={{ display: 'grid', gap: 8 }}>
          <input
            maxLength={120}
            onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
            placeholder="Judul notifikasi"
            required
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            value={broadcast.title}
          />
          <textarea
            maxLength={500}
            onChange={(e) => setBroadcast({ ...broadcast, message: e.target.value })}
            placeholder="Isi pesan broadcast..."
            required
            rows={3}
            style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
            value={broadcast.message}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <select
              onChange={(e) => setBroadcast({ ...broadcast, category: e.target.value })}
              style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
              value={broadcast.category}
            >
              <option value="promo">Kategori: Promo</option>
              <option value="info">Kategori: Info</option>
              <option value="transaksi">Kategori: Transaksi</option>
            </select>
            <select
              onChange={(e) => setBroadcast({ ...broadcast, target: e.target.value })}
              style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: '1px solid #d5ddd0', fontSize: 11 }}
              value={broadcast.target}
            >
              <option value="customers">Target: Pelanggan</option>
              <option value="couriers">Target: Kurir</option>
              <option value="all">Target: Semua Pengguna</option>
            </select>
          </div>
          <button className="store-settings__save" disabled={broadcastBusy} type="submit">
            <Megaphone size={14} /> {broadcastBusy ? 'Mengirim...' : 'Kirim Broadcast'}
          </button>
        </form>

        {broadcastNotice && (
          <p className="store-settings__notice" role="status" style={{ marginTop: 10 }}>
            {broadcastNotice}
          </p>
        )}
      </div>
    </section>
  )
}

export default AdminAndBroadcastSection

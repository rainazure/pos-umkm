import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth';
import { transactionsApi, promosApi, invoicesApi } from '../services/api';
import { ShoppingCart, Package, Receipt, Tag, FileText, LogOut, Store, ArrowRight } from 'lucide-react';
import POSPage from './POS';
import ProductsPage from './Products';

type Page = 'overview' | 'pos' | 'products' | 'transactions' | 'promos' | 'invoices' | 'settings';

export default function DashboardPage() {
  const { user, tenant, logout } = useAuthStore();
  const [page, setPage] = useState<Page>('pos');
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: 'pos', label: 'Kasir', icon: <ShoppingCart size={18} /> },
    { id: 'products', label: 'Produk', icon: <Package size={18} /> },
    { id: 'transactions', label: 'Riwayat', icon: <Receipt size={18} /> },
    { id: 'promos', label: 'Promo', icon: <Tag size={18} /> },
    { id: 'invoices', label: 'Invoice', icon: <FileText size={18} /> },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: '#1E293B', color: '#fff', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 16, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#2563EB' }}>KasirUMKM</div>
          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>{tenant?.name || user.name}</div>
          {tenant && (
            <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>
              Plan: <span style={{ color: tenant.plan === 'free' ? '#F59E0B' : '#10B981', fontWeight: 600, textTransform: 'uppercase' }}>{tenant.plan}</span>
            </div>
          )}
        </div>

        <nav style={{ flex: 1, padding: 8 }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                marginBottom: 2,
                borderRadius: 8,
                border: 'none',
                background: page === item.id ? '#2563EB' : 'transparent',
                color: page === item.id ? '#fff' : '#94A3B8',
                fontSize: 14,
                fontWeight: page === item.id ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: 8 }}>
          <button
            onClick={logout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: '#EF4444',
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            <LogOut size={18} />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#F8FAFC' }}>
        {/* Top bar */}
        <header style={{ padding: '12px 24px', background: '#fff', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#1E293B' }}>
            {navItems.find(n => n.id === page)?.label || 'Dashboard'}
          </div>
          {tenant?.slug && (
            <a
              href={`http://localhost:3001/api/v1/public/${tenant.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, color: '#2563EB', fontSize: 13, textDecoration: 'none' }}
            >
              <Store size={14} />
              {tenant.slug}.kasirumkm.id
              <ArrowRight size={12} />
            </a>
          )}
        </header>

        {/* Page Content */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {page === 'pos' && <POSPage />}
          {page === 'products' && <ProductsPage />}
          {page === 'transactions' && <TransactionsPage />}
          {page === 'promos' && <PromosPage />}
          {page === 'invoices' && <InvoicesPage />}
        </div>
      </main>
    </div>
  );
}

function TransactionsPage() {
  const [txns, setTxns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    transactionsApi.list({ limit: 50 }).then(r => { setTxns(r.data.items || []); setLoading(false); });
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              {['No. Struk', 'Tanggal', 'Pelanggan', 'Total', 'Metode', 'Status'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 600, color: '#64748B' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {txns.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontWeight: 600 }}>{t.receiptNumber}</td>
                <td style={{ padding: '10px 16px', color: '#64748B' }}>{new Date(t.createdAt).toLocaleDateString('id-ID')}</td>
                <td style={{ padding: '10px 16px' }}>{t.customerName || '-'}</td>
                <td style={{ padding: '10px 16px', fontWeight: 700 }}>Rp {t.total.toLocaleString('id-ID')}</td>
                <td style={{ padding: '10px 16px', textTransform: 'capitalize' }}>{t.paymentMethod}</td>
                <td style={{ padding: '10px 16px' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, background: t.status === 'completed' ? '#DCFCE7' : t.status === 'refunded' ? '#FEE2E2' : '#FEF3C7', color: t.status === 'completed' ? '#16A34A' : t.status === 'refunded' ? '#EF4444' : '#D97706' }}>
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
            {!loading && txns.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32, color: '#CBD5E1' }}>Belum ada transaksi</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PromosPage() {
  const [promos, setPromos] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{ code: string; name: string; type: 'percent' | 'fixed' | 'bogo'; value: number; minTransaction: number; startDate: string; endDate: string }>({ code: '', name: '', type: 'percent', value: 0, minTransaction: 0, startDate: '', endDate: '' });

  useEffect(() => {
    promosApi.list().then(r => setPromos(r.data.items || []));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const resp = await promosApi.create(form);
    setPromos([...promos, resp.data]);
    setShowForm(false);
    setForm({ code: '', name: '', type: 'percent', value: 0, minTransaction: 0, startDate: '', endDate: '' });
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>Kelola Promo</h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '8px 16px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          + Tambah Promo
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: '#fff', padding: 16, borderRadius: 12, marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="Kode" style={inputStyle} required />
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nama promo" style={inputStyle} required />
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as 'percent' | 'fixed' | 'bogo' })} style={inputStyle}>
              <option value="percent">Persen (%)</option>
              <option value="fixed">Fixed (Rp)</option>
            </select>
          <input type="number" value={form.value} onChange={e => setForm({ ...form, value: parseFloat(e.target.value) })} placeholder="Nilai" style={inputStyle} required />
          <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} style={inputStyle} required />
          <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} style={inputStyle} required />
          <button type="submit" style={{ padding: '8px 20px', background: '#10B981', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Simpan</button>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {promos.map(p => (
          <div key={p.id} style={{ background: '#fff', padding: 16, borderRadius: 12, border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontFamily: 'monospace', fontSize: 16, fontWeight: 700, color: '#2563EB', background: '#EFF6FF', padding: '2px 8px', borderRadius: 4 }}>{p.code}</span>
              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, background: p.isActive ? '#DCFCE7' : '#FEE2E2', color: p.isActive ? '#16A34A' : '#EF4444' }}>{p.isActive ? 'Aktif' : 'Nonaktif'}</span>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: 13, color: '#64748B' }}>
              {p.type === 'percent' ? `${p.value}%` : `Rp ${p.value.toLocaleString('id-ID')}`}
              {p.maxDiscount ? ` max Rp ${p.maxDiscount.toLocaleString('id-ID')}` : ''}
            </div>
            <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
              Digunakan: {p.usedCount}{p.usageLimit ? `/${p.usageLimit}` : ''}×
            </div>
          </div>
        ))}
        {promos.length === 0 && <div style={{ color: '#CBD5E1', gridColumn: '1/-1', textAlign: 'center', padding: 32 }}>Belum ada promo</div>}
      </div>
    </div>
  );
}

function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ customerName: '', customerPhone: '', customerEmail: '', items: [{ name: '', qty: 1, price: 0 }], dueDate: '' });

  useEffect(() => {
    invoicesApi.list().then(r => setInvoices(r.data.items || []));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const items = form.items.filter(i => i.name && i.price > 0);
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
    const total = subtotal * 1.11;
    const resp = await invoicesApi.create({ ...form, items, subtotal, taxAmount: subtotal * 0.11, total });
    setInvoices([...invoices, resp.data]);
    setShowForm(false);
  }

  async function sendWa(id: string) {
    try {
      await invoicesApi.sendWhatsApp(id);
      alert('Invoice dikirim via WhatsApp!');
    } catch { alert('Gagal kirim'); }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>Invoice</h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '8px 16px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          + Buat Invoice
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ background: '#fff', padding: 16, borderRadius: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <input value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} placeholder="Nama pelanggan" style={inputStyle} required />
            <input value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} placeholder="No. WA" style={inputStyle} />
            <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} style={inputStyle} required />
          </div>
          {form.items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input value={item.name} onChange={e => { const ni = [...form.items]; ni[idx].name = e.target.value; setForm({ ...form, items: ni }); }} placeholder="Nama item" style={{ ...inputStyle, flex: 2 }} />
              <input type="number" value={item.qty} onChange={e => { const ni = [...form.items]; ni[idx].qty = parseInt(e.target.value); setForm({ ...form, items: ni }); }} placeholder="Qty" style={{ ...inputStyle, width: 60 }} />
              <input type="number" value={item.price} onChange={e => { const ni = [...form.items]; ni[idx].price = parseFloat(e.target.value); setForm({ ...form, items: ni }); }} placeholder="Harga" style={{ ...inputStyle, width: 120 }} />
              <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })} style={{ padding: '8px', background: '#FEE2E2', border: 'none', borderRadius: 6, cursor: 'pointer' }}>×</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, items: [...form.items, { name: '', qty: 1, price: 0 }] })} style={{ padding: '6px 12px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 6, cursor: 'pointer', fontSize: 13, marginBottom: 12 }}>+ Tambah Item</button>
          <div>
            <button type="submit" style={{ padding: '8px 20px', background: '#10B981', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Buat Invoice</button>
          </div>
        </form>
      )}

      <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden' }}>
        {invoices.map(inv => (
          <div key={inv.id} style={{ padding: 16, borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, fontFamily: 'monospace' }}>{inv.invoiceNumber}</div>
              <div style={{ fontSize: 13, color: '#64748B' }}>{inv.customerName} — Rp {inv.total.toLocaleString('id-ID')}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, background: inv.status === 'paid' ? '#DCFCE7' : inv.status === 'sent' ? '#EFF6FF' : '#F1F5F9', color: inv.status === 'paid' ? '#16A34A' : '#2563EB' }}>{inv.status}</span>
              {inv.status !== 'paid' && inv.customerPhone && (
                <button onClick={() => sendWa(inv.id)} style={{ padding: '6px 12px', background: '#10B981', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Kirim WA</button>
              )}
            </div>
          </div>
        ))}
        {invoices.length === 0 && <div style={{ textAlign: 'center', padding: 32, color: '#CBD5E1' }}>Belum ada invoice</div>}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = { padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, outline: 'none' };

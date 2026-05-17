import { useState, useEffect } from 'react';
import { productsApi } from '../services/api';
import type { Product } from '../types';
import { Plus, Pencil, Trash2, Search, ImageIcon } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: '', price: '', cost: '', stock: '', unit: 'pcs', sku: '', description: '', imageUrl: '' });

  useEffect(() => { loadProducts(); }, []);

  async function loadProducts() {
    const resp = await productsApi.list({ limit: 100 });
    setProducts(resp.data.items || []);
  }

  async function searchProducts(q: string) {
    setSearch(q);
    const resp = await productsApi.list({ search: q || undefined });
    setProducts(resp.data.items || []);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, price: String(p.price), cost: String(p.cost || ''), stock: String(p.stock), unit: p.unit, sku: p.sku || '', description: p.description || '', imageUrl: p.imageUrl || '' });
    setShowForm(true);
  }

  function openNew() {
    setEditing(null);
    setForm({ name: '', price: '', cost: '', stock: '', unit: 'pcs', sku: '', description: '', imageUrl: '' });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = { ...form, price: parseFloat(form.price), cost: parseFloat(form.cost) || 0, stock: parseInt(form.stock) || 0 };
    if (editing) {
      const resp = await productsApi.update(editing.id, data);
      setProducts(products.map(p => p.id === editing.id ? resp.data : p));
    } else {
      const resp = await productsApi.create(data);
      setProducts([resp.data, ...products]);
    }
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus produk ini?')) return;
    await productsApi.delete(id);
    setProducts(products.filter(p => p.id !== id));
  }

  return (
    <div style={{ padding: 24 }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input value={search} onChange={e => searchProducts(e.target.value)} placeholder="Cari produk..." style={{ width: '100%', padding: '10px 12px 10px 40px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <button onClick={openNew} style={{ padding: '10px 20px', background: '#2563EB', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={16} /> Tambah Produk
        </button>
      </div>

      {/* Product Table */}
      <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC' }}>
              {['Produk', 'SKU', 'Harga Modal', 'Harga Jual', 'Stok', 'Unit', 'Aksi'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#64748B' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '10px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {p.imageUrl ? <img src={p.imageUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} /> : <div style={{ width: 36, height: 36, borderRadius: 6, background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon size={16} color="#CBD5E1" /></div>}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: 12, color: '#94A3B8' }}>{p.description.substring(0, 40)}</div>}
                    </div>
                  </div>
                </td>
                <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontSize: 13, color: '#64748B' }}>{p.sku || '-'}</td>
                <td style={{ padding: '10px 16px', fontSize: 13, color: '#64748B' }}>{p.cost ? `Rp ${p.cost.toLocaleString('id-ID')}` : '-'}</td>
                <td style={{ padding: '10px 16px', fontSize: 14, fontWeight: 700, color: '#2563EB' }}>Rp {p.price.toLocaleString('id-ID')}</td>
                <td style={{ padding: '10px 16px' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600, background: p.stock > 10 ? '#DCFCE7' : p.stock > 0 ? '#FEF3C7' : '#FEE2E2', color: p.stock > 10 ? '#16A34A' : p.stock > 0 ? '#D97706' : '#EF4444' }}>
                    {p.stock}
                  </span>
                </td>
                <td style={{ padding: '10px 16px', fontSize: 13, color: '#64748B' }}>{p.unit}</td>
                <td style={{ padding: '10px 16px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => openEdit(p)} style={{ padding: '6px 8px', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, cursor: 'pointer' }}><Pencil size={14} color="#2563EB" /></button>
                    <button onClick={() => handleDelete(p.id)} style={{ padding: '6px 8px', background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, cursor: 'pointer' }}><Trash2 size={14} color="#EF4444" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <div style={{ textAlign: 'center', padding: 32, color: '#CBD5E1' }}>Belum ada produk</div>}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 480 }}>
            <h3 style={{ margin: '0 0 16px' }}>{editing ? 'Edit Produk' : 'Tambah Produk Baru'}</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Nama Produk *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required style={inputStyle} placeholder="Kopi Susu" />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Harga Jual *</label>
                  <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required style={inputStyle} placeholder="15000" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Harga Modal</label>
                  <input type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} style={inputStyle} placeholder="8000" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Stok</label>
                  <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} style={inputStyle} placeholder="50" />
                </div>
                <div style={{ width: 100 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Unit</label>
                  <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} style={inputStyle} placeholder="pcs" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>SKU</label>
                  <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} style={inputStyle} placeholder="KDS001" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>URL Gambar</label>
                <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} style={inputStyle} placeholder="https://..." />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>Deskripsi</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Deskripsi produk..." />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button type="submit" style={{ flex: 1, padding: '10px', background: '#10B981', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Simpan</button>
                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '10px', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}>Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 12px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' };

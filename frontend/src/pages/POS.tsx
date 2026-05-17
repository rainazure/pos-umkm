import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '../stores/auth';
import { productsApi, transactionsApi, promosApi } from '../services/api';
import type { Product, CartItem, Promo } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, Banknote, QrCode, Tag, Send } from 'lucide-react';

export default function POSPage() {
  const { tenant } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris'>('cash');
  const [paidAmount, setPaidAmount] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [activePromo, setActivePromo] = useState<Promo | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const taxRate = tenant?.taxRate || 11;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity - item.discount, 0);
  const discount = discountAmount;
  const taxableAmount = subtotal - discount;
  const taxAmount = taxableAmount * (taxRate / 100);
  const total = taxableAmount + taxAmount;
  const change = paymentMethod === 'cash' && paidAmount ? Math.max(0, parseFloat(paidAmount) - total) : 0;

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const resp = await productsApi.list({ limit: 100 });
    setProducts(resp.data.items || []);
  }

  async function searchProducts(q: string) {
    setSearch(q);
    if (q.length > 0) {
      const resp = await productsApi.list({ search: q });
      setProducts(resp.data.items || []);
    } else {
      loadProducts();
    }
  }

  function addToCart(product: Product) {
    const existing = cart.find(c => c.productId === product.id);
    if (existing) {
      setCart(cart.map(c =>
        c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        unit: product.unit,
        discount: 0,
        maxQty: product.stock > 0 ? product.stock : undefined,
      }]);
    }
  }

  function updateQty(index: number, delta: number) {
    const newCart = [...cart];
    const item = newCart[index];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      newCart.splice(index, 1);
    } else if (item.maxQty && newQty > item.maxQty) {
      // Can't exceed stock
    } else {
      newCart[index] = { ...item, quantity: newQty };
    }
    setCart(newCart);
  }

  function removeFromCart(index: number) {
    setCart(cart.filter((_, i) => i !== index));
  }

  async function applyPromo() {
    if (!promoCode || subtotal === 0) return;
    try {
      const resp = await promosApi.validate(promoCode, subtotal);
      if (resp.data.valid) {
        setActivePromo(resp.data.promo);
        setDiscountAmount(resp.data.discount);
      } else {
        alert(resp.data.message || 'Promo tidak valid');
      }
    } catch {
      alert('Gagal validasi promo');
    }
  }

  async function handlePayment() {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const items = cart.map(c => ({
        productId: c.productId,
        name: c.name,
        price: c.price,
        quantity: c.quantity,
        discount: c.discount,
      }));
      const resp = await transactionsApi.create({
        items,
        customerName,
        customerPhone,
        paymentMethod,
        paidAmount: paidAmount ? parseFloat(paidAmount) : undefined,
        promoCode: activePromo?.code,
        notes,
      });
      setLastTransaction(resp.data);
      setShowReceipt(true);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setPaidAmount('');
      setPromoCode('');
      setActivePromo(null);
      setDiscountAmount(0);
      setNotes('');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Transaksi gagal');
    } finally {
      setLoading(false);
    }
  }

  async function sendReceipt() {
    if (!lastTransaction?.id || !customerPhone) return;
    try {
      const receiptResp = await transactionsApi.receipt(lastTransaction.id);
      const blob = new Blob([receiptResp.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `struk-${lastTransaction.receiptNumber}.html`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Gagal generate struk');
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter(p => p.isActive);
  }, [products]);

  if (showReceipt && lastTransaction) {
    return (
      <div style={{ padding: 24, maxWidth: 400, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', padding: 24, background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>✅</div>
          <h2 style={{ margin: '0 0 4px', color: '#10B981' }}>Transaksi Berhasil!</h2>
          <p style={{ color: '#64748B', margin: 0 }}>{lastTransaction.receiptNumber}</p>
          <div style={{ margin: '16px 0', fontSize: 32, fontWeight: 700 }}>
            Rp {lastTransaction.total.toLocaleString('id-ID')}
          </div>
          {lastTransaction.paymentMethod === 'cash' && (
            <div style={{ color: '#64748B' }}>
              Tunai: Rp {lastTransaction.paidAmount?.toLocaleString('id-ID')} | Kembalian: Rp {lastTransaction.changeAmount?.toLocaleString('id-ID')}
            </div>
          )}
          {lastTransaction.paymentMethod === 'qris' && (
            <div style={{ color: '#2563EB' }}>QRIS</div>
          )}
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {customerPhone && (
              <button onClick={sendReceipt} style={btnStyle('#2563EB')}>
                <Send size={16} /> Kirim Struk
              </button>
            )}
            <button onClick={() => setShowReceipt(false)} style={btnStyle('#64748B')}>
              Transaksi Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)', gap: 0, fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Left: Product List */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid #E2E8F0' }}>
        {/* Search */}
        <div style={{ padding: 12, borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              value={search}
              onChange={e => searchProducts(e.target.value)}
              placeholder="Cari produk..."
              style={{ width: '100%', padding: '10px 12px 10px 40px', border: '1px solid #E2E8F0', borderRadius: 8, fontSize: 14, outline: 'none' }}
            />
          </div>
        </div>

        {/* Products Grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8, alignContent: 'start' }}>
          {filteredProducts.map(p => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: 12, textAlign: 'center', cursor: 'pointer', transition: '0.15s' }}
              onMouseOver={e => (e.currentTarget.style.borderColor = '#2563EB')}
              onMouseOut={e => (e.currentTarget.style.borderColor = '#E2E8F0')}
            >
              {p.imageUrl && <img src={p.imageUrl} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, marginBottom: 6 }} />}
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginBottom: 4, lineHeight: 1.2 }}>{p.name}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#2563EB' }}>Rp {p.price.toLocaleString('id-ID')}</div>
              {p.stock <= 10 && p.stock > 0 && <div style={{ fontSize: 10, color: '#F59E0B', marginTop: 2 }}>Tersisa {p.stock}</div>}
            </button>
          ))}
          {filteredProducts.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 32, color: '#94A3B8' }}>
              Produk tidak ditemukan
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div style={{ width: 380, display: 'flex', flexDirection: 'column', background: '#F8FAFC' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShoppingCart size={18} color="#2563EB" />
          <span style={{ fontWeight: 700, fontSize: 16 }}>Keranjang</span>
          <span style={{ marginLeft: 'auto', background: '#2563EB', color: '#fff', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
            {cart.reduce((s, c) => s + c.quantity, 0)}
          </span>
        </div>

        {/* Customer */}
        <div style={{ padding: '8px 16px', borderBottom: '1px solid #E2E8F0', display: 'flex', gap: 8 }}>
          <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Nama pelanggan" style={inputStyle} />
          <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="No. WA" style={{ ...inputStyle, width: 100 }} />
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px' }}>
          {cart.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>Rp {item.price.toLocaleString('id-ID')} × {item.quantity}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button onClick={() => updateQty(idx, -1)} style={qtyBtnStyle}><Minus size={12} /></button>
                <span style={{ minWidth: 24, textAlign: 'center', fontSize: 13, fontWeight: 600 }}>{item.quantity}</span>
                <button onClick={() => updateQty(idx, 1)} style={qtyBtnStyle}><Plus size={12} /></button>
                <button onClick={() => removeFromCart(idx)} style={{ ...qtyBtnStyle, background: '#FEE2E2', color: '#EF4444' }}><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <div style={{ textAlign: 'center', padding: 32, color: '#CBD5E1', fontSize: 14 }}>
              Keranjang kosong
            </div>
          )}
        </div>

        {/* Promo */}
        {cart.length > 0 && (
          <div style={{ padding: '8px 16px', borderTop: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={promoCode}
                onChange={e => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Kode promo"
                style={{ ...inputStyle, flex: 1, fontSize: 13 }}
              />
              <button onClick={applyPromo} style={{ ...qtyBtnStyle, background: '#FEF3C7', color: '#D97706', padding: '8px 12px', borderRadius: 6 }}>
                <Tag size={14} />
              </button>
            </div>
            {activePromo && (
              <div style={{ fontSize: 12, color: '#10B981', marginTop: 4 }}>
                ✓ {activePromo.name} — Diskon Rp {discountAmount.toLocaleString('id-ID')}
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        {cart.length > 0 && (
          <div style={{ padding: '0 16px 8px' }}>
            <input
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Catatan (opsional)"
              style={{ ...inputStyle, width: '100%', fontSize: 13 }}
            />
          </div>
        )}

        {/* Summary */}
        {cart.length > 0 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid #E2E8F0', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748B', marginBottom: 4 }}>
              <span>Subtotal</span><span>Rp {subtotal.toLocaleString('id-ID')}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#10B981', marginBottom: 4 }}>
                <span>Diskon</span><span>-Rp {discount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748B', marginBottom: 4 }}>
              <span>PPN ({taxRate}%)</span><span>Rp {taxAmount.toLocaleString('id-ID')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, color: '#1E293B', marginTop: 8, paddingTop: 8, borderTop: '2px solid #1E293B' }}>
              <span>TOTAL</span><span>Rp {total.toLocaleString('id-ID')}</span>
            </div>

            {/* Payment Method */}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button
                onClick={() => setPaymentMethod('cash')}
                style={{ ...payBtnStyle, background: paymentMethod === 'cash' ? '#2563EB' : '#fff', color: paymentMethod === 'cash' ? '#fff' : '#64748B', border: `1px solid ${paymentMethod === 'cash' ? '#2563EB' : '#E2E8F0'}` }}
              >
                <Banknote size={16} /> Tunai
              </button>
              <button
                onClick={() => setPaymentMethod('qris')}
                style={{ ...payBtnStyle, background: paymentMethod === 'qris' ? '#2563EB' : '#fff', color: paymentMethod === 'qris' ? '#fff' : '#64748B', border: `1px solid ${paymentMethod === 'qris' ? '#2563EB' : '#E2E8F0'}` }}
              >
                <QrCode size={16} /> QRIS
              </button>
            </div>

            {paymentMethod === 'cash' && (
              <div style={{ marginTop: 8 }}>
                <input
                  type="number"
                  value={paidAmount}
                  onChange={e => setPaidAmount(e.target.value)}
                  placeholder="Jumlah uang diterima"
                  style={{ ...inputStyle, width: '100%', fontSize: 15, fontWeight: 600 }}
                />
                {paidAmount && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#10B981', marginTop: 4 }}>
                    <span>Kembalian</span><span>Rp {change.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handlePayment}
              disabled={loading}
              style={{
                width: '100%',
                marginTop: 12,
                padding: '14px',
                background: loading ? '#94A3B8' : '#10B981',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 16,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Memproses...' : `Bayar Rp ${total.toLocaleString('id-ID')}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1px solid #E2E8F0',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
};

const qtyBtnStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  border: '1px solid #E2E8F0',
  borderRadius: 6,
  background: '#F8FAFC',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const payBtnStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
};

function btnStyle(color: string): React.CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '12px',
    background: color,
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
  };
}

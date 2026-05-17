import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth';
import { authApi } from '../services/api';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let resp;
      if (isRegister) {
        resp = await authApi.register({ email, password, name, tenantName, tenantSlug: tenantSlug || undefined });
      } else {
        resp = await authApi.login({ email, password });
      }

      const { token, user, tenant } = resp.data;
      setAuth(user, tenant, token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
      padding: 16,
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: 32,
        width: '100%',
        maxWidth: 400,
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#2563EB', marginBottom: 4 }}>KasirUMKM</div>
          <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>
            {isRegister ? 'Daftar toko baru' : 'Masuk ke akun Anda'}
          </p>
        </div>

        {error && (
          <div style={{ background: '#FEE2E2', color: '#EF4444', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isRegister && (
            <>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', display: 'block', marginBottom: 4 }}>Nama Lengkap</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  style={inputStyle}
                  placeholder="Lasuardi Permana"
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', display: 'block', marginBottom: 4 }}>Nama Toko</label>
                <input
                  value={tenantName}
                  onChange={e => setTenantName(e.target.value)}
                  required
                  style={inputStyle}
                  placeholder="Toko Lasuardi"
                />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', display: 'block', marginBottom: 4 }}>URL Toko <span style={{ color: '#94A3B8', fontWeight: 400 }}>(opsional)</span></label>
                <input
                  value={tenantSlug}
                  onChange={e => setTenantSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  style={inputStyle}
                  placeholder="tokolasuardi"
                />
                <p style={{ fontSize: 11, color: '#94A3B8', margin: '2px 0 0' }}>tokoku.kasirumkm.id/{tenantSlug || '...'}</p>
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', display: 'block', marginBottom: 4 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={inputStyle}
              placeholder="email@contoh.com"
            />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', display: 'block', marginBottom: 4 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                style={{ ...inputStyle, paddingRight: 44 }}
                placeholder="Min. 6 karakter"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 8,
              padding: '12px',
              background: loading ? '#94A3B8' : '#2563EB',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Memproses...' : isRegister ? 'Daftar Sekarang' : 'Masuk'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748B' }}>
          {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <button
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            style={{ background: 'none', border: 'none', color: '#2563EB', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
          >
            {isRegister ? 'Masuk' : 'Daftar'}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #E2E8F0',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

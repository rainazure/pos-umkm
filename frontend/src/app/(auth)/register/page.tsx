'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import api from '@/lib/api';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    namaBisnis: '',
    nama: '',
    email: '',
    telepon: '',
    password: '',
    konfirmasiPassword: '',
    slug: '',
  });
  const [error, setError] = useState('');
  const [slugTersedia, setSlugTersedia] = useState<boolean | null>(null);
  const [sedangCekSlug, setSedangCekSlug] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const { register, isLoading } = useAuthStore();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'ruangkasir.id';

  // Auto-generate slug dari nama bisnis jika belum diubah manual
  useEffect(() => {
    if (!slugManual) {
      const generated = slugify(form.namaBisnis);
      setForm((prev) => ({ ...prev, slug: generated }));
    }
  }, [form.namaBisnis, slugManual]);

  // Debounced availability check
  const cekKetersediaan = useCallback(
    (slug: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (!slug || slug.length < 3) {
        setSlugTersedia(null);
        setSedangCekSlug(false);
        return;
      }

      setSedangCekSlug(true);
      debounceRef.current = setTimeout(async () => {
        try {
          const res = await api.get(`/tenants/cek-subdomain/${slug}`);
          setSlugTersedia(res.data.tersedia);
        } catch {
          setSlugTersedia(null);
        } finally {
          setSedangCekSlug(false);
        }
      }, 500);
    },
    [],
  );

  // Cek setiap kali slug berubah
  useEffect(() => {
    cekKetersediaan(form.slug);
  }, [form.slug, cekKetersediaan]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSlugChange = (value: string) => {
    setSlugManual(true);
    const sanitized = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setForm((prev) => ({ ...prev, slug: sanitized }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.namaBisnis || !form.nama || !form.email || !form.password) {
      setError('Semua field wajib harus diisi');
      return;
    }

    if (form.password !== form.konfirmasiPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    if (form.password.length < 8) {
      setError('Password minimal 8 karakter');
      return;
    }

    if (form.slug && form.slug.length < 3) {
      setError('Subdomain minimal 3 karakter');
      return;
    }

    if (slugTersedia === false) {
      setError('Subdomain sudah digunakan, silakan pilih yang lain');
      return;
    }

    try {
      await register({
        tenant_name: form.namaBisnis,
        name: form.nama,
        email: form.email,
        phone: form.telepon,
        password: form.password,
        slug: form.slug || undefined,
      });
      window.location.href = '/dashboard';
    } catch {
      setError('Gagal mendaftar. Silakan coba lagi.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary">RuangKasir</CardTitle>
          <CardDescription>Daftarkan bisnis Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-danger/10 p-3 text-sm text-danger">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="namaBisnis">Nama Bisnis *</Label>
              <Input
                id="namaBisnis"
                placeholder="Nama toko atau usaha Anda"
                value={form.namaBisnis}
                onChange={(e) => handleChange('namaBisnis', e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="slug">Subdomain</Label>
              <div className="mt-1 flex items-center gap-1">
                <Input
                  id="slug"
                  placeholder="nama-toko"
                  value={form.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  className="flex-1"
                  minLength={3}
                  maxLength={48}
                />
                <span className="whitespace-nowrap text-sm text-muted">.{appDomain}</span>
              </div>
              {form.slug && (
                <div className="mt-1 flex items-center gap-1">
                  {sedangCekSlug && (
                    <span className="text-xs text-muted">Memeriksa...</span>
                  )}
                  {!sedangCekSlug && slugTersedia === true && (
                    <span className="text-xs text-green-600">&#10003; Tersedia</span>
                  )}
                  {!sedangCekSlug && slugTersedia === false && (
                    <span className="text-xs text-red-600">&#10007; Sudah digunakan</span>
                  )}
                </div>
              )}
              {form.slug && (
                <p className="mt-1 text-xs text-muted">
                  Alamat toko Anda: <strong>{form.slug}.{appDomain}</strong>
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="nama">Nama Pemilik *</Label>
              <Input
                id="nama"
                placeholder="Nama lengkap"
                value={form.nama}
                onChange={(e) => handleChange('nama', e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@contoh.com"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="telepon">Nomor Telepon</Label>
              <Input
                id="telepon"
                placeholder="08xxxxxxxxxx"
                value={form.telepon}
                onChange={(e) => handleChange('telepon', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="konfirmasiPassword">Konfirmasi Password *</Label>
              <Input
                id="konfirmasiPassword"
                type="password"
                placeholder="Ulangi password"
                value={form.konfirmasiPassword}
                onChange={(e) => handleChange('konfirmasiPassword', e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || slugTersedia === false}>
              {isLoading ? 'Memproses...' : 'Daftar'}
            </Button>
            <p className="text-center text-sm text-muted">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-primary hover:underline">
                Masuk
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

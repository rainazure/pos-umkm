'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';

export default function RegisterPage() {
  const [form, setForm] = useState({
    namaBisnis: '',
    nama: '',
    email: '',
    telepon: '',
    password: '',
    konfirmasiPassword: '',
  });
  const [error, setError] = useState('');
  const { register, isLoading } = useAuthStore();

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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

    try {
      await register({
        tenant_name: form.namaBisnis,
        name: form.nama,
        email: form.email,
        phone: form.telepon,
        password: form.password,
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
            <Button type="submit" className="w-full" disabled={isLoading}>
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

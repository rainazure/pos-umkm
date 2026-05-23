'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';
import { getTenantSlug } from '@/lib/tenant-context';
import api from '@/lib/api';

interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  logo_url: string | null;
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const { login, isLoading } = useAuthStore();

  // Fetch tenant info jika di subdomain tenant
  useEffect(() => {
    const slug = getTenantSlug();
    if (slug) {
      api
        .get(`/tenants/subdomain/${slug}`)
        .then((res) => setTenantInfo(res.data))
        .catch(() => setTenantInfo(null));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email dan password harus diisi');
      return;
    }

    try {
      await login(email, password);
      window.location.href = '/dashboard';
    } catch {
      setError('Email atau password salah');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {tenantInfo?.logo_url && (
            <div className="mb-3 flex justify-center">
              <img
                src={tenantInfo.logo_url}
                alt={tenantInfo.name}
                className="h-16 w-16 rounded-lg object-contain"
              />
            </div>
          )}
          <CardTitle className="text-2xl font-bold text-primary">
            {tenantInfo ? tenantInfo.name : 'RuangKasir'}
          </CardTitle>
          <CardDescription>
            {tenantInfo
              ? `Masuk ke ${tenantInfo.name}`
              : 'Masuk ke akun Anda'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-danger/10 p-3 text-sm text-danger">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>
            {!tenantInfo && (
              <p className="text-center text-sm text-muted">
                Belum punya akun?{' '}
                <Link href="/register" className="text-primary hover:underline">
                  Daftar Sekarang
                </Link>
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

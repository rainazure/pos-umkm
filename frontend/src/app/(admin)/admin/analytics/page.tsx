'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, TrendingUp, TrendingDown } from 'lucide-react';
import { formatRupiah } from '@/lib/format';

const metrik = [
  { label: 'MRR', nilai: 'Rp 45.750.000', perubahan: '+12%', naik: true, ikon: DollarSign },
  { label: 'ARR', nilai: 'Rp 549.000.000', perubahan: '+15%', naik: true, ikon: TrendingUp },
  { label: 'Tenant Aktif', nilai: '342', perubahan: '+8', naik: true, ikon: Users },
  { label: 'Churn Rate', nilai: '2.3%', perubahan: '-0.5%', naik: false, ikon: TrendingDown },
];

const signupBulanan = [
  { bulan: 'Jan', jumlah: 28 },
  { bulan: 'Feb', jumlah: 35 },
  { bulan: 'Mar', jumlah: 42 },
  { bulan: 'Apr', jumlah: 38 },
  { bulan: 'Mei', jumlah: 55 },
];

const distribusiPaket = [
  { paket: 'Free', jumlah: 120, persen: 35 },
  { paket: 'Basic', jumlah: 98, persen: 29 },
  { paket: 'Pro', jumlah: 75, persen: 22 },
  { paket: 'Business', jumlah: 39, persen: 11 },
  { paket: 'Enterprise', jumlah: 10, persen: 3 },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics SaaS</h1>
        <p className="text-sm text-muted">Metrik bisnis platform RuangKasir</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrik.map((m) => {
          const Icon = m.ikon;
          return (
            <Card key={m.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted">{m.label}</p>
                    <p className="text-xl font-bold">{m.nilai}</p>
                    <p className={`text-xs ${m.naik ? 'text-accent' : 'text-danger'}`}>
                      {m.perubahan} vs bulan lalu
                    </p>
                  </div>
                  <div className={`rounded-lg p-2 ${m.naik ? 'bg-accent/10' : 'bg-danger/10'}`}>
                    <Icon className={`h-5 w-5 ${m.naik ? 'text-accent' : 'text-danger'}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Signup Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pendaftaran Baru per Bulan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-4">
              {signupBulanan.map((item) => (
                <div key={item.bulan} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-xs font-medium">{item.jumlah}</span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-primary to-primary/60"
                    style={{ height: `${(item.jumlah / 55) * 100}%` }}
                  />
                  <span className="text-xs text-muted">{item.bulan}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Plan Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Distribusi Paket</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {distribusiPaket.map((item) => (
                <div key={item.paket} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{item.paket}</span>
                    <span className="text-muted">{item.jumlah} tenant ({item.persen}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${item.persen}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary">RuangKasir</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-muted hover:text-foreground"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
            >
              Daftar Gratis
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Kasir Digital untuk{' '}
            <span className="text-primary">UMKM Indonesia</span>
          </h1>
          <p className="mt-6 text-lg text-muted">
            RuangKasir membantu Anda mengelola penjualan, stok, dan laporan bisnis
            dengan mudah. Mulai gratis, tanpa kartu kredit.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="rounded-md bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-primary-700"
            >
              Mulai Sekarang
            </Link>
            <Link
              href="#fitur"
              className="rounded-md border border-primary px-6 py-3 text-base font-semibold text-primary hover:bg-primary-50"
            >
              Lihat Fitur
            </Link>
          </div>
        </div>

        <section id="fitur" className="mt-24 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'POS Cepat', desc: 'Proses transaksi dalam hitungan detik' },
            { title: 'Multi Outlet', desc: 'Kelola banyak cabang dalam satu dashboard' },
            { title: 'Laporan Lengkap', desc: 'Pantau omzet dan profit real-time' },
            { title: 'QRIS & E-Wallet', desc: 'Terima pembayaran digital dengan mudah' },
            { title: 'Manajemen Stok', desc: 'Stok otomatis berkurang saat penjualan' },
            { title: 'Struk WhatsApp', desc: 'Kirim struk langsung ke pelanggan via WA' },
          ].map((fitur) => (
            <div key={fitur.title} className="rounded-lg border bg-card p-6">
              <h3 className="text-lg font-semibold text-foreground">{fitur.title}</h3>
              <p className="mt-2 text-sm text-muted">{fitur.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

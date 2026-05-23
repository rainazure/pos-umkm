'use client';

export default function KasirPage() {
  return (
    <div className="flex h-screen">
      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Cari produk atau scan barcode..."
            className="w-full rounded-md border border-input px-4 py-2 text-sm placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="flex flex-col items-center rounded-lg border bg-card p-4 text-center hover:border-primary cursor-pointer">
            <div className="h-16 w-16 rounded-md bg-secondary" />
            <p className="mt-2 text-sm font-medium text-foreground">Produk Contoh</p>
            <p className="text-xs text-muted">Rp 15.000</p>
          </div>
        </div>
      </div>

      {/* Cart Panel */}
      <div className="flex w-96 flex-col border-l bg-card">
        <div className="border-b p-4">
          <h2 className="text-lg font-semibold text-foreground">Keranjang</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-center text-sm text-muted">Keranjang kosong</p>
        </div>

        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span className="font-medium">Rp 0</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Diskon</span>
            <span className="font-medium">Rp 0</span>
          </div>
          <div className="flex justify-between text-base font-bold">
            <span>Total</span>
            <span className="text-primary">Rp 0</span>
          </div>
          <button className="w-full rounded-md bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-700">
            Bayar
          </button>
        </div>
      </div>
    </div>
  );
}

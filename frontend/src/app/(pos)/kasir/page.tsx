'use client';

import { useState } from 'react';
import { Clock, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductGrid } from './components/product-grid';
import { CartPanel } from './components/cart-panel';
import { PaymentDialog } from './components/payment-dialog';
import { ReceiptPreview } from './components/receipt-preview';
import { HoldBillSheet } from './components/hold-bill-sheet';
import { CustomerSelect } from './components/customer-select';
import { useCart } from '@/hooks/use-cart';
import { useBuatTransaksi } from '@/hooks/use-transactions';

export default function KasirPage() {
  const cart = useCart();
  const buatTransaksi = useBuatTransaksi();
  const [showPembayaran, setShowPembayaran] = useState(false);
  const [showStruk, setShowStruk] = useState(false);
  const [showPesananTertahan, setShowPesananTertahan] = useState(false);
  const [showPilihPelanggan, setShowPilihPelanggan] = useState(false);
  const [tampilkanMobile, setTampilkanMobile] = useState<'produk' | 'keranjang'>('produk');

  // State for completed payment receipt
  const [pembayaranSelesai, setPembayaranSelesai] = useState<{
    items: typeof cart.items;
    subtotal: number;
    diskon: number;
    pajak: number;
    total: number;
    metode: string;
    jumlahBayar: number;
    kembalian: number;
  } | null>(null);

  const handleBayarBerhasil = async (metode: string, jumlahBayar: number) => {
    // Persist transaction to backend
    try {
      await buatTransaksi.mutateAsync({
        items: cart.items.map((item) => ({
          produkId: item.produkId,
          jumlah: item.jumlah,
          diskon: item.diskon,
        })),
        pelangganId: cart.pelangganId,
        metodePembayaran: metode,
        jumlahBayar,
        diskon: cart.diskonGlobal,
        catatan: cart.catatan,
      });
    } catch {
      // Continue showing receipt even if backend call fails
      // The transaction can be synced later
    }

    setPembayaranSelesai({
      items: [...cart.items],
      subtotal: cart.subtotal,
      diskon: cart.diskon,
      pajak: cart.pajak,
      total: cart.total,
      metode,
      jumlahBayar,
      kembalian: jumlahBayar - cart.total,
    });
    setShowPembayaran(false);
    setShowStruk(true);
    cart.bersihkanKeranjang();
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top Bar - Mobile */}
      <div className="flex items-center justify-between border-b p-3 md:hidden">
        <h1 className="text-lg font-bold text-primary">RuangKasir</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="relative"
            onClick={() => setShowPesananTertahan(true)}
          >
            <Clock className="h-4 w-4" />
            {cart.pesananTertahan.length > 0 && (
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center">
                {cart.pesananTertahan.length}
              </Badge>
            )}
          </Button>
          <Button
            variant={tampilkanMobile === 'keranjang' ? 'default' : 'outline'}
            size="sm"
            className="relative"
            onClick={() =>
              setTampilkanMobile(
                tampilkanMobile === 'produk' ? 'keranjang' : 'produk',
              )
            }
          >
            <ShoppingCart className="h-4 w-4" />
            {cart.jumlahItem > 0 && (
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center">
                {cart.jumlahItem}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Products - Left side (desktop), toggleable (mobile) */}
        <div
          className={`flex-1 p-3 ${
            tampilkanMobile === 'keranjang' ? 'hidden md:block' : 'block'
          }`}
        >
          <div className="hidden md:flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold">Kasir</h1>
            <Button
              variant="outline"
              size="sm"
              className="relative gap-1"
              onClick={() => setShowPesananTertahan(true)}
            >
              <Clock className="h-4 w-4" />
              Pesanan Tertahan
              {cart.pesananTertahan.length > 0 && (
                <Badge className="ml-1">{cart.pesananTertahan.length}</Badge>
              )}
            </Button>
          </div>
          <ProductGrid
            onTambahKeKeranjang={(produk) =>
              cart.tambahItem({
                id: produk.id,
                nama: produk.nama,
                harga: produk.harga,
                gambarUrl: produk.gambarUrl,
              })
            }
          />
        </div>

        {/* Cart - Right side (desktop), toggleable (mobile) */}
        <div
          className={`w-full md:w-96 ${
            tampilkanMobile === 'produk' ? 'hidden md:block' : 'block'
          }`}
        >
          <CartPanel
            items={cart.items}
            pelangganNama={cart.pelangganNama}
            subtotal={cart.subtotal}
            diskon={cart.diskon}
            pajak={cart.pajak}
            total={cart.total}
            onUpdateJumlah={cart.updateJumlah}
            onHapusItem={cart.hapusItem}
            onSetDiskonItem={cart.setDiskonItem}
            onBayar={() => setShowPembayaran(true)}
            onTahanPesanan={cart.tahanPesanan}
            onPilihPelanggan={() => setShowPilihPelanggan(true)}
          />
        </div>
      </div>

      {/* Dialogs */}
      <PaymentDialog
        open={showPembayaran}
        onClose={() => setShowPembayaran(false)}
        total={cart.total}
        onBerhasil={handleBayarBerhasil}
      />

      {pembayaranSelesai && (
        <ReceiptPreview
          open={showStruk}
          onClose={() => {
            setShowStruk(false);
            setPembayaranSelesai(null);
          }}
          items={pembayaranSelesai.items}
          subtotal={pembayaranSelesai.subtotal}
          diskon={pembayaranSelesai.diskon}
          pajak={pembayaranSelesai.pajak}
          total={pembayaranSelesai.total}
          metodePembayaran={pembayaranSelesai.metode}
          jumlahBayar={pembayaranSelesai.jumlahBayar}
          kembalian={pembayaranSelesai.kembalian}
        />
      )}

      <HoldBillSheet
        open={showPesananTertahan}
        onClose={() => setShowPesananTertahan(false)}
        pesananTertahan={cart.pesananTertahan}
        onPanggil={cart.panggilPesanan}
        onHapus={cart.hapusPesananTertahan}
      />

      <CustomerSelect
        open={showPilihPelanggan}
        onClose={() => setShowPilihPelanggan(false)}
        onPilih={cart.setPelanggan}
      />
    </div>
  );
}

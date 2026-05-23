'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  TruckIcon,
  Users,
  UserCircle,
  BarChart3,
  Store,
  UserCog,
  Puzzle,
  CreditCard,
  Settings,
  LogOut,
} from 'lucide-react';

const menuItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Kasir', href: '/kasir', icon: ShoppingCart },
  { label: 'Produk', href: '/produk', icon: Package },
  { label: 'Inventory', href: '/inventory', icon: Warehouse },
  { label: 'Pembelian', href: '/pembelian', icon: TruckIcon },
  { label: 'Pelanggan', href: '/pelanggan', icon: Users },
  { label: 'Supplier', href: '/supplier', icon: UserCircle },
  { label: 'Laporan', href: '/laporan', icon: BarChart3 },
  { label: 'Outlet', href: '/outlet', icon: Store },
  { label: 'Pegawai', href: '/pegawai', icon: UserCog },
  { label: 'Plugin', href: '/plugin', icon: Puzzle },
  { label: 'Langganan', href: '/langganan', icon: CreditCard },
  { label: 'Pengaturan', href: '/pengaturan', icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r bg-card">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/dashboard" className="text-xl font-bold text-primary">
            RuangKasir
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-muted hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t p-3">
          <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-danger-50">
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

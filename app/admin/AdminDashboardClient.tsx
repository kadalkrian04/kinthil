'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Smartphone,
  LayoutDashboard,
  BarChart3,
  FileText,
  LogOut,
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Search,
  Plus,
  Eye,
  Trash2,
  X,
  CheckCircle2,
  ExternalLink,
  Menu,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';

export interface TransactionItem {
  id: number;
  type: 'IN' | 'OUT';
  category: string;
  title: string;
  imei: string | null;
  amount: number;
  payment_method: string;
  notes: string | null;
  transaction_date: string;
}

const IN_CATEGORIES = [
  'Penjualan HP',
  'Tukar Tambah (Selisih Masuk)',
  'Penjualan Aksesoris',
  'Modal Tambahan',
  'Pemasukan Lainnya',
];

const OUT_CATEGORIES = [
  'Kulakan / Beli Unit HP',
  'Tukar Tambah (Selisih Keluar)',
  'Service / Sparepart',
  'Beli Aksesoris / Kelengkapan',
  'Operasional & Ongkir',
  'Pengeluaran Lainnya',
];

function formatRupiah(angka: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka);
}

type NavTab = 'dashboard' | 'reports' | 'invoice';
type PeriodOption = '1M' | '3M' | '6M' | 'ALL';

const PERIOD_LABELS: Record<PeriodOption, string> = {
  '1M': '1 Bulan Terakhir',
  '3M': '3 Bulan Terakhir',
  '6M': '6 Bulan Terakhir',
  ALL: 'Semua Periode',
};

function getCutoffDateString(period: PeriodOption): string | null {
  if (period === 'ALL') return null;
  const months = period === '1M' ? 1 : period === '3M' ? 3 : 6;
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AdminDashboardClient({
  initialTransactions,
  adminName,
}: {
  initialTransactions: TransactionItem[];
  adminName: string;
}) {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [transactions, setTransactions] =
    useState<TransactionItem[]>(initialTransactions);

  // Dashboard Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');

  // Reports Filters (1 Bulan, 3 Bulan, 6 Bulan, Semua)
  const [reportPeriod, setReportPeriod] = useState<PeriodOption>('1M');
  const [reportFlowFilter, setReportFlowFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');

  // Modal Tambah Transaksi
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [type, setType] = useState<'IN' | 'OUT'>('IN');
  const [category, setCategory] = useState(IN_CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [imei, setImei] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('TRANSFER');
  const [transactionDate, setTransactionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Modal Detail Transaksi
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);
  const [toast, setToast] = useState('');

  function openAddModal(defaultType: 'IN' | 'OUT' = 'IN') {
    setType(defaultType);
    setCategory(defaultType === 'IN' ? IN_CATEGORIES[0] : OUT_CATEGORIES[0]);
    setTitle('');
    setImei('');
    setAmount('');
    setNotes('');
    setIsAddOpen(true);
  }

  function handleTypeSwitch(newType: 'IN' | 'OUT') {
    setType(newType);
    setCategory(newType === 'IN' ? IN_CATEGORIES[0] : OUT_CATEGORIES[0]);
  }

  // Ringkasan Keseluruhan untuk Dashboard
  const summary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    for (const t of transactions) {
      if (t.type === 'IN') totalIn += t.amount;
      else totalOut += t.amount;
    }
    return {
      balance: totalIn - totalOut,
      totalIn,
      totalOut,
      count: transactions.length,
    };
  }, [transactions]);

  // Filter Data untuk Tab Dashboard
  const dashboardTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      if (
        paymentFilter !== 'ALL' &&
        t.payment_method.toUpperCase() !== paymentFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          (t.imei || '').toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, typeFilter, paymentFilter, searchQuery]);

  // Data Terfilter untuk Tab Reports (1M / 3M / 6M / ALL)
  const periodTransactions = useMemo(() => {
    const cutoff = getCutoffDateString(reportPeriod);
    return transactions.filter((t) => {
      if (cutoff && t.transaction_date < cutoff) return false;
      return true;
    });
  }, [transactions, reportPeriod]);

  const reportSummary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let inCount = 0;
    let outCount = 0;

    for (const t of periodTransactions) {
      if (t.type === 'IN') {
        totalIn += t.amount;
        inCount++;
      } else {
        totalOut += t.amount;
        outCount++;
      }
    }

    return {
      totalIn,
      totalOut,
      netBalance: totalIn - totalOut,
      inCount,
      outCount,
      totalCount: periodTransactions.length,
    };
  }, [periodTransactions]);

  const reportBreakdownRows = useMemo(() => {
    if (reportFlowFilter === 'ALL') return periodTransactions;
    return periodTransactions.filter((t) => t.type === reportFlowFilter);
  }, [periodTransactions, reportFlowFilter]);

  // Export Laporan ke Excel (CSV)
  function handleExportCSV() {
    const headers = [
      'Tanggal',
      'No Ref',
      'Jenis Arus',
      'Kategori',
      'Unit HP / Keterangan',
      'IMEI / SN',
      'Metode Bayar',
      'Catatan',
      'Nominal (Rp)',
    ];

    const rows = reportBreakdownRows.map((t) => [
      t.transaction_date,
      `TRX-${String(t.id).padStart(4, '0')}`,
      t.type === 'IN' ? 'UANG MASUK' : 'UANG KELUAR',
      `"${t.category.replace(/"/g, '""')}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${(t.imei || '-').replace(/"/g, '""')}"`,
      t.payment_method,
      `"${(t.notes || '-').replace(/"/g, '""')}"`,
      t.type === 'IN' ? t.amount : -t.amount,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan-IrsandGadget-${reportPeriod}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Export Laporan ke PDF (Print Browser)
  function handleExportPDF() {
    window.print();
  }

  async function handleSaveTransaction(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/\D/g, ''));
    if (!title.trim() || numericAmount <= 0) return;

    setSaving(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          category,
          title: title.trim(),
          imei: imei.trim(),
          amount: numericAmount,
          payment_method: paymentMethod,
          notes: notes.trim(),
          transaction_date: transactionDate,
        }),
      });

      const data = await res.json();
      if (res.ok && data.transaction) {
        setTransactions((prev) => [data.transaction, ...prev]);
        setIsAddOpen(false);
        setToast('Transaksi berhasil dicatat ke database!');
        setTimeout(() => setToast(''), 3000);
      } else {
        alert(data.error || 'Gagal menyimpan transaksi.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Hapus catatan transaksi ini dari database?')) return;
    try {
      const res = await fetch(`/api/transactions?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        if (selectedTx?.id === id) setSelectedTx(null);
      }
    } catch {
      alert('Gagal menghapus data.');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: 'invoice',
      label: 'Invoice',
      icon: <FileText className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#f5f8fd] text-slate-900">
      {/* Print Styles untuk Export PDF rapi */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; }
          .print-area { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
        }
      `}</style>

      {/* Overlay Mobile Sidebar */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="no-print fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* SIDEBAR KIRI */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-md shadow-blue-600/20">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900 uppercase">
              IRSAND GADGET
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              Management System
            </p>
          </div>
        </div>

        {/* Menu Navigasi */}
        <nav className="flex-1 space-y-1.5 px-4 pt-2">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold transition ${
                  active
                    ? 'bg-blue-50 text-blue-600 shadow-2xs'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tombol Logout Permanen di Bawah Sidebar */}
        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* AREA KONTEN KANAN */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                {activeNav === 'dashboard' && 'Dashboard'}
                {activeNav === 'reports' && 'Financial Reports'}
                {activeNav === 'invoice' && 'Generator Invoice'}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {activeNav === 'reports'
                  ? 'Laporan gabungan uang masuk & uang keluar per periode'
                  : 'Ringkasan arus kas dan aktivitas penjualan IRSAND GADGET'}
              </p>
            </div>
          </div>

          {/* Kanan Top Bar */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 sm:inline-flex"
            >
              <span>Lihat Web</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div className="flex items-center gap-2.5 rounded-2xl border border-blue-100 bg-blue-50/60 px-3 py-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-xs font-extrabold text-white uppercase">
                {adminName.slice(0, 2)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-slate-900 capitalize">
                  {adminName}
                </p>
                <p className="text-[10px] font-semibold text-blue-600">
                  IRSAND GADGET
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Toast Notifikasi */}
        {toast && (
          <div className="no-print mx-4 mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 sm:mx-8">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* MAIN WORKSPACE */}
        <main className="flex-1 space-y-6 p-4 sm:p-8">
          {/* ================= VIEW 1: DASHBOARD ================= */}
          {activeNav === 'dashboard' && (
            <>
              {/* 4 Kartu Statistik Atas */}
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Wallet className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Saldo Kas Bersih
                    </p>
                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900">
                      {formatRupiah(summary.balance)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Selisih masuk & keluar
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Total Uang Masuk
                    </p>
                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900">
                      {formatRupiah(summary.totalIn)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Penjualan & pemasukan
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                    <TrendingDown className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Total Uang Keluar
                    </p>
                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-900">
                      {formatRupiah(summary.totalOut)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Kulakan & operasional
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xs">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                    <Receipt className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Total Transaksi
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                      {summary.count} Catatan
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Tersimpan di NeonDB
                    </p>
                  </div>
                </div>
              </section>

              {/* Tabel Transaksi Terbaru */}
              <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-2xs">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 xl:flex-row xl:items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Riwayat Transaksi & Penjualan
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Catat semua uang masuk dan keluar harian toko
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari unit HP / IMEI..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-xs"
                      />
                    </div>

                    <select
                      value={typeFilter}
                      onChange={(e) =>
                        setTypeFilter(e.target.value as 'ALL' | 'IN' | 'OUT')
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="ALL">Semua Arus</option>
                      <option value="IN">Uang Masuk</option>
                      <option value="OUT">Uang Keluar</option>
                    </select>

                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="ALL">All Payments</option>
                      <option value="TRANSFER">Transfer</option>
                      <option value="CASH">Cash</option>
                      <option value="QRIS">QRIS</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => openAddModal('IN')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Catat Transaksi</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        <th className="px-6 py-3.5">TANGGAL & REF</th>
                        <th className="px-6 py-3.5">KATEGORI</th>
                        <th className="px-6 py-3.5">UNIT HP / IMEI</th>
                        <th className="px-6 py-3.5">STATUS & METODE</th>
                        <th className="px-6 py-3.5 text-right">NOMINAL (RP)</th>
                        <th className="px-6 py-3.5 text-center">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {dashboardTransactions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-slate-400"
                          >
                            Belum ada data transaksi. Klik{' '}
                            <span className="font-bold text-blue-600">
                              + Catat Transaksi
                            </span>{' '}
                            untuk mulai mencatat uang masuk atau keluar.
                          </td>
                        </tr>
                      ) : (
                        dashboardTransactions.map((item) => (
                          <tr
                            key={item.id}
                            className="transition hover:bg-blue-50/30"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <p className="font-bold text-slate-900">
                                TRX-{String(item.id).padStart(4, '0')}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {item.transaction_date}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <p className="font-bold text-slate-800">
                                {item.category}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                                {item.notes || '-'}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <p className="font-extrabold text-slate-900 uppercase">
                                {item.title}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                                {item.imei || '-'}
                              </p>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                    item.type === 'IN'
                                      ? 'bg-emerald-50 text-emerald-600'
                                      : 'bg-rose-50 text-rose-600'
                                  }`}
                                >
                                  {item.type === 'IN' ? 'MASUK' : 'KELUAR'}
                                </span>
                                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 uppercase">
                                  {item.payment_method}
                                </span>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <span
                                className={`text-sm font-extrabold ${
                                  item.type === 'IN'
                                    ? 'text-slate-900'
                                    : 'text-rose-600'
                                }`}
                              >
                                {item.type === 'OUT' ? '- ' : ''}
                                {formatRupiah(item.amount)}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedTx(item)}
                                  title="Lihat Detail"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-600 transition hover:bg-blue-600 hover:text-white"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  title="Hapus"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50/70 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* ================= VIEW 2: FINANCIAL REPORTS (GABUNGAN MASUK & KELUAR) ================= */}
          {activeNav === 'reports' && (
            <div className="space-y-6">
              {/* Top Report Header Card (Seperti Contoh Gambar) */}
              <section className="print-area flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                    Financial Reports
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Laporan gabungan uang masuk & uang keluar IRSAND GADGET
                  </p>
                </div>

                {/* Filter Periode (1, 3, 6 Bulan) + Export CSV & PDF */}
                <div className="no-print flex flex-wrap items-center gap-2.5">
                  <select
                    value={reportPeriod}
                    onChange={(e) =>
                      setReportPeriod(e.target.value as PeriodOption)
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="1M">Last 1 Month (1 Bulan)</option>
                    <option value="3M">Last 3 Months (3 Bulan)</option>
                    <option value="6M">Last 6 Months (6 Bulan)</option>
                    <option value="ALL">All Time (Semua)</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Excel (CSV)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Export PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAddModal('IN')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Catat Kas</span>
                  </button>
                </div>
              </section>

              {/* 3 Kartu Ringkasan Periode (Uang Masuk, Uang Keluar, Saldo Bersih) */}
              <section className="grid gap-4 md:grid-cols-3">
                {/* Card 1: Total Uang Masuk */}
                <div className="print-area rounded-2xl border border-blue-100/80 bg-gradient-to-br from-blue-50/70 via-white to-white p-6 shadow-2xs">
                  <p className="text-xs font-bold text-blue-600">
                    Total Uang Masuk
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tracking-tight text-blue-700 sm:text-3xl">
                    {formatRupiah(reportSummary.totalIn)}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-blue-500">
                    Filter: {PERIOD_LABELS[reportPeriod]} ({reportSummary.inCount}{' '}
                    transaksi)
                  </p>
                </div>

                {/* Card 2: Total Uang Keluar */}
                <div className="print-area rounded-2xl border border-rose-100/80 bg-gradient-to-br from-rose-50/60 via-white to-white p-6 shadow-2xs">
                  <p className="text-xs font-bold text-rose-600">
                    Total Uang Keluar
                  </p>
                  <p className="mt-2 text-2xl font-extrabold tracking-tight text-rose-600 sm:text-3xl">
                    {formatRupiah(reportSummary.totalOut)}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-rose-500">
                    Filter: {PERIOD_LABELS[reportPeriod]} ({reportSummary.outCount}{' '}
                    transaksi)
                  </p>
                </div>

                {/* Card 3: Selisih / Saldo Bersih Periode */}
                <div className="print-area rounded-2xl border border-sky-100/80 bg-gradient-to-br from-sky-50/70 via-white to-white p-6 shadow-2xs">
                  <p className="text-xs font-bold text-slate-600">
                    Selisih Bersih ({PERIOD_LABELS[reportPeriod]})
                  </p>
                  <p
                    className={`mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl ${
                      reportSummary.netBalance >= 0
                        ? 'text-slate-900'
                        : 'text-rose-600'
                    }`}
                  >
                    {formatRupiah(reportSummary.netBalance)}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-blue-600">
                    Total {reportSummary.totalCount} catatan masuk & keluar
                  </p>
                </div>
              </section>

              {/* Detailed Breakdown Card */}
              <section className="print-area overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Detailed Breakdown
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Rincian gabungan seluruh uang masuk dan keluar pada{' '}
                      {PERIOD_LABELS[reportPeriod]}
                    </p>
                  </div>

                  {/* Filter Cepat Semua / Masuk / Keluar */}
                  <div className="no-print flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
                    {(
                      [
                        { id: 'ALL', label: 'Semua' },
                        { id: 'IN', label: 'Uang Masuk' },
                        { id: 'OUT', label: 'Uang Keluar' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setReportFlowFilter(tab.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          reportFlowFilter === tab.id
                            ? 'bg-white text-blue-600 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        <th className="px-6 py-3.5">DATE</th>
                        <th className="px-6 py-3.5">REF NO.</th>
                        <th className="px-6 py-3.5">ARUS & KATEGORI</th>
                        <th className="px-6 py-3.5">UNIT HP / KETERANGAN</th>
                        <th className="px-6 py-3.5 text-right">AMOUNT (RP)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {reportBreakdownRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-6 py-12 text-center text-slate-400"
                          >
                            Tidak ada catatan transaksi pada periode{' '}
                            <span className="font-bold text-slate-600">
                              {PERIOD_LABELS[reportPeriod]}
                            </span>
                            .
                          </td>
                        </tr>
                      ) : (
                        reportBreakdownRows.map((item) => (
                          <tr
                            key={item.id}
                            className="transition hover:bg-blue-50/30"
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                              {item.transaction_date}
                            </td>
                            <td className="px-6 py-4 font-bold whitespace-nowrap text-slate-900">
                              TRX-{String(item.id).padStart(4, '0')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                    item.type === 'IN'
                                      ? 'bg-emerald-50 text-emerald-600'
                                      : 'bg-rose-50 text-rose-600'
                                  }`}
                                >
                                  {item.type === 'IN' ? 'MASUK' : 'KELUAR'}
                                </span>
                                <span className="font-semibold text-slate-700">
                                  {item.category}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-bold text-slate-900 uppercase">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {item.imei ? `IMEI: ${item.imei} • ` : ''}
                                {item.notes || item.payment_method}
                              </p>
                            </td>
                            <td className="px-6 py-4 text-right whitespace-nowrap">
                              <span
                                className={`text-sm font-extrabold ${
                                  item.type === 'IN'
                                    ? 'text-blue-600'
                                    : 'text-rose-600'
                                }`}
                              >
                                {item.type === 'IN' ? '+' : '-'}
                                {formatRupiah(item.amount)}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ================= VIEW 3: INVOICE ================= */}
          {activeNav === 'invoice' && (
            <div className="rounded-3xl border border-slate-200/70 bg-white p-10 text-center shadow-2xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <FileText className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-slate-900">
                Modul Cetak Invoice IRSAND GADGET
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
                Tabel database <code>invoices</code> dan{' '}
                <code>invoice_items</code> di NeonDB sudah siap. Kabarin kalau
                mau langsung kita pasang form pembuatan & cetak PDF
                invoice-nya di menu ini.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* MODAL TAMBAH TRANSAKSI */}
      {isAddOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-slate-900">
                Catat Arus Kas Baru
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Switcher Uang Masuk / Keluar */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTypeSwitch('IN')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  type === 'IN'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                + Uang Masuk
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('OUT')}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  type === 'OUT'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                - Uang Keluar
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {(type === 'IN' ? IN_CATEGORIES : OUT_CATEGORIES).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Nama Unit HP / Keterangan
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: iPhone 15 Pro 256GB Natural"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Nominal (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="14500000"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    IMEI / SN (Opsional)
                  </label>
                  <input
                    type="text"
                    value={imei}
                    onChange={(e) => setImei(e.target.value)}
                    placeholder="356789..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Metode Bayar
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="TRANSFER">Transfer Bank</option>
                    <option value="CASH">Cash / Tunai</option>
                    <option value="QRIS">QRIS</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Nama Pembeli / Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Pembeli a/n Budi - Fullset"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition disabled:opacity-60 ${
                    type === 'IN'
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {saving ? 'Menyimpan...' : 'Simpan Catatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL TRANSAKSI */}
      {selectedTx && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-blue-600">
                  TRX-{String(selectedTx.id).padStart(4, '0')}
                </p>
                <h3 className="text-base font-extrabold text-slate-900">
                  Detail Catatan Kas
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Jenis Arus</span>
                <span
                  className={`font-bold ${
                    selectedTx.type === 'IN'
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {selectedTx.type === 'IN' ? 'Uang Masuk' : 'Uang Keluar'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tanggal</span>
                <span className="font-semibold text-slate-800">
                  {selectedTx.transaction_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Kategori</span>
                <span className="font-semibold text-slate-800">
                  {selectedTx.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Unit / Keterangan</span>
                <span className="font-bold text-slate-900">
                  {selectedTx.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">IMEI / SN</span>
                <span className="font-mono text-slate-700">
                  {selectedTx.imei || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Metode Bayar</span>
                <span className="font-semibold text-slate-800">
                  {selectedTx.payment_method}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Catatan</span>
                <span className="text-right text-slate-700">
                  {selectedTx.notes || '-'}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-bold text-slate-500">Total Nominal</span>
                <span className="text-base font-extrabold text-blue-600">
                  {formatRupiah(selectedTx.amount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTx(null)}
              className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
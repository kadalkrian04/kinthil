'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Globe,
  User,
  LogOut,
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Search,
  Plus,
  Eye,
  EyeOff,
  Trash2,
  X,
  CheckCircle2,
  ExternalLink,
  Menu,
  FileSpreadsheet,
  Printer,
  MessageCircle,
  ShieldCheck,
  PenTool,
  KeyRound,
  Store,
  AlertCircle,
  RotateCcw,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import type { LandingContent, ShowcaseItem } from '../../lib/landing';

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

export interface InvoiceProductItem {
  id?: number;
  invoice_id?: number;
  item_name: string;
  imei_sn: string | null;
  condition: string;
  warranty: string;
  qty: number;
  price: number;
}

export interface InvoiceRecord {
  id: number;
  invoice_number: string;
  customer_name: string;
  customer_phone: string | null;
  payment_method: string;
  status: string;
  total_amount: number;
  notes: string | null;
  invoice_date: string;
  buyer_signature: string | null;
  seller_signature: string | null;
  items: InvoiceProductItem[];
}

export interface AdminProfileData {
  id: number;
  username: string;
  display_name: string;
  store_name: string;
  whatsapp_number: string;
  instagram_handle: string;
  role: 'owner' | 'seller';
}

export interface SellerAccountItem {
  id: number;
  username: string;
  display_name: string;
  role: 'seller';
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

function generateInvoiceNo(count: number, userId: number) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const seq = String(count + 1).padStart(3, '0');
  return `INV-IG${userId}-${y}${m}${d}-${seq}`;
}

type NavTab = 'dashboard' | 'reports' | 'invoice' | 'landing' | 'profile';
type PeriodOption = '1M' | '3M' | '6M' | 'ALL';
type PaperSize = 'A4' | 'A5';
type ShowcaseKey = 'iphone' | 'android' | 'tradein';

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
  initialInvoices,
  initialProfile,
  initialSellers,
  initialLanding,
  defaultLanding,
}: {
  initialTransactions: TransactionItem[];
  initialInvoices: InvoiceRecord[];
  initialProfile: AdminProfileData;
  initialSellers: SellerAccountItem[];
  initialLanding: LandingContent;
  defaultLanding: LandingContent;
}) {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [transactions, setTransactions] =
    useState<TransactionItem[]>(initialTransactions);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initialInvoices);
  const [profile, setProfile] = useState<AdminProfileData>(initialProfile);
  const [sellers, setSellers] = useState<SellerAccountItem[]>(initialSellers);

  const isOwner = profile.role === 'owner';

  // Landing Page Editor State
  const [landingDraft, setLandingDraft] =
    useState<LandingContent>(initialLanding);
  const [editShowcaseTab, setEditShowcaseTab] = useState<ShowcaseKey>('iphone');
  const [savingLanding, setSavingLanding] = useState(false);

  // Dashboard Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');

  // Reports Filters
  const [reportPeriod, setReportPeriod] = useState<PeriodOption>('1M');
  const [reportFlowFilter, setReportFlowFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');

  // Modal Tambah Transaksi Kas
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

  // Modal Detail Transaksi Kas
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  // Invoice States
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false);
  const [invNumber, setInvNumber] = useState(() =>
    generateInvoiceNo(initialInvoices.length, initialProfile.id)
  );
  const [invDate, setInvDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [invPaymentMethod, setInvPaymentMethod] = useState('TRANSFER');
  const [invStatus, setInvStatus] = useState('LUNAS');
  const [invNotes, setInvNotes] = useState(
    'Garansi toko berlaku jika segel utuh dan bukan kerusakan akibat pemakaian (jatuh / terkena cairan).'
  );
  const [buyerSignature, setBuyerSignature] = useState<string | null>(null);
  const [sellerSignature, setSellerSignature] = useState<string | null>(null);
  const [autoRecordCash, setAutoRecordCash] = useState(true);
  const [invItems, setInvItems] = useState<
    {
      item_name: string;
      imei_sn: string;
      condition: string;
      warranty: string;
      qty: number;
      price: string;
    }[]
  >([
    {
      item_name: '',
      imei_sn: '',
      condition: 'SECOND',
      warranty: '7 Hari',
      qty: 1,
      price: '',
    },
  ]);
  const [savingInvoice, setSavingInvoice] = useState(false);

  // Preview & Paper Size & COD Signature Modal
  const [previewInvoice, setPreviewInvoice] = useState<InvoiceRecord | null>(
    null
  );
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [isCodSignOpen, setIsCodSignOpen] = useState(false);
  const [codBuyerSig, setCodBuyerSig] = useState<string | null>(null);
  const [codSellerSig, setCodSellerSig] = useState<string | null>(null);
  const [codSetLunas, setCodSetLunas] = useState(true);
  const [savingCodSig, setSavingCodSig] = useState(false);

  // Profile & Password Form States
  const [profDisplayName, setProfDisplayName] = useState(
    initialProfile.display_name
  );
  const [profUsername, setProfUsername] = useState(initialProfile.username);
  const [profStoreName, setProfStoreName] = useState(initialProfile.store_name);
  const [profWhatsapp, setProfWhatsapp] = useState(
    initialProfile.whatsapp_number
  );
  const [profInstagram, setProfInstagram] = useState(
    initialProfile.instagram_handle
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Form Buat & Reset Akun Adek (Khusus Owner)
  const [newSellerName, setNewSellerName] = useState('');
  const [newSellerUsername, setNewSellerUsername] = useState('');
  const [newSellerPassword, setNewSellerPassword] = useState('');
  const [sellerFormError, setSellerFormError] = useState('');
  const [creatingSeller, setCreatingSeller] = useState(false);

  const [resetTargetSeller, setResetTargetSeller] =
    useState<SellerAccountItem | null>(null);
  const [resetSellerPassValue, setResetSellerPassValue] = useState('');
  const [resettingSellerPass, setResettingSellerPass] = useState(false);

  const [toast, setToast] = useState('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  function updateShowcaseField(
    tab: ShowcaseKey,
    field: keyof ShowcaseItem,
    value: string
  ) {
    setLandingDraft((prev) => ({
      ...prev,
      showcase: {
        ...prev.showcase,
        [tab]: {
          ...prev.showcase[tab],
          [field]: value,
        },
      },
    }));
  }

  function updateServiceCard(
    index: 0 | 1 | 2,
    field: 'title' | 'description',
    value: string
  ) {
    setLandingDraft((prev) => {
      const nextServices: LandingContent['services'] = [
        { ...prev.services[0] },
        { ...prev.services[1] },
        { ...prev.services[2] },
      ];
      nextServices[index] = {
        ...nextServices[index],
        [field]: value,
      };
      return {
        ...prev,
        services: nextServices,
      };
    });
  }

  async function handleSaveLanding(e: React.FormEvent) {
    e.preventDefault();
    setSavingLanding(true);
    try {
      const res = await fetch('/api/admin/landing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(landingDraft),
      });
      const data = await res.json();
      if (res.ok && data.content) {
        setLandingDraft(data.content);
        showToast('Tampilan halaman depan berhasil diperbarui!');
      } else {
        alert(data.error || 'Gagal menyimpan tampilan landing page.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setSavingLanding(false);
    }
  }

  function handleResetLandingDraft() {
    if (
      !confirm(
        'Kembalikan semua teks landing page ke pengaturan awal? Klik Simpan setelahnya untuk menerapkan.'
      )
    ) {
      return;
    }
    setLandingDraft(defaultLanding);
    showToast('Draft dikembalikan ke default. Klik Simpan Tampilan Web.');
  }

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

  function openNewInvoiceModal() {
    setInvNumber(generateInvoiceNo(invoices.length, profile.id));
    setInvDate(new Date().toISOString().slice(0, 10));
    setCustomerName('');
    setCustomerPhone('');
    setInvPaymentMethod('TRANSFER');
    setInvStatus('LUNAS');
    setInvNotes(
      'Garansi toko berlaku jika segel utuh dan bukan kerusakan akibat pemakaian (jatuh / terkena cairan).'
    );
    setBuyerSignature(null);
    setSellerSignature(null);
    setAutoRecordCash(true);
    setInvItems([
      {
        item_name: '',
        imei_sn: '',
        condition: 'SECOND',
        warranty: '7 Hari',
        qty: 1,
        price: '',
      },
    ]);
    setIsCreateInvoiceOpen(true);
  }

  function openCodSignModal(inv: InvoiceRecord) {
    setCodBuyerSig(inv.buyer_signature);
    setCodSellerSig(inv.seller_signature);
    setCodSetLunas(inv.status === 'LUNAS');
    setIsCodSignOpen(true);
  }

  async function handleSaveCodSignature(e: React.FormEvent) {
    e.preventDefault();
    if (!previewInvoice) return;

    setSavingCodSig(true);
    const nextStatus = codSetLunas ? 'LUNAS' : previewInvoice.status;

    try {
      const res = await fetch('/api/invoices', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: previewInvoice.id,
          buyer_signature: codBuyerSig,
          seller_signature: codSellerSig,
          status: nextStatus,
        }),
      });

      if (res.ok) {
        const updated: InvoiceRecord = {
          ...previewInvoice,
          buyer_signature: codBuyerSig,
          seller_signature: codSellerSig,
          status: nextStatus,
        };
        setPreviewInvoice(updated);
        setInvoices((prev) =>
          prev.map((inv) => (inv.id === updated.id ? updated : inv))
        );
        setIsCodSignOpen(false);
        showToast('Tanda tangan COD berhasil disimpan ke invoice!');
      } else {
        alert('Gagal menyimpan tanda tangan.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setSavingCodSig(false);
    }
  }

  function addInvoiceItemRow() {
    setInvItems((prev) => [
      ...prev,
      {
        item_name: '',
        imei_sn: '',
        condition: 'SECOND',
        warranty: '7 Hari',
        qty: 1,
        price: '',
      },
    ]);
  }

  function removeInvoiceItemRow(index: number) {
    if (invItems.length <= 1) return;
    setInvItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function updateInvoiceItemRow(
    index: number,
    field: keyof (typeof invItems)[number],
    value: string | number
  ) {
    setInvItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  }

  const draftInvoiceTotal = useMemo(() => {
    return invItems.reduce((sum, item) => {
      const priceNum = Number(String(item.price).replace(/\D/g, '')) || 0;
      const qtyNum = Number(item.qty) || 1;
      return sum + priceNum * qtyNum;
    }, 0);
  }, [invItems]);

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

  const filteredInvoices = useMemo(() => {
    if (!invoiceSearch.trim()) return invoices;
    const q = invoiceSearch.toLowerCase();
    return invoices.filter(
      (inv) =>
        inv.invoice_number.toLowerCase().includes(q) ||
        inv.customer_name.toLowerCase().includes(q) ||
        (inv.customer_phone || '').toLowerCase().includes(q) ||
        inv.items.some(
          (i) =>
            i.item_name.toLowerCase().includes(q) ||
            (i.imei_sn || '').toLowerCase().includes(q)
        )
    );
  }, [invoices, invoiceSearch]);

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
    link.download = `Laporan-${profile.display_name}-${reportPeriod}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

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
        showToast('Transaksi berhasil dicatat ke database!');
      } else {
        alert(data.error || 'Gagal menyimpan transaksi.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTransaction(id: number) {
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

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) return;

    const preparedItems = invItems
      .map((item) => ({
        item_name: item.item_name.trim(),
        imei_sn: item.imei_sn.trim(),
        condition: item.condition,
        warranty: item.warranty,
        qty: Number(item.qty) || 1,
        price: Number(String(item.price).replace(/\D/g, '')) || 0,
      }))
      .filter((item) => item.item_name && item.price > 0);

    if (preparedItems.length === 0) {
      alert('Isi minimal 1 nama unit HP dan harganya.');
      return;
    }

    setSavingInvoice(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoice_number: invNumber,
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          payment_method: invPaymentMethod,
          status: invStatus,
          notes: invNotes.trim(),
          invoice_date: invDate,
          items: preparedItems,
          auto_record_cash: autoRecordCash,
          buyer_signature: buyerSignature,
          seller_signature: sellerSignature,
        }),
      });

      const data = await res.json();
      if (res.ok && data.invoice) {
        setInvoices((prev) => [data.invoice, ...prev]);
        if (data.transaction) {
          setTransactions((prev) => [data.transaction, ...prev]);
        }
        setIsCreateInvoiceOpen(false);
        setPreviewInvoice(data.invoice);
        showToast(
          data.transaction
            ? 'Invoice dibuat & otomatis masuk ke laporan kas!'
            : 'Invoice berhasil dibuat!'
        );
      } else {
        alert(data.error || 'Gagal membuat invoice.');
      }
    } catch {
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setSavingInvoice(false);
    }
  }

  async function handleDeleteInvoice(id: number) {
    if (!confirm('Hapus invoice ini secara permanen?')) return;
    try {
      const res = await fetch(`/api/invoices?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setInvoices((prev) => prev.filter((inv) => inv.id !== id));
        if (previewInvoice?.id === id) setPreviewInvoice(null);
      }
    } catch {
      alert('Gagal menghapus invoice.');
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_profile',
          username: profUsername,
          display_name: profDisplayName,
          store_name: profStoreName,
          whatsapp_number: profWhatsapp,
          instagram_handle: profInstagram,
        }),
      });

      const data = await res.json();
      if (res.ok && data.profile) {
        setProfile(data.profile);
        showToast('Profil admin berhasil diperbarui!');
      } else {
        alert(data.error || 'Gagal memperbarui profil.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('Password baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak cocok.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change_password',
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast('Password berhasil diubah!');
      } else {
        setPasswordError(data.error || 'Gagal mengganti password.');
      }
    } catch {
      setPasswordError('Terjadi kesalahan jaringan.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleCreateSellerAccount(e: React.FormEvent) {
    e.preventDefault();
    setSellerFormError('');

    if (newSellerUsername.trim().length < 3) {
      setSellerFormError('Username adek minimal 3 karakter.');
      return;
    }
    if (newSellerPassword.length < 6) {
      setSellerFormError('Password adek minimal 6 karakter.');
      return;
    }

    setCreatingSeller(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_seller',
          display_name: newSellerName.trim(),
          username: newSellerUsername.trim(),
          password: newSellerPassword,
        }),
      });

      const data = await res.json();
      if (res.ok && data.account) {
        setSellers((prev) => [...prev, data.account]);
        setNewSellerName('');
        setNewSellerUsername('');
        setNewSellerPassword('');
        showToast(
          `Akun terpisah untuk ${data.account.display_name} berhasil dibuat!`
        );
      } else {
        setSellerFormError(data.error || 'Gagal membuat akun baru.');
      }
    } catch {
      setSellerFormError('Koneksi bermasalah.');
    } finally {
      setCreatingSeller(false);
    }
  }

  async function handleResetSellerPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTargetSeller || resetSellerPassValue.length < 6) {
      alert('Password baru minimal 6 karakter.');
      return;
    }

    setResettingSellerPass(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_seller_password',
          target_id: resetTargetSeller.id,
          new_password: resetSellerPassValue,
        }),
      });

      if (res.ok) {
        setResetTargetSeller(null);
        setResetSellerPassValue('');
        showToast('Password akun penjual berhasil direset!');
      } else {
        alert('Gagal mereset password.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    } finally {
      setResettingSellerPass(false);
    }
  }

  async function handleDeleteSeller(seller: SellerAccountItem) {
    if (
      !confirm(
        `Hapus akun login "${seller.display_name}" (@${seller.username})?`
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete_seller',
          target_id: seller.id,
        }),
      });

      if (res.ok) {
        setSellers((prev) => prev.filter((s) => s.id !== seller.id));
        showToast('Akun penjual berhasil dihapus.');
      } else {
        alert('Gagal menghapus akun.');
      }
    } catch {
      alert('Koneksi bermasalah.');
    }
  }

  function buildCustomerWaLink(inv: InvoiceRecord) {
    const rawPhone = (inv.customer_phone || '').replace(/\D/g, '');
    const formattedPhone = rawPhone.startsWith('0')
      ? '62' + rawPhone.slice(1)
      : rawPhone;

    const itemLines = inv.items
      .map(
        (it, idx) =>
          `${idx + 1}. ${it.item_name}${it.imei_sn ? ` (IMEI: ${it.imei_sn})` : ''} [${it.condition} - Garansi ${it.warranty}] = ${formatRupiah(it.price * it.qty)}`
      )
      .join('\n');

    const signStatus = inv.buyer_signature
      ? '✅ Sudah ditandatangani Pembeli'
      : '•';

    const text = encodeURIComponent(
      `Halo Kak *${inv.customer_name}*,\nTerima kasih telah berbelanja di *${profile.store_name}*.\n\n*INVOICE RESMI*\nNo: ${inv.invoice_number}\nTanggal: ${inv.invoice_date}\nSales: ${profile.display_name}\nStatus: ${inv.status} (${inv.payment_method})\n\n*Rincian Unit:*\n${itemLines}\n\n*Total Bayar: ${formatRupiah(inv.total_amount)}*\n${signStatus}\n\nSimpan bukti transaksi ini sebagai klaim garansi toko ya Kak.`
    );

    return formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const navItems: {
    id: NavTab;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
  }[] = useMemo(() => {
    const base: {
      id: NavTab;
      label: string;
      mobileLabel: string;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        mobileLabel: 'Home',
        icon: <LayoutDashboard className="h-4 w-4" />,
      },
      {
        id: 'reports',
        label: 'Reports',
        mobileLabel: 'Reports',
        icon: <BarChart3 className="h-4 w-4" />,
      },
      {
        id: 'invoice',
        label: 'Invoice',
        mobileLabel: 'Invoice',
        icon: <FileText className="h-4 w-4" />,
      },
    ];

    if (isOwner) {
      base.push({
        id: 'landing',
        label: 'Tampilan Web',
        mobileLabel: 'Web',
        icon: <Globe className="h-4 w-4" />,
      });
    }

    base.push({
      id: 'profile',
      label: 'Profile',
      mobileLabel: 'Profile',
      icon: <User className="h-4 w-4" />,
    });

    return base;
  }, [isOwner]);

  const isA5 = paperSize === 'A5';
  const currentShowcaseDraft = landingDraft.showcase[editShowcaseTab];

  return (
    <>
      <div
        className={`flex min-h-screen bg-[#f5f8fd] text-slate-900 ${
          previewInvoice ? 'print:hidden' : ''
        }`}
      >
        <style>{`
          @media print {
            @page {
              size: ${previewInvoice ? (isA5 ? 'A5 landscape' : 'A4 portrait') : 'A4 portrait'};
              margin: ${isA5 ? '6mm' : '10mm'};
            }
            .no-print { display: none !important; }
            body { background: #ffffff !important; }
            .print-area { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
            .print-exact { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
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
          <div className="flex items-center gap-3 px-6 py-6">
            <img
              src="/icon-irsand.png"
              alt="IRSAND GADGET"
              className="h-10 w-10 shrink-0 rounded-full border border-blue-100 bg-white object-contain p-0.5 shadow-sm"
            />
            <div>
              <p className="text-sm font-extrabold tracking-tight text-slate-900 uppercase">
                {profile.store_name}
              </p>
              <p className="text-[11px] font-semibold text-blue-600 capitalize">
                Kas: {profile.display_name}
              </p>
            </div>
          </div>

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
          <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-3.5 backdrop-blur sm:px-8 sm:py-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  {activeNav === 'dashboard' &&
                    `Dashboard — ${profile.display_name}`}
                  {activeNav === 'reports' &&
                    `Financial Reports — ${profile.display_name}`}
                  {activeNav === 'invoice' &&
                    `Invoice — ${profile.display_name}`}
                  {activeNav === 'landing' && 'Edit Tampilan Web'}
                  {activeNav === 'profile' && 'Profile & Akun'}
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  {activeNav === 'reports'
                    ? `Laporan arus kas pribadi ${profile.display_name} (${profile.store_name})`
                    : activeNav === 'invoice'
                      ? `Nota penjualan pribadi ${profile.display_name} • ${profile.store_name}`
                      : activeNav === 'landing'
                        ? 'Ubah teks halaman depan, etalase iPhone Inter X–16 & sosmed'
                        : activeNav === 'profile'
                          ? 'Kelola akun login, ganti password & akun penjual terpisah'
                          : `Catatan modal dan penjualan terpisah milik ${profile.display_name}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 sm:px-3.5"
              >
                <span>Lihat Web</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => setActiveNav('profile')}
                className="flex items-center gap-2 rounded-2xl border border-blue-100 bg-blue-50/60 px-2.5 py-1.5 transition hover:border-blue-300 sm:px-3"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-600 text-[11px] font-extrabold text-white uppercase sm:h-8 sm:w-8 sm:text-xs">
                  {profile.display_name.slice(0, 2)}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-bold text-slate-900 capitalize">
                    {profile.display_name}
                  </p>
                  <p className="text-[10px] font-semibold text-blue-600">
                    {isOwner ? 'Owner • Kas Pribadi' : 'Penjual • Kas Pribadi'}
                  </p>
                </div>
              </button>
            </div>
          </header>

          {toast && (
            <div className="no-print mx-4 mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 sm:mx-8">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          <main className="flex-1 space-y-6 p-4 pb-24 sm:p-8 lg:pb-8">
            {/* ================= VIEW 1: DASHBOARD ================= */}
            {activeNav === 'dashboard' && (
              <>
                <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-2xs sm:p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:h-12 sm:w-12">
                      <Wallet className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Saldo Kas ({profile.display_name})
                      </p>
                      <p className="mt-0.5 truncate text-base font-extrabold text-slate-900 sm:text-lg">
                        {formatRupiah(summary.balance)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Selisih masuk & keluar
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-2xs sm:p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 sm:h-12 sm:w-12">
                      <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Total Uang Masuk
                      </p>
                      <p className="mt-0.5 truncate text-base font-extrabold text-slate-900 sm:text-lg">
                        {formatRupiah(summary.totalIn)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Penjualan & pemasukan
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-2xs sm:p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 sm:h-12 sm:w-12">
                      <TrendingDown className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Total Uang Keluar
                      </p>
                      <p className="mt-0.5 truncate text-base font-extrabold text-slate-900 sm:text-lg">
                        {formatRupiah(summary.totalOut)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Kulakan & operasional
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-2xs sm:p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 sm:h-12 sm:w-12">
                      <Receipt className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Invoice Tercetak
                      </p>
                      <p className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
                        {invoices.length} Nota
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {summary.count} catatan kas pribadi
                      </p>
                    </div>
                  </div>
                </section>

                <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-2xs">
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 xl:flex-row xl:items-center">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Riwayat Transaksi & Penjualan
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Catatan khusus akun{' '}
                        <strong className="text-slate-600">
                          {profile.display_name}
                        </strong>{' '}
                        (terpisah dari akun lain)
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
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-semibold text-slate-700 focus:border-blue-600 focus:outline-none sm:text-xs"
                      >
                        <option value="ALL">Semua Arus</option>
                        <option value="IN">Uang Masuk</option>
                        <option value="OUT">Uang Keluar</option>
                      </select>

                      <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-base font-semibold text-slate-700 focus:border-blue-600 focus:outline-none sm:text-xs"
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

                  {/* TAMPILAN KARTU BERTUMPUK KHUSUS HP */}
                  <div className="divide-y divide-slate-100 md:hidden">
                    {dashboardTransactions.length === 0 ? (
                      <div className="px-5 py-12 text-center text-xs text-slate-400">
                        Belum ada data transaksi. Klik{' '}
                        <span className="font-bold text-blue-600">
                          + Catat Transaksi
                        </span>{' '}
                        untuk mulai mencatat uang masuk atau keluar.
                      </div>
                    ) : (
                      dashboardTransactions.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 transition hover:bg-blue-50/20"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                item.type === 'IN'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {item.type === 'IN' ? 'MASUK' : 'KELUAR'} •{' '}
                              {item.payment_method}
                            </span>

                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              TRX-{String(item.id).padStart(4, '0')} •{' '}
                              {item.transaction_date}
                            </span>
                          </div>

                          <div className="mt-2.5">
                            <p className="text-sm font-extrabold text-slate-900 uppercase">
                              {item.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                              IMEI: {item.imei || '-'}
                            </p>
                          </div>

                          <div className="mt-3 flex items-end justify-between gap-3 border-t border-slate-100 pt-2.5">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-slate-800">
                                {item.category}
                              </p>
                              <p className="truncate text-[11px] text-slate-400">
                                {item.notes || '-'}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <span
                                className={`text-sm font-extrabold ${
                                  item.type === 'IN'
                                    ? 'text-emerald-600'
                                    : 'text-rose-600'
                                }`}
                              >
                                {item.type === 'OUT' ? '- ' : ''}
                                {formatRupiah(item.amount)}
                              </span>

                              <button
                                type="button"
                                onClick={() => setSelectedTx(item)}
                                title="Lihat Detail"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTransaction(item.id)}
                                title="Hapus"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* TAMPILAN TABEL DESKTOP */}
                  <div className="hidden overflow-x-auto md:block">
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
                                    onClick={() =>
                                      handleDeleteTransaction(item.id)
                                    }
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

            {/* ================= VIEW 2: FINANCIAL REPORTS ================= */}
            {activeNav === 'reports' && (
              <div className="space-y-6">
                <section className="print-area flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                      Financial Reports ({profile.display_name})
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Laporan gabungan uang masuk & uang keluar pribadi{' '}
                      {profile.display_name}
                    </p>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2.5">
                    <select
                      value={reportPeriod}
                      onChange={(e) =>
                        setReportPeriod(e.target.value as PeriodOption)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-base font-bold text-slate-800 shadow-2xs focus:border-blue-600 focus:outline-none sm:text-xs"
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

                <section className="grid gap-4 md:grid-cols-3">
                  <div className="print-area rounded-2xl border border-blue-100/80 bg-gradient-to-br from-blue-50/70 via-white to-white p-5 shadow-2xs sm:p-6">
                    <p className="text-xs font-bold text-blue-600">
                      Total Uang Masuk
                    </p>
                    <p className="mt-2 text-2xl font-extrabold tracking-tight text-blue-700 sm:text-3xl">
                      {formatRupiah(reportSummary.totalIn)}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-blue-500">
                      Filter: {PERIOD_LABELS[reportPeriod]} (
                      {reportSummary.inCount} transaksi)
                    </p>
                  </div>

                  <div className="print-area rounded-2xl border border-rose-100/80 bg-gradient-to-br from-rose-50/60 via-white to-white p-5 shadow-2xs sm:p-6">
                    <p className="text-xs font-bold text-rose-600">
                      Total Uang Keluar
                    </p>
                    <p className="mt-2 text-2xl font-extrabold tracking-tight text-rose-600 sm:text-3xl">
                      {formatRupiah(reportSummary.totalOut)}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-rose-500">
                      Filter: {PERIOD_LABELS[reportPeriod]} (
                      {reportSummary.outCount} transaksi)
                    </p>
                  </div>

                  <div className="print-area rounded-2xl border border-sky-100/80 bg-gradient-to-br from-sky-50/70 via-white to-white p-5 shadow-2xs sm:p-6">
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

                <section className="print-area overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Detailed Breakdown
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Rincian gabungan seluruh uang masuk dan keluar pada{' '}
                        {PERIOD_LABELS[reportPeriod]}
                      </p>
                    </div>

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

                  {/* TAMPILAN KARTU BERTUMPUK KHUSUS HP */}
                  <div className="divide-y divide-slate-100 md:hidden print:hidden">
                    {reportBreakdownRows.length === 0 ? (
                      <div className="px-5 py-12 text-center text-xs text-slate-400">
                        Tidak ada catatan transaksi pada periode{' '}
                        <span className="font-bold text-slate-600">
                          {PERIOD_LABELS[reportPeriod]}
                        </span>
                        .
                      </div>
                    ) : (
                      reportBreakdownRows.map((item) => (
                        <div key={item.id} className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                item.type === 'IN'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {item.type === 'IN' ? 'MASUK' : 'KELUAR'} •{' '}
                              {item.category}
                            </span>

                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              {item.transaction_date}
                            </span>
                          </div>

                          <div className="mt-2.5">
                            <p className="text-sm font-extrabold text-slate-900 uppercase">
                              {item.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                              TRX-{String(item.id).padStart(4, '0')}
                              {item.imei ? ` • IMEI: ${item.imei}` : ''}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                            <p className="truncate text-xs text-slate-500">
                              {item.notes || item.payment_method}
                            </p>
                            <span
                              className={`shrink-0 text-sm font-extrabold ${
                                item.type === 'IN'
                                  ? 'text-blue-600'
                                  : 'text-rose-600'
                              }`}
                            >
                              {item.type === 'IN' ? '+' : '-'}
                              {formatRupiah(item.amount)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* TAMPILAN TABEL DESKTOP & PRINT */}
                  <div className="hidden overflow-x-auto md:block print:block">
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

            {/* ================= VIEW 3: INVOICE GENERATOR & LIST ================= */}
            {activeNav === 'invoice' && (
              <section className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-2xs">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Daftar Invoice Penjualan ({invoices.length})
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Buat nota resmi pembeli, tanda tangan COD, cetak A4/A5, atau
                      kirim via WhatsApp
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={invoiceSearch}
                        onChange={(e) => setInvoiceSearch(e.target.value)}
                        placeholder="Cari No. Invoice / Pembeli..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-xs"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={openNewInvoiceModal}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Buat Invoice Baru</span>
                    </button>
                  </div>
                </div>

                {/* TAMPILAN KARTU BERTUMPUK KHUSUS HP */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {filteredInvoices.length === 0 ? (
                    <div className="px-5 py-12 text-center text-xs text-slate-400">
                      Belum ada invoice tersimpan. Klik{' '}
                      <span className="font-bold text-blue-600">
                        + Buat Invoice Baru
                      </span>{' '}
                      untuk mencetak nota pembeli pertama.
                    </div>
                  ) : (
                    filteredInvoices.map((inv) => {
                      const firstItem = inv.items[0];
                      const extraCount = inv.items.length - 1;
                      return (
                        <div
                          key={inv.id}
                          className="p-4 transition hover:bg-blue-50/20"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                              {inv.invoice_number} • {inv.invoice_date}
                            </span>

                            <div className="flex items-center gap-1">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                  inv.status === 'LUNAS'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {inv.status}
                              </span>
                              {inv.buyer_signature && (
                                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700">
                                  TTD OK
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-2.5">
                            <p className="text-sm font-extrabold text-slate-900">
                              {inv.customer_name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                              WA: {inv.customer_phone || '-'}
                            </p>
                          </div>

                          <div className="mt-3 flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-extrabold text-slate-800 uppercase">
                                {firstItem ? firstItem.item_name : '-'}
                                {extraCount > 0 ? ` (+${extraCount})` : ''}
                              </p>
                              <p className="truncate font-mono text-[11px] text-slate-400">
                                {firstItem?.imei_sn || '-'}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <span className="mr-1 text-sm font-extrabold text-blue-600">
                                {formatRupiah(inv.total_amount)}
                              </span>

                              <button
                                type="button"
                                onClick={() => setPreviewInvoice(inv)}
                                title="Lihat, TTD COD & Cetak PDF"
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-[11px] font-bold text-blue-600"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                <span>Nota</span>
                              </button>

                              <a
                                href={buildCustomerWaLink(inv)}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Kirim ke WhatsApp Pembeli"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                              </a>

                              <button
                                type="button"
                                onClick={() => handleDeleteInvoice(inv.id)}
                                title="Hapus Invoice"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50 text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* TAMPILAN TABEL DESKTOP */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        <th className="px-6 py-3.5">INVOICE NO. & DATE</th>
                        <th className="px-6 py-3.5">PEMBELI</th>
                        <th className="px-6 py-3.5">UNIT / IMEI</th>
                        <th className="px-6 py-3.5">STATUS & TTD</th>
                        <th className="px-6 py-3.5 text-right">TOTAL (RP)</th>
                        <th className="px-6 py-3.5 text-center">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredInvoices.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-12 text-center text-slate-400"
                          >
                            Belum ada invoice tersimpan. Klik{' '}
                            <span className="font-bold text-blue-600">
                              + Buat Invoice Baru
                            </span>{' '}
                            untuk mencetak nota pembeli pertama.
                          </td>
                        </tr>
                      ) : (
                        filteredInvoices.map((inv) => {
                          const firstItem = inv.items[0];
                          const extraCount = inv.items.length - 1;
                          return (
                            <tr
                              key={inv.id}
                              className="transition hover:bg-blue-50/30"
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <p className="font-extrabold text-blue-600">
                                  {inv.invoice_number}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  {inv.invoice_date}
                                </p>
                              </td>

                              <td className="px-6 py-4">
                                <p className="font-bold text-slate-900">
                                  {inv.customer_name}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                  {inv.customer_phone || '-'}
                                </p>
                              </td>

                              <td className="px-6 py-4">
                                <p className="font-extrabold text-slate-900 uppercase">
                                  {firstItem ? firstItem.item_name : '-'}
                                  {extraCount > 0 && (
                                    <span className="ml-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                                      +{extraCount} item
                                    </span>
                                  )}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                                  {firstItem?.imei_sn || '-'}
                                </p>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                      inv.status === 'LUNAS'
                                        ? 'bg-emerald-50 text-emerald-600'
                                        : 'bg-amber-50 text-amber-600'
                                    }`}
                                  >
                                    {inv.status}
                                  </span>
                                  {inv.buyer_signature ? (
                                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                                      TTD OK
                                    </span>
                                  ) : (
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                                      Belum TTD
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-6 py-4 text-right whitespace-nowrap">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {formatRupiah(inv.total_amount)}
                                </span>
                              </td>

                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewInvoice(inv)}
                                    title="Lihat, TTD COD & Cetak PDF"
                                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-[11px] font-bold text-blue-600 transition hover:bg-blue-600 hover:text-white"
                                  >
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>Nota</span>
                                  </button>

                                  <a
                                    href={buildCustomerWaLink(inv)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Kirim ke WhatsApp Pembeli"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                  </a>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteInvoice(inv.id)}
                                    title="Hapus Invoice"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-100 bg-rose-50/70 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ================= VIEW 4: EDITOR TAMPILAN WEB (KHUSUS OWNER) ================= */}
            {activeNav === 'landing' && isOwner && (
              <form onSubmit={handleSaveLanding} className="space-y-6">
                <section className="flex flex-col justify-between gap-4 rounded-3xl border border-blue-100 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Pengaturan Halaman Utama (Landing Page)
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Semua perubahan langsung tampil di halaman depan publik
                        setelah disimpan
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleResetLandingDraft}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Default</span>
                    </button>

                    <button
                      type="submit"
                      disabled={savingLanding}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {savingLanding
                          ? 'Menyimpan...'
                          : 'Simpan Tampilan Web'}
                      </span>
                    </button>
                  </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-12">
                  <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
                    <h3 className="border-b border-slate-100 pb-3 text-sm font-extrabold text-slate-900">
                      1. Bagian Atas (Hero Banner)
                    </h3>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Nama Toko di Navbar & Footer
                      </label>
                      <input
                        type="text"
                        required
                        value={landingDraft.storeName}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            storeName: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Judul Utama (Tebal)
                        </label>
                        <input
                          type="text"
                          required
                          value={landingDraft.heroTitleMain}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              heroTitleMain: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Judul Aksen (Garis Bawah)
                        </label>
                        <input
                          type="text"
                          required
                          value={landingDraft.heroTitleAccent}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              heroTitleAccent: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Deskripsi Utama Hero
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={landingDraft.heroDescription}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            heroDescription: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Teks Highlight Kecil di Bawah Tombol
                      </label>
                      <input
                        type="text"
                        value={landingDraft.heroSubtext}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            heroSubtext: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </section>

                  <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-5">
                    <h3 className="border-b border-slate-100 pb-3 text-sm font-extrabold text-slate-900">
                      2. Kontak WhatsApp & Sosial Media
                    </h3>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Nomor WhatsApp Order (Format 628xxx)
                      </label>
                      <input
                        type="tel"
                        required
                        value={landingDraft.whatsappNumber}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            whatsappNumber: e.target.value,
                          })
                        }
                        placeholder="6281234567890"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Username Instagram
                        </label>
                        <input
                          type="text"
                          value={landingDraft.instagramHandle}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              instagramHandle: e.target.value,
                            })
                          }
                          placeholder="@irsand.gadget"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Link URL Instagram
                        </label>
                        <input
                          type="url"
                          value={landingDraft.instagramUrl}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              instagramUrl: e.target.value,
                            })
                          }
                          placeholder="https://instagram.com/..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Username TikTok
                        </label>
                        <input
                          type="text"
                          value={landingDraft.tiktokHandle}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              tiktokHandle: e.target.value,
                            })
                          }
                          placeholder="@irsand.gadget"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Link URL TikTok
                        </label>
                        <input
                          type="url"
                          value={landingDraft.tiktokUrl}
                          onChange={(e) =>
                            setLandingDraft({
                              ...landingDraft,
                              tiktokUrl: e.target.value,
                            })
                          }
                          placeholder="https://tiktok.com/@..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Tagline Footer
                      </label>
                      <input
                        type="text"
                        value={landingDraft.footerTagline}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            footerTagline: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Deskripsi Footer
                      </label>
                      <textarea
                        rows={2}
                        value={landingDraft.footerDescription}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            footerDescription: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </section>
                </div>

                <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        3. Etalase Interaktif & Mockup Layar HP
                      </h3>
                      <p className="text-xs text-slate-400">
                        Pilih tab kategori di samping untuk mengedit isi
                        masing-masing etalase
                      </p>
                    </div>

                    <div className="flex rounded-xl bg-slate-100 p-1">
                      {(
                        [
                          { id: 'iphone', name: 'Tab 1 (iPhone)' },
                          { id: 'android', name: 'Tab 2 (Android)' },
                          { id: 'tradein', name: 'Tab 3 (Trade-In)' },
                        ] as { id: ShowcaseKey; name: string }[]
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setEditShowcaseTab(t.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            editShowcaseTab === t.id
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {t.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Nama Tombol Tab
                      </label>
                      <input
                        type="text"
                        value={currentShowcaseDraft.label}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'label',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Badge Promo Atas
                      </label>
                      <input
                        type="text"
                        value={currentShowcaseDraft.badge}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'badge',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Judul Utama Etalase
                      </label>
                      <input
                        type="text"
                        value={currentShowcaseDraft.headline}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'headline',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Pesan Chat WA Otomatis
                      </label>
                      <input
                        type="text"
                        value={currentShowcaseDraft.waMessage}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'waMessage',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Deskripsi Etalase
                    </label>
                    <textarea
                      rows={2}
                      value={currentShowcaseDraft.description}
                      onChange={(e) =>
                        updateShowcaseField(
                          editShowcaseTab,
                          'description',
                          e.target.value
                        )
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                    <p className="text-xs font-extrabold text-blue-700 uppercase">
                      Isi Layar Mockup HP (Kiri)
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-slate-600">
                          Judul Unit di Mockup HP
                        </label>
                        <input
                          type="text"
                          value={currentShowcaseDraft.phoneTitle}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'phoneTitle',
                              e.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-slate-600">
                          Subjudul Unit di Mockup HP
                        </label>
                        <input
                          type="text"
                          value={currentShowcaseDraft.phoneSubtitle}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'phoneSubtitle',
                              e.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3">
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric1Label}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric1Label',
                              e.target.value
                            )
                          }
                          placeholder="Label 1"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric1Value}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric1Value',
                              e.target.value
                            )
                          }
                          placeholder="Nilai 1"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3">
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric2Label}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric2Label',
                              e.target.value
                            )
                          }
                          placeholder="Label 2"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric2Value}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric2Value',
                              e.target.value
                            )
                          }
                          placeholder="Nilai 2"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3">
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric3Label}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric3Label',
                              e.target.value
                            )
                          }
                          placeholder="Label 3"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={currentShowcaseDraft.metric3Value}
                          onChange={(e) =>
                            updateShowcaseField(
                              editShowcaseTab,
                              'metric3Value',
                              e.target.value
                            )
                          }
                          placeholder="Nilai 3"
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2 rounded-2xl border border-slate-200 p-3.5">
                      <p className="text-[11px] font-bold text-slate-400 uppercase">
                        Kotak Keunggulan 1
                      </p>
                      <input
                        type="text"
                        value={currentShowcaseDraft.highlight1Title}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'highlight1Title',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={currentShowcaseDraft.highlight1Desc}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'highlight1Desc',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2 rounded-2xl border border-slate-200 p-3.5">
                      <p className="text-[11px] font-bold text-slate-400 uppercase">
                        Kotak Keunggulan 2
                      </p>
                      <input
                        type="text"
                        value={currentShowcaseDraft.highlight2Title}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'highlight2Title',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={currentShowcaseDraft.highlight2Desc}
                        onChange={(e) =>
                          updateShowcaseField(
                            editShowcaseTab,
                            'highlight2Desc',
                            e.target.value
                          )
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                <section className="space-y-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <h3 className="border-b border-slate-100 pb-3 text-sm font-extrabold text-slate-900">
                    4. Bagian Keunggulan & 3 Kartu Layanan Bawah
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Judul Section Keunggulan
                      </label>
                      <input
                        type="text"
                        value={landingDraft.sectionTitle}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            sectionTitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Subjudul Section Keunggulan
                      </label>
                      <input
                        type="text"
                        value={landingDraft.sectionSubtitle}
                        onChange={(e) =>
                          setLandingDraft({
                            ...landingDraft,
                            sectionSubtitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {([0, 1, 2] as const).map((idx) => (
                      <div
                        key={idx}
                        className="space-y-2 rounded-2xl border border-slate-200 p-4"
                      >
                        <p className="text-[11px] font-extrabold text-blue-600 uppercase">
                          Kartu Layanan #{idx + 1}
                        </p>
                        <input
                          type="text"
                          value={landingDraft.services[idx].title}
                          onChange={(e) =>
                            updateServiceCard(idx, 'title', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                        <textarea
                          rows={3}
                          value={landingDraft.services[idx].description}
                          onChange={(e) =>
                            updateServiceCard(
                              idx,
                              'description',
                              e.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-600 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingLanding}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        {savingLanding
                          ? 'Menyimpan...'
                          : 'Simpan Semua Perubahan Web'}
                      </span>
                    </button>
                  </div>
                </section>
              </form>
            )}

            {/* ================= VIEW 5: PROFILE ADMIN, PASSWORD & AKUN ADEK ================= */}
            {activeNav === 'profile' && (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Kiri: Edit Identitas Akun */}
                  <section className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
                    <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
                      <img
                        src="/icon-irsand.png"
                        alt="IRSAND GADGET"
                        className="h-14 w-14 rounded-full border border-blue-100 bg-white object-contain p-1 shadow-xs"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-extrabold text-slate-900">
                            Identitas Akun ({profile.display_name})
                          </h2>
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-600">
                            {isOwner ? 'Owner' : 'Penjual Terpisah'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Pengaturan nama tampilan di nota invoice dan username
                          login
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleSaveProfile}
                      className="mt-5 space-y-4"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            Nama Tampilan (Muncul di Nota)
                          </label>
                          <input
                            type="text"
                            required
                            value={profDisplayName}
                            onChange={(e) => setProfDisplayName(e.target.value)}
                            placeholder="Irsand"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-slate-700">
                            Username Login
                          </label>
                          <input
                            type="text"
                            required
                            minLength={3}
                            value={profUsername}
                            onChange={(e) => setProfUsername(e.target.value)}
                            placeholder="irsand"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      {isOwner && (
                        <>
                          <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                              Nama Toko / Brand
                            </label>
                            <div className="relative">
                              <Store className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                              <input
                                type="text"
                                required
                                value={profStoreName}
                                onChange={(e) =>
                                  setProfStoreName(e.target.value)
                                }
                                placeholder="IRSAND GADGET"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                WhatsApp Toko (Format 628...)
                              </label>
                              <input
                                type="tel"
                                value={profWhatsapp}
                                onChange={(e) =>
                                  setProfWhatsapp(e.target.value)
                                }
                                placeholder="6281234567890"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                Username Instagram
                              </label>
                              <input
                                type="text"
                                value={profInstagram}
                                onChange={(e) =>
                                  setProfInstagram(e.target.value)
                                }
                                placeholder="@irsand.gadget"
                                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
                        >
                          {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
                        </button>
                      </div>
                    </form>
                  </section>

                  {/* Kanan: Ganti Password & Logout */}
                  <div className="space-y-6 lg:col-span-5">
                    <section className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <KeyRound className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-base font-extrabold text-slate-900">
                            Ganti Password Login
                          </h2>
                          <p className="text-xs text-slate-400">
                            Tersimpan terenkripsi di NeonDB
                          </p>
                        </div>
                      </div>

                      {passwordError && (
                        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{passwordError}</span>
                        </div>
                      )}

                      <form
                        onSubmit={handleChangePassword}
                        className="mt-4 space-y-3.5"
                      >
                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Password Lama
                          </label>
                          <div className="relative">
                            <input
                              type={showPasswords ? 'text' : 'password'}
                              required
                              value={currentPassword}
                              onChange={(e) =>
                                setCurrentPassword(e.target.value)
                              }
                              placeholder="Masukkan password saat ini"
                              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPasswords(!showPasswords)}
                              className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-600"
                            >
                              {showPasswords ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Password Baru (Minimal 6 karakter)
                          </label>
                          <input
                            type={showPasswords ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Password baru"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Konfirmasi Password Baru
                          </label>
                          <input
                            type={showPasswords ? 'text' : 'password'}
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Ulangi password baru"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={savingPassword}
                          className="mt-1 w-full rounded-xl bg-slate-900 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-60"
                        >
                          {savingPassword
                            ? 'Memperbarui Password...'
                            : 'Update Password Baru'}
                        </button>
                      </form>
                    </section>

                    <section className="rounded-3xl border border-rose-100 bg-white p-5 shadow-2xs">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">
                            Sesi Login Aktif
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Keluar dari akun ({profile.username}) di perangkat
                            ini
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </section>
                  </div>
                </div>

                {/* KHUSUS OWNER: MANAJEMEN AKUN PENJUAL TERPISAH (ADEK) */}
                {isOwner && (
                  <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-2xs sm:p-6">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900">
                          Akun Penjual Terpisah (Adek)
                        </h2>
                        <p className="text-xs text-slate-400">
                          Data kas, laporan & invoice akun di bawah ini
                          terpisah 100% dan tidak saling terlihat
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-6 lg:grid-cols-12">
                      {/* Form Buat Akun Adek */}
                      <form
                        onSubmit={handleCreateSellerAccount}
                        className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 lg:col-span-5"
                      >
                        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                          <UserPlus className="h-4 w-4 text-blue-600" />
                          <span>Buat Akun Login Baru</span>
                        </div>

                        {sellerFormError && (
                          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{sellerFormError}</span>
                          </div>
                        )}

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Nama Panggilan (Muncul di Nota)
                          </label>
                          <input
                            type="text"
                            required
                            value={newSellerName}
                            onChange={(e) => setNewSellerName(e.target.value)}
                            placeholder="Contoh: Adek / Rian"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Username Login
                          </label>
                          <input
                            type="text"
                            required
                            minLength={3}
                            value={newSellerUsername}
                            onChange={(e) =>
                              setNewSellerUsername(e.target.value)
                            }
                            placeholder="Contoh: adek"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Password Login (Min. 6 karakter)
                          </label>
                          <input
                            type="text"
                            required
                            minLength={6}
                            value={newSellerPassword}
                            onChange={(e) =>
                              setNewSellerPassword(e.target.value)
                            }
                            placeholder="Contoh: adek12345"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={creatingSeller}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>
                            {creatingSeller
                              ? 'Membuat Akun...'
                              : 'Buat Akun Terpisah'}
                          </span>
                        </button>
                      </form>

                      {/* Daftar Akun Adek yang Terdaftar */}
                      <div className="space-y-3 lg:col-span-7">
                        <p className="text-xs font-extrabold text-slate-700">
                          Daftar Akun Terdaftar ({sellers.length})
                        </p>

                        {sellers.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                            Belum ada akun tambahan. Isi form di samping untuk
                            membuat akun login terpisah untuk adek lu.
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white">
                            {sellers.map((s) => (
                              <div
                                key={s.id}
                                className="flex flex-wrap items-center justify-between gap-3 p-4"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-xs font-extrabold text-blue-700 uppercase">
                                    {s.display_name.slice(0, 2)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-extrabold text-slate-900">
                                      {s.display_name}
                                    </p>
                                    <p className="font-mono text-xs text-slate-500">
                                      Username: <strong>{s.username}</strong>
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setResetTargetSeller(s);
                                      setResetSellerPassValue('');
                                    }}
                                    className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-500 hover:text-white"
                                  >
                                    <KeyRound className="h-3.5 w-3.5" />
                                    <span>Reset Password</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSeller(s)}
                                    title="Hapus Akun"
                                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </div>
            )}
          </main>

          {/* BOTTOM NAVIGATION BAR KHUSUS HP */}
          <nav
            className={`no-print fixed right-0 bottom-0 left-0 z-30 grid items-center border-t border-slate-200/90 bg-white/95 px-1 py-1.5 backdrop-blur lg:hidden ${
              isOwner ? 'grid-cols-6' : 'grid-cols-5'
            }`}
          >
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold transition ${
                    active ? 'text-blue-600' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.mobileLabel}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                activeNav === 'invoice'
                  ? openNewInvoiceModal()
                  : openAddModal('IN')
              }
              className="mx-1 flex flex-col items-center justify-center gap-1 rounded-xl bg-blue-600 py-1.5 text-[10px] font-bold text-white shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>{activeNav === 'invoice' ? 'Nota' : 'Catat'}</span>
            </button>
          </nav>
        </div>

        {/* ================= MODAL 1: TAMBAH TRANSAKSI KAS ================= */}
        {isAddOpen && (
          <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h3 className="text-base font-extrabold text-slate-900">
                  Catat Arus Kas ({profile.display_name})
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

        {/* ================= MODAL 2: DETAIL TRANSAKSI KAS ================= */}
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
                  <span className="font-bold text-slate-500">
                    Total Nominal
                  </span>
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

        {/* ================= MODAL 3: FORM BUAT INVOICE BARU ================= */}
        {isCreateInvoiceOpen && (
          <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-4">
            <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Buat Invoice Penjualan HP
                  </h3>
                  <p className="text-xs text-slate-400">
                    Isi data pembeli, unit HP, dan tanda tangan digital
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateInvoiceOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateInvoice} className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Nomor Invoice
                    </label>
                    <input
                      type="text"
                      required
                      value={invNumber}
                      onChange={(e) => setInvNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-bold text-blue-700 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Tanggal Invoice
                    </label>
                    <input
                      type="date"
                      required
                      value={invDate}
                      onChange={(e) => setInvDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Nama Pembeli *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Mas Dimas"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      No. WhatsApp Pembeli (Opsional)
                    </label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="081234567890"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Metode Pembayaran
                    </label>
                    <select
                      value={invPaymentMethod}
                      onChange={(e) => setInvPaymentMethod(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="TRANSFER">Transfer Bank</option>
                      <option value="CASH">Cash / COD</option>
                      <option value="QRIS">QRIS</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Status Pembayaran
                    </label>
                    <select
                      value={invStatus}
                      onChange={(e) => setInvStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="LUNAS">LUNAS</option>
                      <option value="DP">DP (Down Payment)</option>
                      <option value="BELUM LUNAS">BELUM LUNAS (COD)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5 sm:p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-blue-700 uppercase">
                      Rincian Unit HP / Aksesoris
                    </span>
                    <button
                      type="button"
                      onClick={addInvoiceItemRow}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Item
                    </button>
                  </div>

                  {invItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-400">
                          ITEM #{idx + 1}
                        </span>
                        {invItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeInvoiceItemRow(idx)}
                            className="text-xs font-bold text-rose-500 hover:text-rose-700"
                          >
                            Hapus
                          </button>
                        )}
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Nama HP / Barang *
                          </label>
                          <input
                            type="text"
                            required
                            value={item.item_name}
                            onChange={(e) =>
                              updateInvoiceItemRow(
                                idx,
                                'item_name',
                                e.target.value
                              )
                            }
                            placeholder="iPhone 14 Pro 256GB Deep Purple"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            IMEI / Serial Number
                          </label>
                          <input
                            type="text"
                            value={item.imei_sn}
                            onChange={(e) =>
                              updateInvoiceItemRow(
                                idx,
                                'imei_sn',
                                e.target.value
                              )
                            }
                            placeholder="35489210..."
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Kondisi
                          </label>
                          <select
                            value={item.condition}
                            onChange={(e) =>
                              updateInvoiceItemRow(
                                idx,
                                'condition',
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="SECOND">SECOND</option>
                            <option value="BARU">BARU / BNIB</option>
                            <option value="EX-INTER">EX-INTER</option>
                            <option value="IBOX">RESMI IBOX</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Garansi
                          </label>
                          <select
                            value={item.warranty}
                            onChange={(e) =>
                              updateInvoiceItemRow(
                                idx,
                                'warranty',
                                e.target.value
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="7 Hari">7 Hari Toko</option>
                            <option value="14 Hari">14 Hari Toko</option>
                            <option value="30 Hari">30 Hari Toko</option>
                            <option value="Garansi Resmi">Garansi Resmi</option>
                            <option value="Tanpa Garansi">Tanpa Garansi</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Qty
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={item.qty}
                            onChange={(e) =>
                              updateInvoiceItemRow(
                                idx,
                                'qty',
                                Number(e.target.value) || 1
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-bold text-slate-600">
                            Harga (Rp) *
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={item.price}
                            onChange={(e) =>
                              updateInvoiceItemRow(idx, 'price', e.target.value)
                            }
                            placeholder="12500000"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-600">
                      Total Tagihan Invoice
                    </span>
                    <span className="text-lg font-extrabold text-blue-700">
                      {formatRupiah(draftInvoiceTotal)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
                  <p className="mb-2.5 text-xs font-extrabold text-slate-800">
                    Tanda Tangan Digital (Bisa diisi sekarang atau nanti saat
                    COD)
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <SignaturePad
                      label="Tanda Tangan Pembeli"
                      value={buyerSignature}
                      onChange={setBuyerSignature}
                    />
                    <SignaturePad
                      label={`Tanda Tangan Penjual (${profile.display_name})`}
                      value={sellerSignature}
                      onChange={setSellerSignature}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Keterangan / Syarat Garansi di Nota
                  </label>
                  <textarea
                    rows={2}
                    value={invNotes}
                    onChange={(e) => setInvNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 select-none">
                  <input
                    type="checkbox"
                    checked={autoRecordCash}
                    onChange={(e) => setAutoRecordCash(e.target.checked)}
                    className="h-4 w-4 rounded border-emerald-400 text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    Catat otomatis ke <strong>Uang Masuk</strong> akun{' '}
                    {profile.display_name}
                  </span>
                </label>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsCreateInvoiceOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingInvoice}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Printer className="h-4 w-4" />
                    <span>
                      {savingInvoice
                        ? 'Menyimpan...'
                        : 'Simpan & Lihat Nota PDF'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= MODAL 4: RESET PASSWORD AKUN ADEK (KHUSUS OWNER) ================= */}
        {resetTargetSeller && (
          <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Reset Password Akun
                  </h3>
                  <p className="text-xs text-slate-400">
                    Akun: <strong>{resetTargetSeller.display_name}</strong> (@
                    {resetTargetSeller.username})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setResetTargetSeller(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={handleResetSellerPassword}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Password Baru (Min. 6 karakter)
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={resetSellerPassValue}
                    onChange={(e) => setResetSellerPassValue(e.target.value)}
                    placeholder="Masukkan password baru"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResetTargetSeller(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={resettingSellerPass}
                    className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
                  >
                    {resettingSellerPass ? 'Menyimpan...' : 'Simpan Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL PREVIEW, TTD COD & CETAK PDF (A4 / A5) ================= */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-xs sm:p-4 print:static print:inset-auto print:block print:bg-white print:p-0">
          <div className="mb-3 flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-xl sm:px-5 print:hidden">
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-bold text-slate-500 sm:inline">
                Ukuran Kertas:
              </span>
              <div className="flex rounded-xl bg-slate-100 p-1">
                {(['A4', 'A5'] as PaperSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPaperSize(size)}
                    className={`rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                      paperSize === size
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openCodSignModal(previewInvoice)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-500 hover:text-white"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>TTD COD</span>
              </button>

              <a
                href={buildCustomerWaLink(previewInvoice)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Kirim WA</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Cetak {paperSize}</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            id="printable-invoice"
            className={`w-full rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl print:max-w-none print:rounded-none print:border-0 print:shadow-none ${
              isA5
                ? 'max-w-2xl p-4 sm:p-6 print:p-2'
                : 'max-w-3xl p-5 sm:p-8 print:p-4'
            }`}
          >
            {/* Header Kop Toko dengan Logo Kecil */}
            <div
              className={`flex flex-col justify-between gap-3 border-b-2 border-blue-600 sm:flex-row sm:items-center ${
                isA5 ? 'pb-3' : 'pb-4'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="print-exact inline-flex shrink-0 items-center rounded-xl bg-black px-2.5 py-1.5">
                  <img
                    src="/logo-irsand.jpg"
                    alt="IRSAND GADGET"
                    className={`w-auto object-contain ${
                      isA5 ? 'h-6' : 'h-7 sm:h-8'
                    }`}
                  />
                </div>

                <div>
                  <p
                    className={`font-extrabold tracking-tight text-slate-900 uppercase ${
                      isA5 ? 'text-xs' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {profile.store_name}
                  </p>
                  <p className="text-[11px] font-semibold text-blue-600">
                    Jual Beli & Tukar Tambah Smartphone
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Instagram: {profile.instagram_handle} • Sales:{' '}
                    {profile.display_name}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="print-exact inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-blue-700 uppercase">
                  INVOICE PENJUALAN ({paperSize})
                </span>
                <p
                  className={`mt-1 font-extrabold text-slate-900 ${
                    isA5 ? 'text-xs' : 'text-sm'
                  }`}
                >
                  {previewInvoice.invoice_number}
                </p>
                <p className="text-[11px] text-slate-500">
                  Tanggal: {previewInvoice.invoice_date}
                </p>
              </div>
            </div>

            <div
              className={`grid gap-3 rounded-2xl bg-slate-50/90 sm:grid-cols-2 ${
                isA5 ? 'mt-3 p-3' : 'mt-4 p-4'
              }`}
            >
              <div>
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  DITAGIHKAN KEPADA
                </p>
                <p
                  className={`mt-0.5 font-extrabold text-slate-900 ${
                    isA5 ? 'text-sm' : 'text-sm sm:text-base'
                  }`}
                >
                  {previewInvoice.customer_name}
                </p>
                <p className="text-xs text-slate-600">
                  Telp / WA: {previewInvoice.customer_phone || '-'}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  STATUS & PEMBAYARAN
                </p>
                <div className="mt-1 flex items-center gap-2 sm:justify-end">
                  <span
                    className={`print-exact rounded-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      previewInvoice.status === 'LUNAS'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {previewInvoice.status}
                  </span>
                  <span className="print-exact rounded-md bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 uppercase">
                    {previewInvoice.payment_method}
                  </span>
                </div>
              </div>
            </div>

            <div className={`overflow-x-auto ${isA5 ? 'mt-3' : 'mt-4'}`}>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                    <th className="py-2 pr-2">NO</th>
                    <th className="py-2 pr-2">UNIT HP / SPESIFIKASI</th>
                    <th className="py-2 pr-2">KONDISI</th>
                    <th className="py-2 pr-2">GARANSI</th>
                    <th className="py-2 pr-2 text-center">QTY</th>
                    <th className="py-2 text-right">HARGA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {previewInvoice.items.map((it, i) => (
                    <tr key={i}>
                      <td
                        className={`pr-2 font-semibold text-slate-500 ${
                          isA5 ? 'py-1.5' : 'py-2.5'
                        }`}
                      >
                        {i + 1}
                      </td>
                      <td className={`pr-2 ${isA5 ? 'py-1.5' : 'py-2.5'}`}>
                        <p className="font-extrabold text-slate-900 uppercase">
                          {it.item_name}
                        </p>
                        {it.imei_sn && (
                          <p className="font-mono text-[10px] text-slate-500">
                            IMEI / SN: {it.imei_sn}
                          </p>
                        )}
                      </td>
                      <td
                        className={`pr-2 font-semibold text-slate-700 ${
                          isA5 ? 'py-1.5' : 'py-2.5'
                        }`}
                      >
                        {it.condition}
                      </td>
                      <td
                        className={`pr-2 font-semibold text-blue-600 ${
                          isA5 ? 'py-1.5' : 'py-2.5'
                        }`}
                      >
                        {it.warranty}
                      </td>
                      <td
                        className={`pr-2 text-center font-bold text-slate-800 ${
                          isA5 ? 'py-1.5' : 'py-2.5'
                        }`}
                      >
                        {it.qty}
                      </td>
                      <td
                        className={`text-right font-extrabold whitespace-nowrap text-slate-900 ${
                          isA5 ? 'py-1.5' : 'py-2.5'
                        }`}
                      >
                        {formatRupiah(it.price * it.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className={`flex justify-end border-t-2 border-slate-200 ${
                isA5 ? 'mt-3 pt-2.5' : 'mt-4 pt-3'
              }`}
            >
              <div className="w-full max-w-xs space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Subtotal</span>
                  <span>{formatRupiah(previewInvoice.total_amount)}</span>
                </div>
                <div
                  className={`print-exact flex items-center justify-between rounded-xl bg-blue-600 px-4 text-white ${
                    isA5 ? 'py-2' : 'py-2.5'
                  }`}
                >
                  <span className="text-xs font-bold uppercase">
                    Total Bayar
                  </span>
                  <span className="text-sm font-extrabold sm:text-base">
                    {formatRupiah(previewInvoice.total_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`grid gap-4 border-t border-slate-100 sm:grid-cols-12 ${
                isA5 ? 'mt-4 pt-3' : 'mt-6 pt-4'
              }`}
            >
              <div className="sm:col-span-6">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  <span>Catatan & Ketentuan Garansi</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  {previewInvoice.notes || '-'}
                </p>
              </div>

              <div className="flex justify-between gap-4 text-center text-xs sm:col-span-6 sm:justify-end">
                <div className="w-32">
                  <p className="text-slate-400">Pembeli,</p>
                  <div
                    className={`flex items-center justify-center ${
                      isA5 ? 'h-12' : 'h-16'
                    }`}
                  >
                    {previewInvoice.buyer_signature ? (
                      <img
                        src={previewInvoice.buyer_signature}
                        alt="TTD Pembeli"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCodSignModal(previewInvoice)}
                        className="rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-2 py-1 text-[10px] font-bold text-amber-700 hover:bg-amber-100 print:hidden"
                      >
                        + TTD Pembeli
                      </button>
                    )}
                  </div>
                  <p className="border-t border-slate-300 px-2 pt-1 font-bold text-slate-800">
                    {previewInvoice.customer_name}
                  </p>
                </div>

                <div className="w-32">
                  <p className="text-slate-400">Hormat Kami,</p>
                  <div
                    className={`flex items-center justify-center ${
                      isA5 ? 'h-12' : 'h-16'
                    }`}
                  >
                    {previewInvoice.seller_signature && (
                      <img
                        src={previewInvoice.seller_signature}
                        alt="TTD Admin"
                        className="max-h-full max-w-full object-contain"
                      />
                    )}
                  </div>
                  <p className="border-t border-slate-300 px-2 pt-1 font-bold text-blue-600">
                    {profile.display_name} ({profile.store_name})
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL KHUSUS TANDA TANGAN COD DI LAYAR HP ================= */}
      {isCodSignOpen && previewInvoice && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs print:hidden">
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-100 bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Tanda Tangan Serah Terima COD
                </h3>
                <p className="text-xs text-slate-400">
                  Pembeli: <strong>{previewInvoice.customer_name}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCodSignOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCodSignature} className="mt-4 space-y-4">
              <SignaturePad
                label={`Tanda Tangan Pembeli (${previewInvoice.customer_name})`}
                value={codBuyerSig}
                onChange={setCodBuyerSig}
              />

              <SignaturePad
                label={`Tanda Tangan Penjual (${profile.display_name})`}
                value={codSellerSig}
                onChange={setCodSellerSig}
              />

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 select-none">
                <input
                  type="checkbox"
                  checked={codSetLunas}
                  onChange={(e) => setCodSetLunas(e.target.checked)}
                  className="h-4 w-4 rounded border-emerald-400 text-blue-600"
                />
                <span>
                  Tandai status invoice menjadi <strong>LUNAS</strong>
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCodSignOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingCodSig}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-60"
                >
                  {savingCodSig ? 'Menyimpan...' : 'Simpan Tanda Tangan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
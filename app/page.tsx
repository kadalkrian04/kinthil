'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Smartphone,
  MessageCircle,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  BatteryCharging,
  Wifi,
  Award,
  ArrowRight,
  Cpu,
} from 'lucide-react';

// Ganti dengan nomor WhatsApp IRSAND GADGET (format 628xxx tanpa + atau spasi)
const WHATSAPP_NUMBER = '6281234567890';

type ShowcaseTab = 'iphone' | 'android' | 'tradein';

const SHOWCASE_DATA: Record<
  ShowcaseTab,
  {
    label: string;
    badge: string;
    headline: string;
    description: string;
    phoneTitle: string;
    phoneSubtitle: string;
    metrics: { label: string; value: string }[];
    highlights: { title: string; desc: string }[];
    waMessage: string;
  }
> = {
  iphone: {
    label: 'iPhone Series',
    badge: 'Best Seller • iBox & Ex-Inter',
    headline: 'iPhone 11 – 16 Pro Max Ready Stock',
    description:
      'Unit terkurasi ketat. Fisik mulus, fungsi normal 100%, bebas blokir IMEI, dan siap pakai langsung.',
    phoneTitle: 'iPhone 15 Pro',
    phoneSubtitle: 'Natural Titanium • 256GB',
    metrics: [
      { label: 'Battery Health', value: '95% – 100%' },
      { label: 'True Tone & Face ID', value: 'Aktif Normal' },
      { label: 'Sinyal & IMEI', value: 'All Operator Aman' },
    ],
    highlights: [
      { title: 'Fullset & Unit Only', desc: 'Tersedia opsi sesuai budget' },
      { title: 'Lolos 35 Titik QC', desc: 'Layar, kamera & speaker teruji' },
    ],
    waMessage:
      'Halo IRSAND GADGET, saya mau tanya stok & daftar harga iPhone yang ready hari ini.',
  },
  android: {
    label: 'Android Flagship',
    badge: 'Resmi Indonesia • Mulus Terawat',
    headline: 'Samsung S-Series, Xiaomi & Flagship Lainnya',
    description:
      'Pilihan Android performa tinggi dengan layar jernih, kamera tajam, dan garansi resmi maupun toko.',
    phoneTitle: 'Galaxy S24 Ultra',
    phoneSubtitle: 'Titanium Gray • 12/512GB',
    metrics: [
      { label: 'Kondisi Layar', value: 'Clean No Shadow' },
      { label: 'Performa & Suhu', value: 'Stabil & Normal' },
      { label: 'Kelengkapan', value: 'Original Bawaan' },
    ],
    highlights: [
      { title: 'Garansi Resmi & Toko', desc: 'Jaminan aman pemakaian' },
      { title: 'Siap COD & Cek Sepuasnya', desc: 'Transparan sebelum deal' },
    ],
    waMessage:
      'Halo IRSAND GADGET, boleh info stok HP Android flagship yang ready?',
  },
  tradein: {
    label: 'Tukar Tambah',
    badge: 'Proses Cepat • Harga Transparan',
    headline: 'Upgrade HP Lama Anda Tanpa Ribet',
    description:
      'Bawa atau kirim detail kondisi HP lama Anda, kami bantu hitung selisih tukar tambah secara fair dan cepat.',
    phoneTitle: 'Program Trade-In',
    phoneSubtitle: 'iPhone & Android Diterima',
    metrics: [
      { label: 'Estimasi Harga', value: 'Cepat via WhatsApp' },
      { label: 'Data Pribadi', value: 'Dibantu Pindah & Reset' },
      { label: 'Transaksi', value: 'COD / Langsung Toko' },
    ],
    highlights: [
      { title: 'Terima Kondisi Mulus/Minus', desc: 'Penilaian jujur & masuk akal' },
      { title: 'Langsung Bawa Pulang', desc: 'Unit baru langsung siap pakai' },
    ],
    waMessage:
      'Halo IRSAND GADGET, saya mau tanya estimasi tukar tambah HP saya.',
  },
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('iphone');
  const current = SHOWCASE_DATA[activeTab];

  const defaultWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Halo IRSAND GADGET, saya mau tanya stok unit HP yang ready.'
  )}`;
  const dynamicWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    current.waMessage
  )}`;

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Bagian Atas: Gradasi Biru Langit ke Putih */}
      <div className="bg-gradient-to-b from-[#4ea5ff] via-[#7abaff] to-white pb-12">
        {/* Floating Pill Navbar */}
        <header className="sticky top-0 z-50 px-4 pt-5">
          <nav className="mx-auto flex max-w-3xl items-center justify-between rounded-full border border-white/10 bg-[#0f172a]/90 px-4 py-2.5 text-white shadow-xl backdrop-blur-md">
            <Link href="/" className="flex items-center gap-2.5 pl-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white shadow-inner">
                <Smartphone className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold tracking-tight">
                IRSAND GADGET
              </span>
            </Link>

            <div className="hidden items-center gap-6 text-xs font-medium text-slate-300 sm:flex">
              <a href="#etalase" className="transition hover:text-white">
                Etalase
              </a>
              <a href="#layanan" className="transition hover:text-white">
                Keunggulan
              </a>
              <a href="#kontak" className="transition hover:text-white">
                Kontak
              </a>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                Admin
              </Link>
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow transition hover:bg-blue-50"
              >
                Chat WA
              </a>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="mx-auto max-w-5xl px-4 pt-14 text-center">
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/80 text-white shadow-lg ring-4 ring-white/30 backdrop-blur">
            <Sparkles className="h-6 w-6" />
          </div>

          <h1 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl">
            Gadget berkualitas,{' '}
            <span className="font-light underline decoration-white/60 decoration-dotted underline-offset-8">
              siap langsung pakai.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/95 sm:text-base">
            IRSAND GADGET melayani jual beli smartphone baru & second
            pilihan, tukar tambah, serta konsultasi unit terbaik sesuai
            kebutuhan Anda.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={defaultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <MessageCircle className="h-4 w-4 text-blue-600" />
              Hubungi WhatsApp
            </a>
            <a
              href="#etalase"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f172a] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-800"
            >
              Lihat Etalase Unit
            </a>
          </div>

          <p className="mt-4 text-xs font-medium text-white/90">
            Unit Terkurasi • Garansi Toko • COD & Kirim Aman
          </p>

          {/* INNOVATIVE INTERACTIVE GADGET SHOWCASE */}
          <div
            id="etalase"
            className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-3xl border border-blue-100 bg-white text-left shadow-2xl"
          >
            {/* Header Bar dengan Interactive Category Pills */}
            <div className="flex flex-col items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:flex-row">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                <span className="text-xs font-bold tracking-wide text-slate-700">
                  ETALASE & STANDAR UNIT
                </span>
              </div>

              {/* Tab Switcher */}
              <div className="flex rounded-full border border-slate-200/80 bg-white p-1 shadow-xs">
                {(
                  [
                    { id: 'iphone', text: 'iPhone Series' },
                    { id: 'android', text: 'Android' },
                    { id: 'tradein', text: 'Tukar Tambah' },
                  ] as { id: ShowcaseTab; text: string }[]
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-blue-600'
                      }`}
                    >
                      {tab.text}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Showcase: Kiri Mockup HP Live QC, Kanan Detail & CTA */}
            <div className="grid items-center gap-8 p-6 sm:grid-cols-12 sm:p-8">
              {/* Kiri: Visual Smartphone Card Modern (Biru & Putih) */}
              <div className="sm:col-span-5">
                <div className="mx-auto max-w-[260px] rounded-[2.2rem] border-[5px] border-slate-900 bg-gradient-to-b from-blue-600 via-blue-500 to-sky-400 p-4 text-white shadow-xl">
                  {/* Dynamic Island Notch */}
                  <div className="mx-auto mb-4 flex h-5 w-20 items-center justify-end rounded-full bg-slate-950 px-2">
                    <span className="h-2 w-2 rounded-full bg-blue-400/60" />
                  </div>

                  {/* Screen Content */}
                  <div className="rounded-2xl bg-white/95 p-4 text-slate-900 shadow-inner backdrop-blur">
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                        PASSED QC
                      </span>
                      <div className="flex items-center gap-1 text-slate-400">
                        <Wifi className="h-3 w-3 text-blue-600" />
                        <BatteryCharging className="h-3.5 w-3.5 text-emerald-500" />
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-extrabold tracking-tight text-slate-900">
                      {current.phoneTitle}
                    </h3>
                    <p className="text-[11px] font-medium text-slate-500">
                      {current.phoneSubtitle}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                      {current.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="flex items-center justify-between text-[11px]"
                        >
                          <span className="text-slate-500">{m.label}</span>
                          <span className="font-bold text-slate-800">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-center text-[10px] font-semibold tracking-wider text-white/90 uppercase">
                    IRSAND GADGET VERIFIED
                  </p>
                </div>
              </div>

              {/* Kanan: Penjelasan Kategori & Tombol Tanya Stok Dinamis */}
              <div className="flex flex-col justify-between sm:col-span-7">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    <Award className="h-3.5 w-3.5" />
                    {current.badge}
                  </span>

                  <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {current.headline}
                  </h2>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {current.description}
                  </p>

                  {/* 2 Highlight Cards */}
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {current.highlights.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                          <p className="text-xs font-bold text-slate-900">
                            {item.title}
                          </p>
                        </div>
                        <p className="mt-1 pl-6 text-[11px] text-slate-500">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Cpu className="h-4 w-4 text-blue-600" />
                    <span>Update stok harian langsung dari admin</span>
                  </div>

                  <a
                    href={dynamicWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-blue-700"
                  >
                    Tanya {current.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bagian Layanan */}
      <section id="layanan" className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Dirancang agar belanja gadget lebih tenang.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          Setiap unit yang kami tawarkan sudah melewati proses seleksi ketat,
          sehingga Anda mendapatkan perangkat terbaik tanpa rasa khawatir.
        </p>

        {/* 3 Cards Grid */}
        <div className="mt-10 grid gap-5 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Unit Terkurasi & Bergaransi
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Semua fungsi kamera, layar, baterai, dan sinyal dipastikan normal
              100% sebelum unit dipasarkan ke pembeli.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <RefreshCw className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Tukar Tambah & Jual Unit
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Ingin upgrade ke seri lebih baru atau jual HP lama Anda? Kami siap
              bantu proses taksir harga secara transparan.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Konsultasi & Order via WA
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Tanya detail foto/video unit, cek ketersediaan stok harian, hingga
              atur jadwal COD langsung lewat WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* Footer Putih Bersih (Layout Rata Kiri-Kanan) */}
      <footer
        id="kontak"
        className="border-t border-slate-200/80 bg-white pt-12 pb-8"
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            {/* Kiri: Brand & Deskripsi */}
            <div className="max-w-md">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-900">
                    IRSAND GADGET
                  </h3>
                  <p className="text-xs font-medium text-blue-600">
                    Jual Beli & Tukar Tambah Smartphone Terpercaya
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Ada pertanyaan seputar ketersediaan stok unit, konsultasi
                spesifikasi, atau ingin tukar tambah HP? Hubungi admin resmi
                kami.
              </p>
            </div>

            {/* Kanan: Tombol WhatsApp & Instagram */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Admin
              </a>

              <a
                href="https://instagram.com/irsand.gadget"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 text-blue-600"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                @irsand.gadget
              </a>
            </div>
          </div>

          {/* Garis Pembatas & Copyright */}
          <div className="mt-8 border-t border-slate-200/80 pt-6 text-center">
            <p className="text-xs text-slate-400">
              © 2026 IRSAND GADGET. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
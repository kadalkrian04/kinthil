'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MessageCircle,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  BatteryCharging,
  Wifi,
  Award,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import type { LandingContent } from '../lib/landing';

type ShowcaseTab = 'iphone' | 'android' | 'tradein';

export default function LandingClient({
  content,
}: {
  content: LandingContent;
}) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('iphone');
  const current = content.showcase[activeTab];

  const cleanWa = (content.whatsappNumber || '6281234567890').replace(/\D/g, '');
  const defaultWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Halo ${content.storeName}, saya mau tanya stok iPhone Inter bekas (seri X - 16) yang ready hari ini.`
  )}`;
  const dynamicWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    current.waMessage
  )}`;

  const metrics = [
    { label: current.metric1Label, value: current.metric1Value },
    { label: current.metric2Label, value: current.metric2Value },
    { label: current.metric3Label, value: current.metric3Value },
  ];

  const highlights = [
    { title: current.highlight1Title, desc: current.highlight1Desc },
    { title: current.highlight2Title, desc: current.highlight2Desc },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Bagian Atas: Gradasi Biru Langit ke Putih */}
      <div className="bg-gradient-to-b from-[#4ea5ff] via-[#7abaff] to-white pb-12">
        {/* Floating Pill Navbar */}
        <header className="sticky top-0 z-50 px-4 pt-4 sm:pt-5">
          <nav className="mx-auto flex max-w-3xl items-center justify-between rounded-full border border-white/15 bg-[#0f172a]/90 px-3.5 py-2 text-white shadow-xl backdrop-blur-md sm:px-4 sm:py-2.5">
            <Link href="/" className="flex items-center gap-2.5 pl-0.5">
              <img
                src="/icon-irsand.png"
                alt={content.storeName}
                className="h-8 w-8 rounded-full bg-white object-contain p-0.5 shadow-inner"
              />
              <span className="text-xs font-extrabold tracking-tight uppercase sm:text-sm">
                {content.storeName}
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
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                Admin
              </Link>
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow transition hover:bg-blue-50 sm:px-4"
              >
                Chat WA
              </a>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="mx-auto max-w-5xl px-4 pt-12 text-center sm:pt-16">
          {/* Logo Monogram Bulat IRSAND GADGET */}
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-white p-1.5 shadow-xl ring-4 ring-white/35">
            <img
              src="/icon-irsand.png"
              alt={content.storeName}
              className="h-full w-full rounded-full object-contain"
            />
          </div>

          <h1 className="mx-auto max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl sm:leading-tight">
            {content.heroTitleMain}{' '}
            <span className="font-light underline decoration-white/60 decoration-dotted underline-offset-8">
              {content.heroTitleAccent}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/95 sm:text-base">
            {content.heroDescription}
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
            {content.heroSubtext}
          </p>

          {/* INTERACTIVE GADGET SHOWCASE */}
          <div
            id="etalase"
            className="mx-auto mt-12 max-w-4xl scroll-mt-24 overflow-hidden rounded-3xl border border-blue-100 bg-white text-left shadow-2xl"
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
              <div className="flex flex-wrap justify-center rounded-full border border-slate-200/80 bg-white p-1 shadow-2xs">
                {(
                  [
                    { id: 'iphone', text: content.showcase.iphone.label },
                    { id: 'android', text: content.showcase.android.label },
                    { id: 'tradein', text: content.showcase.tradein.label },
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
              {/* Kiri: Visual Smartphone Card Modern */}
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
                      {metrics.map((m, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="text-slate-500">{m.label}</span>
                          <span className="text-right font-bold text-slate-800">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-center text-[10px] font-semibold tracking-wider text-white/90 uppercase">
                    {content.storeName} VERIFIED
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
                    {highlights.map((item, idx) => (
                      <div
                        key={idx}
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
      <section
        id="layanan"
        className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 text-center"
      >
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {content.sectionTitle}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
          {content.sectionSubtitle}
        </p>

        {/* 3 Cards Grid */}
        <div className="mt-10 grid gap-5 text-left sm:grid-cols-3">
          {content.services.map((srv, idx) => {
            const IconComponent =
              idx === 0 ? ShieldCheck : idx === 1 ? RefreshCw : MessageCircle;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <IconComponent className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {srv.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {srv.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer Putih Bersih (Logo IRSAND GADGET + WA + Instagram + TikTok) */}
      <footer
        id="kontak"
        className="border-t border-slate-200/80 bg-white pt-12 pb-8"
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            {/* Kiri: Brand & Deskripsi */}
            <div className="max-w-md">
              <div className="flex items-center gap-3">
                <img
                  src="/icon-irsand.png"
                  alt={content.storeName}
                  className="h-11 w-11 shrink-0 rounded-full border border-blue-100 bg-white object-contain p-0.5 shadow-sm"
                />
                <div>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-900 uppercase">
                    {content.storeName}
                  </h3>
                  <p className="text-xs font-medium text-blue-600">
                    {content.footerTagline}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                {content.footerDescription}
              </p>
            </div>

            {/* Kanan: Tombol WhatsApp, Instagram & TikTok */}
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={defaultWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Admin
              </a>

              {content.instagramHandle && (
                <a
                  href={content.instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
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
                  {content.instagramHandle}
                </a>
              )}

              {content.tiktokHandle && (
                <a
                  href={content.tiktokUrl || 'https://tiktok.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4 text-blue-600"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  {content.tiktokHandle}
                </a>
              )}
            </div>
          </div>

          {/* Garis Pembatas & Copyright */}
          <div className="mt-8 border-t border-slate-200/80 pt-6 text-center">
            <p className="text-xs text-slate-400">
              © 2026 {content.storeName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
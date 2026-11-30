'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Smartphone,
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Username atau password salah.');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Koneksi bermasalah, silakan coba lagi.');
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#eef6ff] via-[#f7faff] to-[#dbeafe] px-4 py-12 text-slate-900">
      {/* Tombol Kembali ke Beranda */}
      <Link
        href="/"
        className="fixed top-5 left-5 z-20 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-blue-300 hover:text-blue-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Beranda
      </Link>

      {/* Container Utama: Kartu Login Kiri + Ilustrasi HP Kanan */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center gap-12 lg:flex-row lg:gap-16">
        {/* Kartu Login Putih */}
        <div className="w-full max-w-[400px] rounded-[28px] border border-white bg-white p-8 shadow-[0_20px_50px_rgba(37,99,235,0.12)] sm:p-9">
          {/* App Icon Biru */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/25">
            <Smartphone className="h-7 w-7" />
          </div>

          {/* Title & Subtitle */}
          <div className="mt-5 text-center">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
              IRSAND GADGET
            </h1>
            <p className="mt-0.5 text-xs font-semibold text-blue-600">
              Management System
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Masuk untuk mengakses dashboard kas & penjualan
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Login */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username Admin"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pr-4 pl-10 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pr-11 pl-10 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-600"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Remember Me</span>
              </label>

              <span className="font-medium text-blue-600">Private Access</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-700 hover:to-sky-600 disabled:opacity-60"
            >
              <span>{loading ? 'Memproses...' : 'Login'}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Info Box Bawah Kartu */}
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600" />
            <span>Terkoneksi aman ke Neon PostgreSQL</span>
          </div>
        </div>

        {/* Ilustrasi 2 Smartphone Miring (Tema Biru-Putih) */}
        <div className="relative hidden h-[360px] w-[290px] items-center justify-center lg:flex">
          {/* HP Belakang (Lebih Muda & Miring) */}
          <div className="absolute top-2 right-2 h-[310px] w-[165px] rotate-[12deg] rounded-[30px] border-[4px] border-white/80 bg-gradient-to-b from-sky-300 to-blue-400 p-3 shadow-xl opacity-80">
            <div className="mx-auto mt-1 h-3 w-12 rounded-full bg-white/40" />
          </div>

          {/* HP Depan (Biru Utama) */}
          <div className="relative z-10 -ml-8 flex h-[325px] w-[175px] -rotate-[12deg] flex-col items-center justify-between rounded-[32px] border-[5px] border-white bg-gradient-to-b from-blue-600 via-blue-500 to-sky-500 p-4 text-white shadow-[0_25px_50px_rgba(37,99,235,0.3)]">
            {/* Notch */}
            <div className="h-3.5 w-14 rounded-full bg-blue-900/35" />

            {/* Konten Tengah Layar HP */}
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Smartphone className="h-6 w-6 text-white" />
              </div>
              <p className="mt-3 text-xs font-extrabold tracking-wide uppercase">
                IRSAND GADGET
              </p>
              <p className="mt-1 text-[10px] leading-tight text-blue-100">
                Cashflow & Sales System
              </p>
            </div>

            {/* Home Indicator */}
            <div className="h-1 w-16 rounded-full bg-white/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
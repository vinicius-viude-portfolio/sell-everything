import React, { useState } from 'react';
import { api } from '../lib/api';
import { setToken } from '../lib/auth';
import { useNavigate } from 'react-router-dom';

export default function AdminLoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const { token } = await api<{ token: string }>('/api/auth/login', {
        method: 'POST',
        json: { email, password },
      });
      setToken(token);
      nav('/admin', { replace: true });
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-4">
      <h1 className="mb-6 text-center text-2xl font-bold">Admin — Login</h1>
      <form onSubmit={doLogin} className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-sm">E-mail</span>
          <input
            value={email} onChange={e=>setEmail(e.target.value)} type="email" required
            className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Senha</span>
          <input
            value={password} onChange={e=>setPassword(e.target.value)} type="password" required
            className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring"
          />
        </label>
        {err && <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">{err}</div>}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}

import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Product } from '../types';
import AdminProductForm from './AdminProductForm';
import StatusPill from '../components/StatusPill';
import { currencyFmt } from '../config';

export default function AdminHome() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const load = async () => {
    try {
      const data = await api<Product[]>('/api/products', { auth: true });
      setProducts(data);
    } catch (e: any) { setErr(String(e?.message || e)); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id: string) => {
    if (!confirm('Excluir este produto?')) return;
    try {
      await api(`/api/products/${id}`, { method: 'DELETE', auth: true });
      await load();
    } catch (e: any) { alert(String(e?.message || e)); }
  };

  return (
    <AdminLayout>
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm text-gray-500">Gerencie o catálogo</div>
        <button onClick={() => setEditing({})} className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">
          Novo produto
        </button>
      </div>

      {editing && (
        <AdminProductForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}

      {err && <div className="mb-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">{err}</div>}

      {!products ? (
        <div className="p-3 text-gray-500">Carregando…</div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {products.map((p) => (
            <li key={p.id} className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-[96px_1fr_auto] sm:items-center">
              <img src={p.images?.[0] || 'https://picsum.photos/200/150?blur=1'} alt="thumb" className="h-24 w-24 rounded-lg object-cover" />
              <div>
                <div className="flex items-center gap-2">
                  <div className="font-semibold">{p.name}</div>
                  <StatusPill status={p.status} />
                </div>
                <div className="text-sm text-gray-500">{currencyFmt.format(p.price)} • {p.pickupMethod}</div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setEditing(p)} className="rounded-lg border px-3 py-1.5 text-sm">Editar</button>
                <button onClick={() => remove(p.id)} className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700">Excluir</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminLayout>
  );
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl p-3">
      <header className="sticky top-0 z-10 -mx-3 mb-3 border-b bg-white/80 px-3 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Admin — Produtos</h1>
          <div className="flex items-center gap-2">
            <a href="/" className="rounded-lg border px-3 py-1.5 text-sm">Ver página pública</a>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

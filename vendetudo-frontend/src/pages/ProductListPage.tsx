import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const data = await api<Product[]>('/api/products');
        if (live) setProducts(data);
      } catch (e: any) {
        setErr(String(e?.message || e));
      }
    })();
    return () => { live = false; };
  }, []);

  if (err) return <div className="p-4 text-center text-red-600">Erro ao carregar produtos: {err}</div>;
  if (!products) return <div className="p-4 text-center text-gray-500">Carregando…</div>;

  return (
    <main className="mx-auto w-full max-w-6xl p-3 lg:p-6">
      <header className="py-3 lg:py-4">
        <h1 className="text-xl lg:text-2xl font-semibold tracking-tight">VendeTudo</h1>
        <p className="text-xs lg:text-sm text-gray-500">Produtos usados — Mobile‑first</p>
      </header>

      {/* MOBILE: 1 coluna  |  DESKTOP: 2–3 colunas */}
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
        {products.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>

      <footer className="py-8 text-center text-[10px] lg:text-xs text-gray-400">
        © {new Date().getFullYear()} VendeTudo
      </footer>
    </main>
  );
}

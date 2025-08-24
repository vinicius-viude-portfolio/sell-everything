import { API_BASE, DEV_FAKE_API } from '../config';
import { getToken } from './auth';
import type { Product } from '../types';

export async function api<T = any>(
  path: string,
  opts: { method?: string; json?: any; auth?: boolean } = {}
): Promise<T> {
  const { method = 'GET', json, auth = false } = opts;

  if (DEV_FAKE_API) return fakeApi<T>(path, { method, json, auth });

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) {
    const t = getToken();
    if (t) headers['Authorization'] = `Bearer ${t}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: json ? JSON.stringify(json) : undefined,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `${res.status} ${res.statusText}`);
  }

  const ct = res.headers.get('content-type') ?? '';
  return (ct.includes('application/json') ? res.json() : (res.text() as any)) as T;
}

/******************* FAKE API (opcional) ***************************/
const FAKE_DB: { products: Product[]; token: string } = {
  products: [
    {
      id: 'p1',
      name: 'Cafeteira Black+Decker',
      description: 'Pouco uso, 110v, inclui filtro permanente.',
      price: 90,
      pickupMethod: 'Retirada em Abu Dhabi, Khalifa City A',
      status: 'available',
      images: [
        'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1488900128323-21503983a07e?q=80&w=1200&auto=format&fit=crop',
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'p2',
      name: 'Bicicleta Urbana',
      description: 'Quadro M, 21 marchas, em ótimo estado.',
      price: 850,
      pickupMethod: 'A combinar em Abu Dhabi',
      status: 'reserved',
      images: [
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?q=80&w=1200&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1488900128323-21503983a07e?q=80&w=1200&auto=format&fit=crop',
      ],
      createdAt: new Date().toISOString(),
    },
  ],
  token: 'fake.jwt.token',
};


async function fakeApi<T = any>(
  path: string,
  { method = 'GET', json, auth }: { method?: string; json?: any; auth?: boolean }
): Promise<T> {
  await new Promise((r) => setTimeout(r, 200));

  if (path === '/api/auth/login' && method === 'POST') {
    if (json?.email && json?.password) return { token: FAKE_DB.token } as T;
    throw new Error('Credenciais inválidas');
  }
  if (path === '/api/products' && method === 'GET') {
    return [...FAKE_DB.products] as T;
  }
  if (path === '/api/products' && method === 'POST') {
    if (auth && getToken()) {
      const p: Product = {
        ...json,
        id: `p${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };
      FAKE_DB.products.unshift(p);
      return p as T;
    }
    throw new Error('Não autorizado');
  }
  if (path.startsWith('/api/products/') && method === 'PUT') {
    const id = path.split('/').pop();
    const ix = FAKE_DB.products.findIndex((p) => p.id === id);
    if (ix >= 0) {
      FAKE_DB.products[ix] = { ...FAKE_DB.products[ix], ...json } as Product;
      return FAKE_DB.products[ix] as T;
    }
    throw new Error('Produto não encontrado');
  }
  if (path.startsWith('/api/products/') && method === 'DELETE') {
    const id = path.split('/').pop();
    const before = FAKE_DB.products.length;
    FAKE_DB.products = FAKE_DB.products.filter((p) => p.id !== id);
    if (FAKE_DB.products.length < before) return { ok: true } as T;
    throw new Error('Produto não encontrado');
  }
  if (path === '/api/uploads/presign' && method === 'POST') {
    const uploads = (json?.files || []).map((f: any) => ({
      fileName: f.fileName,
      url: 'https://example.com/fake-presigned',
      key: `fake/${Date.now()}-${f.fileName}`,
      publicUrl: URL.createObjectURL(new Blob([''], { type: f.contentType || 'image/jpeg' })),
    }));
    return { uploads } as T;
  }

  throw new Error(`Rota fake não implementada: ${method} ${path}`);
}

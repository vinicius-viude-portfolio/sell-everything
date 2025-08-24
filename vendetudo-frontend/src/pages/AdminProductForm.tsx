import React, { useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { Product } from '../types';

type Props = {
  initial?: Partial<Product>;
  onCancel?: () => void;
  onSaved?: () => void;
};

export default function AdminProductForm({ initial = {}, onCancel, onSaved }: Props) {
  const isEdit = Boolean(initial?.id);
  const [name, setName] = useState(initial.name || '');
  const [description, setDescription] = useState(initial.description || '');
  const [price, setPrice] = useState<number | string>(initial.price ?? '');
  const [pickupMethod, setPickupMethod] = useState(initial.pickupMethod || '');
  const [status, setStatus] = useState<'available' | 'reserved'>((initial.status as any) || 'available');
  const [images, setImages] = useState<string[]>(initial.images || []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const onFiles = (files: FileList | null) => {
    const arr = Array.from(files || []);
    setNewFiles((prev) => [...prev, ...arr]);
  };

  const previewNew = useMemo(
    () => newFiles.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
    [newFiles]
  );

  const doSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      let uploaded: string[] = [];

      if (newFiles.length) {
        // 1) pedir URLs pré-assinadas
        const presign = await api<{ uploads: { fileName: string; url: string; key: string; publicUrl: string }[] }>(
          '/api/uploads/presign',
          {
            method: 'POST',
            auth: true,
            json: { files: newFiles.map((f) => ({ fileName: f.name, contentType: f.type || 'application/octet-stream' })) },
          }
        );
        // 2) PUT dos arquivos (se url real) + coletar publicUrl
        const results: string[] = [];
        for (let idx = 0; idx < newFiles.length; idx++) {
          const f = newFiles[idx];
          const u = presign.uploads[idx];
          if (!u) continue;
          if (u.url && /^https?:\/\//i.test(u.url)) {
            try {
              await fetch(u.url, { method: 'PUT', body: f, headers: { 'Content-Type': f.type || 'application/octet-stream' } });
            } catch { /* fake mode ignora */ }
          }
          results.push(u.publicUrl);
        }
        uploaded = results;
      }

      const payload: Partial<Product> = {
        name,
        description,
        price: Number(price) || 0,
        pickupMethod,
        status,
        images: [...images, ...uploaded],
      };

      if (isEdit) await api(`/api/products/${initial.id}`, { method: 'PUT', auth: true, json: payload });
      else await api(`/api/products`, { method: 'POST', auth: true, json: payload });

      onSaved?.();
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  const removeImage = (url: string) => setImages((imgs) => imgs.filter((x) => x !== url));
  const removeNew = (name: string) => setNewFiles((files) => files.filter((f) => f.name !== name));

  return (
    <form onSubmit={doSave} className="mb-4 rounded-xl border p-3">
      <div className="mb-2 text-sm font-semibold">{isEdit ? 'Editar' : 'Novo'} produto</div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm">Nome</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Preço</span>
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring" />
        </label>
        <label className="sm:col-span-2 block">
          <span className="mb-1 block text-sm">Descrição</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Forma de retirada</span>
          <input value={pickupMethod} onChange={(e) => setPickupMethod(e.target.value)} className="w-full rounded-xl border px-3 py-2 outline-none ring-emerald-500 focus:ring" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full rounded-xl border px-3 py-2">
            <option value="available">Disponível</option>
            <option value="reserved">Reservado</option>
          </select>
        </label>

        <div className="sm:col-span-2">
          <div className="mb-1 text-sm">Imagens</div>

          {/* existentes */}
          {images?.length > 0 && (
            <div className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {images.map((u) => (
                <div key={u} className="relative">
                  <img src={u} alt="img" className="h-20 w-full rounded-lg object-cover" />
                  <button type="button" onClick={() => removeImage(u)} className="absolute right-1 top-1 rounded-full bg-black/50 px-2 text-xs text-white">×</button>
                </div>
              ))}
            </div>
          )}

          {/* novos (pré-visualização) */}
          {previewNew?.length > 0 && (
            <div className="mb-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {previewNew.map((p) => (
                <div key={p.name} className="relative">
                  <img src={p.url} alt={p.name} className="h-20 w-full rounded-lg object-cover" />
                  <button type="button" onClick={() => removeNew(p.name)} className="absolute right-1 top-1 rounded-full bg-black/50 px-2 text-xs text-white">×</button>
                </div>
              ))}
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">
            <input onChange={(e) => onFiles(e.target.files)} type="file" accept="image/*" multiple className="hidden" />
            Adicionar imagens…
          </label>
        </div>
      </div>

      {err && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">{err}</div>}

      <div className="mt-3 flex items-center gap-2">
        <button disabled={busy} className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? 'Salvando…' : 'Salvar'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2">Cancelar</button>
      </div>
    </form>
  );
}

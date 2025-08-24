import  { useEffect } from 'react';
import type { Product } from '../types';
import { currencyFmt } from '../config';
import StatusPill from './StatusPill';
import Carousel from './Carousel';
import { encodeWhatsAppMessage } from '../utils/whatsapp';

type Props = { product: Product | Record<string, any> };

export default function ProductCard({ product }: Props) {
  // Tenta múltiplos nomes de campo para o título, com fallback
  const title =
    (product as any).name ??
    (product as any).Name ??
    (product as any).title ??
    (product as any).Title ??
    '';

  // Diagnóstico: loga se vier sem nome
  useEffect(() => {
    if (!title) {
      console.warn('Produto sem nome detectado. Campos recebidos:', product);
    }
  }, [title, product]);

  const description =
    (product as any).description ??
    (product as any).Description ??
    '';

  const price = Number((product as any).price ?? (product as any).Price ?? 0);
  const pickupMethod =
    (product as any).pickupMethod ??
    (product as any).PickupMethod ??
    '';
  const status =
    (product as any).status ??
    (product as any).Status ??
    'available';
  const images: string[] =
    (product as any).images ??
    (product as any).Images ??
    [];

  return (
    <article className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* z-0 garante que nada do carrossel sobreponha o conteúdo abaixo */}
      <div className="relative z-0">
        <Carousel images={images} name={title} />
      </div>

      {/* conteúdo com contraste garantido */}
      <div className="relative z-10 p-3">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold leading-tight text-gray-900">
            {title || 'Produto sem nome'}
          </h2>
          <StatusPill status={status} />
        </div>

        {description && (
          <p className="mb-2 text-sm text-gray-600">
            {description}
          </p>
        )}

        <div className="mb-3 text-lg font-bold text-gray-900">
          {currencyFmt.format(price)}
        </div>

        {pickupMethod && (
          <div className="mb-4 text-xs text-gray-500">
            {pickupMethod}
          </div>
        )}

        {/* Único link: WhatsApp */}
        <a
          href={encodeWhatsAppMessage({
            id: (product as any).id ?? (product as any).Id ?? '',
            name: title || 'Produto',
            description,
            price,
            pickupMethod,
            status,
            images,
          } as any)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center rounded-xl border border-emerald-500 px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 active:bg-emerald-100"
        >
          Falar no WhatsApp
        </a>
      </div>
    </article>
  );
}

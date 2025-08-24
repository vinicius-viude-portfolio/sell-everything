import type { Product } from '../types';
import { WHATSAPP_NUMBER, currencyFmt } from '../config';

export function encodeWhatsAppMessage(p: Product): string {
  const lines = [
    `Olá! Tenho interesse no produto: ${p.name}.`,
    `${p.description}`,
    `Preço: ${currencyFmt.format(p.price)}`,
    `Forma de retirada: ${p.pickupMethod}`,
  ];
  const text = encodeURIComponent(lines.join('\n'));
  const num = WHATSAPP_NUMBER.replace(/\D/g, '');
  return `https://wa.me/${num}?text=${text}`;
}

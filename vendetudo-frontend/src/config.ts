export const API_BASE: string = import.meta.env.VITE_API_BASE ?? 'http://localhost:5217';
export const WHATSAPP_NUMBER: string = import.meta.env.VITE_WHATSAPP_NUMBER ?? '+9715XXXXXXXX';
export const CURRENCY: string = import.meta.env.VITE_CURRENCY ?? 'AED';
export const DEV_FAKE_API: boolean = (import.meta.env.VITE_DEV_FAKE_API ?? 'false') === 'true';

export const currencyFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: CURRENCY });

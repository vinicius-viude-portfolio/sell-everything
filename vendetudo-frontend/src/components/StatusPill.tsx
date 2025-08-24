type Props = { status?: 'available' | 'reserved' | string };

export default function StatusPill({ status }: Props) {
  const s = String(status || '').toLowerCase();
  const label = s === 'reserved' ? 'Reservado' : 'Disponível';
  const cls =
    s === 'reserved'
      ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
      : 'bg-emerald-100 text-emerald-800 border-emerald-200';
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cls}`}>
      {label}
    </span>
  );
}

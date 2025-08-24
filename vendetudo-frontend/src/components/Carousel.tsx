import  { useEffect, useRef, useState } from 'react';

type Props = {
  images?: string[];
  name?: string;
  autoPlayMs?: number; // ex.: 4000 para auto-avançar
};

export default function Carousel({ images = [], name, autoPlayMs }: Props) {
  const [i, setI] = useState(0);
  const len = Math.max(images.length, 1);
  const ref = useRef<HTMLDivElement | null>(null);

  const go = (dir: number) => setI((prev) => (prev + dir + len) % len);
  const goto = (idx: number) => setI(((idx % len) + len) % len);

  // Gestos (touch)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startX = 0, dx = 0, dragging = false;

    const onStart = (e: TouchEvent) => { dragging = true; startX = e.touches[0].clientX; dx = 0; };
    const onMove  = (e: TouchEvent) => { if (!dragging) return; dx = e.touches[0].clientX - startX; };
    const onEnd   = () => { if (!dragging) return; dragging = false; if (Math.abs(dx) > 40) go(dx < 0 ? +1 : -1); };

    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove',  onMove,  { passive: true });
    el.addEventListener('touchend',   onEnd,   { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove',  onMove);
      el.removeEventListener('touchend',   onEnd);
    };
  }, [len]);

  // Teclado (← →)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(+1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [len]);

  // Auto‑play (opcional)
  useEffect(() => {
    if (!autoPlayMs || len <= 1) return;
    const id = setInterval(() => go(+1), autoPlayMs);
    return () => clearInterval(id);
  }, [autoPlayMs, len]);

  const src = images[i] || 'https://picsum.photos/800/600?grayscale&blur=1';

  return (
    <div
      ref={ref}
      className="
        relative w-full overflow-hidden rounded-t-2xl
        bg-neutral-900                       /* fundo escuro (sem branco) */
        flex items-center justify-center
        h-[52vh] sm:h-[420px]               /* limite real de altura */
      "
    >
      {/* Imagem SEM cortes */}
      <img
        src={src}
        alt={name}
        className="block w-full h-full object-contain max-w-full max-h-full select-none"
        loading="lazy"
        decoding="async"
        sizes="(max-width: 640px) 100vw, 600px"
      />

      {/* Gradiente de leitura no rodapé (melhora contraste) */}
      <div
        className="
          pointer-events-none absolute inset-x-0 bottom-0 h-16
          bg-gradient-to-t from-black/60 to-transparent
          z-10
        "
        aria-hidden
      />

      {len > 1 && (
        <>
          {/* Setas */}
          <button
            type="button"
            aria-label="Anterior"
            onClick={() => go(-1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/60 p-3 text-white backdrop-blur active:scale-95"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Próxima"
            onClick={() => go(+1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/60 p-3 text-white backdrop-blur active:scale-95"
          >
            ›
          </button>

          {/* Plaquinha para os indicadores (sempre visíveis) */}
          <div
            className="
              absolute bottom-2 left-1/2 -translate-x-1/2
              z-20 inline-flex items-center gap-1.5
              rounded-full bg-black/40 px-2 py-1
              backdrop-blur-sm
            "
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Ir para imagem ${idx + 1}`}
                onClick={() => goto(idx)}
                className={`h-2.5 w-2.5 rounded-full border transition ${
                  idx === i
                    ? 'bg-white border-white'
                    : 'bg-white/40 border-white/60 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

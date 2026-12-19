import { useMemo } from 'react';

const COLORS = ['#14b8a6', '#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899', '#10b981', '#f97316'];

/**
 * Ledakan confetti satu kali (CSS saja, tanpa library).
 * Dekoratif: aria-hidden, tidak ikut tercetak, dimatikan saat reduced-motion.
 */
export default function Confetti({ count = 36 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const power = 90 + Math.random() * 130;
        return {
          id: i,
          color: COLORS[i % COLORS.length],
          dx: `${Math.cos(angle) * power}px`,
          up: `${-Math.abs(Math.sin(angle)) * power - 40}px`,
          dy: `${140 + Math.random() * 160}px`,
          rot: `${(Math.random() - 0.5) * 900}deg`,
          delay: `${Math.random() * 120}ms`,
          round: i % 3 === 0,
        };
      }),
    [count],
  );

  return (
    <div aria-hidden="true" className="no-print pointer-events-none absolute inset-x-0 top-6 z-10 h-0 overflow-visible">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            background: p.color,
            borderRadius: p.round ? '999px' : undefined,
            width: p.round ? 8 : undefined,
            height: p.round ? 8 : undefined,
            animationDelay: p.delay,
            '--dx': p.dx,
            '--dy': p.dy,
            '--up': p.up,
            '--rot': p.rot,
          }}
        />
      ))}
    </div>
  );
}

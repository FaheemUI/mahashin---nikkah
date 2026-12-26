import { useEffect, useRef } from 'react';

interface AmbientMotesProps {
  active: boolean;
  variant?: 'gold' | 'palace';
}

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  type: 'mote' | 'petal';
  rot: number;
  vRot: number;
  hue: string;
}

export function AmbientMotes({ active, variant = 'palace' }: AmbientMotesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = variant === 'gold' ? 24 : 28;
    const petalPalette = ['#F6D4CE', '#EFC2BC', '#FAF0EC', '#E8C5BA'];

    const motes: Mote[] = Array.from({ length: count }, (_, i) => {
      const isPetal = variant === 'palace' && i % 4 === 0;
      return {
        x: Math.random() * (width || 420),
        y: Math.random() * (height || 760),
        r: isPetal ? 3.5 + Math.random() * 3.5 : 1.1 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * (isPetal ? 0.36 : 0.16),
        vy: isPetal ? 0.35 + Math.random() * 0.45 : -(0.14 + Math.random() * 0.28),
        alpha: isPetal ? 0.52 + Math.random() * 0.28 : 0.22 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        type: isPetal ? 'petal' : 'mote',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        hue: petalPalette[Math.floor(Math.random() * petalPalette.length)],
      };
    });

    let t = 0;
    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.x += m.vx + Math.sin(t + m.phase) * 0.18;
        m.y += m.vy;
        m.rot += m.vRot;

        if (m.type === 'mote') {
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          const twinkle = 0.55 + 0.45 * Math.sin(t * 1.9 + m.phase);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.6);
          grad.addColorStop(0, `rgba(255, 245, 208, ${m.alpha * twinkle})`);
          grad.addColorStop(0.5, `rgba(242, 198, 112, ${m.alpha * twinkle * 0.45})`);
          grad.addColorStop(1, 'rgba(242, 198, 112, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (m.y > height + 18) {
            m.y = -18;
            m.x = Math.random() * width;
          }
          if (m.x < -18) m.x = width + 18;
          if (m.x > width + 18) m.x = -18;

          ctx.save();
          ctx.globalAlpha = m.alpha;
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot);
          ctx.fillStyle = m.hue;
          ctx.beginPath();
          ctx.ellipse(0, 0, m.r, m.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [active, variant]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

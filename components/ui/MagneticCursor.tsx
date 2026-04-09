'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useCursorStore, type CursorVariant } from '@/lib/store';

// Trailing particle for empty-space mode
interface Particle {
  x: number;
  y: number;
  alpha: number;
  size: number;
  id: number;
}

const TRAIL_LENGTH = 12;

export default function MagneticCursor() {
  const cursorDotRef  = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const trailRef      = useRef<HTMLDivElement[]>([]);
  const canvasRef     = useRef<HTMLCanvasElement>(null);

  const posRef     = useRef({ x: -200, y: -200 });
  const ringPosRef = useRef({ x: -200, y: -200 });
  const variantRef = useRef<CursorVariant>('default');
  const particlesRef = useRef<Particle[]>([]);
  const rafRef     = useRef<number>(0);
  const pIdRef     = useRef(0);

  const { variant, setPosition } = useCursorStore();
  variantRef.current = variant;

  // Spawn trail particles
  const spawnParticle = useCallback((x: number, y: number) => {
    if (variantRef.current !== 'default') return;
    particlesRef.current.push({
      x, y,
      alpha: 0.8,
      size: Math.random() * 3 + 1,
      id: pIdRef.current++,
    });
    if (particlesRef.current.length > TRAIL_LENGTH) {
      particlesRef.current.shift();
    }
  }, []);

  useEffect(() => {
    const dot  = cursorDotRef.current;
    const ring = cursorRingRef.current;
    const canvas = canvasRef.current;
    if (!dot || !ring || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas
    const resizeCanvas = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Mouse move
    const onMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      setPosition(e.clientX, e.clientY);
      spawnParticle(e.clientX, e.clientY);
    };
    window.addEventListener('mousemove', onMouseMove);

    // Animation loop
    const animate = () => {
      // ─ Dot: snap instantly
      const { x, y } = posRef.current;
      dot.style.transform = `translate(${x - 4}px, ${y - 4}px)`;

      // ─ Ring: laggy follow
      ringPosRef.current.x += (x - ringPosRef.current.x) * 0.12;
      ringPosRef.current.y += (y - ringPosRef.current.y) * 0.12;
      ring.style.transform = `translate(${ringPosRef.current.x - 20}px, ${ringPosRef.current.y - 20}px)`;

      // ─ Canvas: particle trail
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current.forEach((p, i) => {
        p.alpha *= 0.88;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${p.alpha})`;
        ctx.fill();
      });
      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.02);

      rafRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', resizeCanvas);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Variant-based ring styles
  const ringStyles: Record<CursorVariant, React.CSSProperties> = {
    default: {
      width: 40, height: 40,
      borderRadius: '50%',
      border: '1.5px solid rgba(0,212,255,0.6)',
      background: 'transparent',
    },
    text: {
      width: 2, height: 28,
      borderRadius: '1px',
      background: 'var(--plasma-blue)',
      border: 'none',
    },
    button: {
      width: 56, height: 56,
      borderRadius: '50%',
      border: '1.5px solid rgba(0,212,255,0.8)',
      background: 'rgba(0,212,255,0.08)',
      mixBlendMode: 'screen',
    },
    image: {
      width: 48, height: 48,
      borderRadius: '50%',
      border: '1.5px solid rgba(255,255,255,0.5)',
      background: 'rgba(255,255,255,0.05)',
    },
    link: {
      width: 44, height: 44,
      borderRadius: '50%',
      border: '1.5px solid rgba(123,47,255,0.8)',
      background: 'rgba(123,47,255,0.08)',
    },
    hidden: {
      opacity: 0,
    },
  };

  return (
    <>
      {/* Particle trail canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 49,
        }}
        aria-hidden
      />

      {/* Cursor dot */}
      <div
        ref={cursorDotRef}
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--plasma-blue)',
          pointerEvents: 'none',
          zIndex: 'calc(var(--z-cursor) + 1)',
          boxShadow: '0 0 8px rgba(0,212,255,0.8)',
          willChange: 'transform',
          transition: 'opacity 0.2s',
          opacity: variant === 'hidden' ? 0 : 1,
        }}
      />

      {/* Cursor ring */}
      <div
        ref={cursorRingRef}
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 'var(--z-cursor)',
          willChange: 'transform',
          transition: 'width 0.3s var(--ease-spring), height 0.3s var(--ease-spring), border-radius 0.3s var(--ease-spring), background 0.3s ease, opacity 0.3s ease, border 0.3s ease',
          ...ringStyles[variant],
        }}
      />
    </>
  );
}

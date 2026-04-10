'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useEasterEggStore, useCursorStore } from '@/lib/store';

// ─── Konami Code Listener ────────────────────────────────
const KONAMI = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a',
];

function useKonamiListener() {
  const seqRef   = useRef<string[]>([]);
  const { activateKonami, setMatrix } = useEasterEggStore();

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      seqRef.current = [...seqRef.current, e.key].slice(-KONAMI.length);
      if (seqRef.current.join(',') === KONAMI.join(',')) {
        activateKonami();
        fireworks();
      }
      // "matrix" typed anywhere
      const typed = seqRef.current.join('').toLowerCase();
      if (typed.endsWith('matrix')) setMatrix(true);
      // "hire me" typed anywhere
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [activateKonami, setMatrix]);
}

// ─── Canvas Confetti (procedural, no library) ────────────
function fireworks() {
  // Use canvas-confetti if available
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const confetti = require('canvas-confetti').default;
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ['#00D4FF', '#7B2FFF', '#39FF14', '#FFB800', '#FF3C3C'];

    const frame = () => {
      confetti({
        particleCount: 6,
        angle: 60, spread: 55, origin: { x: 0 },
        colors, zIndex: 99999,
      });
      confetti({
        particleCount: 6,
        angle: 120, spread: 55, origin: { x: 1 },
        colors, zIndex: 99999,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  } catch {
    // silently ignore
  }
}

// ─── Matrix Rain Canvas ──────────────────────────────────
function MatrixRain({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const fontSize  = 14;
    const cols      = Math.floor(canvas.width / fontSize);
    const drops     = Array(cols).fill(1);
    const chars     = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()アイウエオカキクケコサシスセソタチツテトナニヌネノ';

    const draw = () => {
      ctx.fillStyle = 'rgba(3,3,6,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        // Leading char is bright
        ctx.fillStyle = i % 20 === 0 ? '#FFFFFF' : '#39FF14';
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    rafRef.current = setInterval(draw, 33) as unknown as number;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      clearInterval(rafRef.current);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 99998,
        cursor: 'pointer',
      }}
      onClick={onClose}
      title="Press ESC or click to exit"
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />
      <div style={{
        position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)',
        fontFamily: 'monospace', fontSize: '11px', color: '#39FF14',
        letterSpacing: '0.3em', opacity: 0.6, textAlign: 'center',
      }}>
        PRESS ESC OR CLICK TO EXIT THE MATRIX
      </div>
    </div>
  );
}

// ─── HireMe Toast ────────────────────────────────────────
function HireMeToast({ onDone }: { onDone: () => void }) {
  const setVariant = useCursorStore((s) => s.setVariant);
  useEffect(() => {
    fireworks();
    const t = setTimeout(onDone, 5000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        zIndex: 99999,
        textAlign: 'center',
        pointerEvents: 'none',
        animation: 'particleAppear 0.6s var(--ease-void) both',
      }}
    >
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(36px,7vw,80px)',
        fontWeight: 900,
        background: 'linear-gradient(135deg, #00D4FF 0%, #7B2FFF 50%, #39FF14 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.03em',
        lineHeight: 1,
        textShadow: 'none',
        marginBottom: '16px',
        filter: 'drop-shadow(0 0 40px rgba(0,212,255,0.5))',
      }}>
        HIRE ME.
      </div>
      <div style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '13px',
        color: 'var(--ghost-dim)',
        letterSpacing: '0.2em',
      }}>
        ↑↑↓↓←→←→BA ACTIVATED
      </div>
      <button
        onMouseEnter={() => setVariant('button')}
        onMouseLeave={() => setVariant('default')}
        onClick={onDone}
        style={{
          marginTop: '24px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--plasma-blue)',
          background: 'transparent',
          border: '1px solid var(--plasma-blue)',
          borderRadius: '4px',
          padding: '8px 20px',
          cursor: 'none',
          letterSpacing: '0.2em',
          pointerEvents: 'all',
        }}
      >
        RETURN TO VOID
      </button>
    </div>
  );
}

// ─── Easter Egg Overlay ──────────────────────────────────
function EasterEggOverlay() {
  const { matrixActive, konamiActivated, setMatrix } = useEasterEggStore();
  const [showHireMe, setShowHireMe]   = useState(false);
  const [prevKonami, setPrevKonami]   = useState(false);

  // Trigger HireMe once per Konami activation
  useEffect(() => {
    if (konamiActivated && !prevKonami) {
      setShowHireMe(true);
      setPrevKonami(true);
    }
  }, [konamiActivated, prevKonami]);

  const closeMatrix = useCallback(() => setMatrix(false), [setMatrix]);

  if (matrixActive) {
    return (
      <MatrixRain onClose={closeMatrix} />
    );
  }

  if (showHireMe) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 99997, background: 'rgba(3,3,6,0.75)', backdropFilter: 'blur(8px)' }}>
        <HireMeToast onDone={() => setShowHireMe(false)} />
      </div>
    );
  }

  return null;
}

// ─── Main Export ─────────────────────────────────────────
export default function EasterEggSystem() {
  useKonamiListener();
  return <EasterEggOverlay />;
}

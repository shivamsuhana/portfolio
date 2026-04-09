'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useEasterEggStore } from '@/lib/store';

// ─── Konami Code ──────────────────────────────
const KONAMI = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a',
];

// ─── Matrix Rain Canvas ───────────────────────
function MatrixRain({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const fontSize = 14;
    const cols = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(cols).fill(1);

    const CHARS = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズヅブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEF';

    const draw = () => {
      ctx.fillStyle = 'rgba(3,3,6,0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillStyle = drops[i] * fontSize < canvas.height * 0.1 ? '#00D4FF' : '#39FF14';
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 35);
    const timeout  = setTimeout(onClose, 8000);

    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-toast)', cursor: 'none' }}
    >
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      <div style={{
        position: 'absolute', bottom: '40px', left: '50%',
        transform: 'translateX(-50%)',
        fontFamily: 'var(--font-mono)', fontSize: '11px',
        color: 'var(--acid-green)', opacity: 0.7, letterSpacing: '0.2em',
        textShadow: '0 0 10px var(--acid-green)',
      }}>
        CLICK ANYWHERE TO EXIT MATRIX
      </div>
    </div>
  );
}

// ─── Pipe Screensaver ─────────────────────────
function PipeScreensaver({ onExit }: { onExit: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    ctx.fillStyle = '#030306';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const PIPE_CHARS = ['─','│','┌','┐','└','┘','├','┤','┬','┴','┼'];
    const cellW = 18; const cellH = 18;
    const cols = Math.ceil(canvas.width / cellW) + 2;
    const rows = Math.ceil(canvas.height / cellH) + 2;

    let x = Math.floor(cols / 2);
    let y = Math.floor(rows / 2);
    let dir = 0;
    const DIRS = [[1,0],[0,1],[-1,0],[0,-1]];
    const colors = ['#00D4FF','#7B2FFF','#39FF14','#FFB800'];
    let colorIdx = 0;

    const step = () => {
      if (Math.random() < 0.25) {
        dir = Math.floor(Math.random() * 4);
        colorIdx = (colorIdx + 1) % colors.length;
      }
      const newX = x + DIRS[dir][0];
      const newY = y + DIRS[dir][1];
      if (newX < 0 || newX >= cols || newY < 0 || newY >= rows) {
        x = Math.floor(Math.random() * cols);
        y = Math.floor(Math.random() * rows);
        return;
      }
      const char = PIPE_CHARS[Math.floor(Math.random() * PIPE_CHARS.length)];
      ctx.fillStyle = '#030306';
      ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
      ctx.fillStyle = colors[colorIdx];
      ctx.font = `${cellH}px 'JetBrains Mono', monospace`;
      ctx.shadowColor = colors[colorIdx];
      ctx.shadowBlur = 6;
      ctx.fillText(char, x * cellW + 2, y * cellH + cellH - 2);
      ctx.shadowBlur = 0;
      x = newX;
      y = newY;
    };

    const interval = setInterval(step, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      onClick={onExit}
      style={{ position: 'fixed', inset: 0, zIndex: 'var(--z-toast)', cursor: 'none' }}
    >
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      <div style={{
        position: 'absolute', bottom: '40px', left: '50%',
        transform: 'translateX(-50%)',
        fontFamily: 'var(--font-mono)', fontSize: '11px',
        color: 'var(--plasma-blue)', opacity: 0.6, letterSpacing: '0.2em',
      }}>
        VOID OS PIPES — CLICK TO WAKE
      </div>
    </div>
  );
}

// ─── "Hire Me" Confetti Toast ─────────────────
function HireMeToast({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 'var(--z-toast)',
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(36px, 6vw, 72px)',
        fontWeight: 900,
        color: 'var(--ghost-white)',
        textAlign: 'center',
        animation: 'particleAppear 0.5s var(--ease-spring) forwards',
        textShadow: '0 0 40px var(--plasma-blue), 0 0 80px var(--void-purple)',
        pointerEvents: 'none',
        letterSpacing: '-0.03em',
      }}
    >
      🎉 YES! HIRE ME!
      <div style={{ fontSize: '16px', fontFamily: 'var(--font-mono)', color: 'var(--plasma-blue)', marginTop: '8px', fontWeight: 400, letterSpacing: '0.2em' }}>
        Excellent taste.
      </div>
    </div>
  );
}

// ─── Konami Toast (auto-dismiss) ──────────────
function KonamiToast({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed', bottom: '32px', left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 'var(--z-toast)',
        background: 'rgba(123,47,255,0.15)',
        border: '1px solid var(--void-purple)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 24px',
        fontFamily: 'var(--font-mono)', fontSize: '13px',
        color: 'var(--ghost-white)',
        animation: 'particleAppear 0.4s var(--ease-void) forwards',
        backdropFilter: 'blur(16px)',
        boxShadow: 'var(--glow-purple)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >
      <span style={{ color: 'var(--void-purple)' }}>↑↑↓↓←→←→BA</span>
      {' '}— LAB.beta <span style={{ color: 'var(--acid-green)' }}>UNLOCKED</span>
    </div>
  );
}

// ─── Main Easter Egg System ───────────────────
export default function EasterEggSystem() {
  const {
    matrixActive, screensaverActive, konamiActivated,
    setMatrix, setScreensaver, activateKonami,
  } = useEasterEggStore();

  const konamiRef     = useRef<string[]>([]);
  const typeBufferRef = useRef<string>('');
  const idleTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Local UI states (need re-renders)
  const [hireMeVisible, setHireMeVisible] = useState(false);
  const [konamiToastVisible, setKonamiToastVisible] = useState(false);

  // Track previous konami state to show toast only on transition
  const prevKonamiRef = useRef(false);
  useEffect(() => {
    if (konamiActivated && !prevKonamiRef.current) {
      setKonamiToastVisible(true);
    }
    prevKonamiRef.current = konamiActivated;
  }, [konamiActivated]);

  // Confetti
  const fireConfetti = useCallback(async () => {
    try {
      const mod = await import('canvas-confetti');
      const confetti = mod.default;
      const fire = (ratio: number, opts: object) =>
        confetti({ origin: { y: 0.6 }, ...opts, particleCount: Math.floor(200 * ratio) });
      fire(0.25, { spread: 26, startVelocity: 55 });
      fire(0.2,  { spread: 60 });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
      fire(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
      fire(0.1,  { spread: 120, startVelocity: 45 });
    } catch {}
  }, []);

  // Idle screensaver
  const resetIdle = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setScreensaver(true);
    }, 180_000); // 3 minutes
  }, [setScreensaver]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      // Konami
      konamiRef.current = [...konamiRef.current, e.key].slice(-KONAMI.length);
      if (konamiRef.current.join(',') === KONAMI.join(',')) {
        activateKonami();
        konamiRef.current = [];
      }

      // "hire me" — catch printable characters only
      if (e.key.length === 1) {
        typeBufferRef.current = (typeBufferRef.current + e.key).slice(-8).toLowerCase();
        if (typeBufferRef.current.replace(/\s/g, '').includes('hireme')) {
          fireConfetti();
          setHireMeVisible(true);
          typeBufferRef.current = '';
        }
      }

      resetIdle();
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousemove', resetIdle);
    window.addEventListener('click', resetIdle);
    window.addEventListener('touchstart', resetIdle);
    resetIdle();

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousemove', resetIdle);
      window.removeEventListener('click', resetIdle);
      window.removeEventListener('touchstart', resetIdle);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [activateKonami, fireConfetti, resetIdle]);

  return (
    <>
      {matrixActive      && <MatrixRain onClose={() => setMatrix(false)} />}
      {screensaverActive && <PipeScreensaver onExit={() => setScreensaver(false)} />}
      {hireMeVisible     && <HireMeToast onDone={() => setHireMeVisible(false)} />}
      {konamiToastVisible && <KonamiToast onDone={() => setKonamiToastVisible(false)} />}
    </>
  );
}

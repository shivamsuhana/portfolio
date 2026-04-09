'use client';

import { useRef, useEffect } from 'react';

interface NoiseBgProps {
  className?: string;
  opacity?: number;
  /** If true, render a full-screen fixed overlay */
  fixed?: boolean;
}

export default function NoiseBg({ className = '', opacity = 0.03, fixed = false }: NoiseBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 256;
    const H = 256;
    canvas.width  = W;
    canvas.height = H;

    const draw = () => {
      const imageData = ctx.createImageData(W, H);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i]     = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      aria-hidden
      className={className}
      style={{
        position: fixed ? 'fixed' : 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: fixed ? 'var(--z-overlay)' : undefined,
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity,
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
}

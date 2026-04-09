'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { useCursorStore } from '@/lib/store';

interface AsciiPhotoProps {
  /** src of image to convert. If null, uses a generated synthetic portrait */
  src?: string | null;
  width?: number;
  height?: number;
  className?: string;
}

// ASCII chars from dark to light
const ASCII_CHARS = ' .:-=+*#%@█';
const DENSITY = ASCII_CHARS.length - 1;

// Generate a synthetic "face" using canvas primitives — used until real photo provided
function drawSyntheticFace(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // Background gradient
  const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.8);
  bg.addColorStop(0, '#1a1a2e');
  bg.addColorStop(1, '#03030a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Face oval
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.45, w * 0.38);
  grad.addColorStop(0, '#c9a87c');
  grad.addColorStop(0.7, '#a07850');
  grad.addColorStop(1, '#6b4c30');
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.44, w * 0.32, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1a1006';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.12, w * 0.34, h * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  const eyeY = h * 0.38;
  [[w * 0.37, eyeY], [w * 0.63, eyeY]].forEach(([ex, ey]) => {
    // White
    ctx.fillStyle = '#f0f0f0';
    ctx.beginPath();
    ctx.ellipse(ex, ey, w * 0.065, h * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iris
    const irisGrad = ctx.createRadialGradient(ex, ey, 0, ex, ey, w * 0.035);
    irisGrad.addColorStop(0, '#2a5298');
    irisGrad.addColorStop(0.6, '#1a3378');
    irisGrad.addColorStop(1, '#000');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, ey, w * 0.035, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(ex, ey, w * 0.018, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(ex + w * 0.01, ey - h * 0.01, w * 0.008, 0, Math.PI * 2);
    ctx.fill();
  });

  // Nose
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.42);
  ctx.lineTo(w * 0.47, h * 0.54);
  ctx.lineTo(w * 0.53, h * 0.54);
  ctx.stroke();

  // Mouth
  ctx.strokeStyle = '#8b4513';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.62, w * 0.1, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Subtle plasma-blue glow around face
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.3, w * 0.5, h * 0.44, w * 0.55);
  glow.addColorStop(0, 'transparent');
  glow.addColorStop(1, 'rgba(0,212,255,0.08)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

// Convert image data to ASCII
function imageToAscii(
  imageData: ImageData,
  cols: number,
  rows: number,
  srcW: number,
  srcH: number,
): string[][] {
  const cellW = srcW / cols;
  const cellH = srcH / rows;
  const result: string[][] = [];

  for (let row = 0; row < rows; row++) {
    const line: string[] = [];
    for (let col = 0; col < cols; col++) {
      let total = 0;
      let count = 0;
      for (let py = 0; py < Math.ceil(cellH); py++) {
        for (let px = 0; px < Math.ceil(cellW); px++) {
          const x = Math.floor(col * cellW + px);
          const y = Math.floor(row * cellH + py);
          if (x < srcW && y < srcH) {
            const i = (y * srcW + x) * 4;
            total += (imageData.data[i] * 0.299 +
                      imageData.data[i + 1] * 0.587 +
                      imageData.data[i + 2] * 0.114);
            count++;
          }
        }
      }
      const avg = count ? total / count : 0;
      const charIdx = Math.floor((avg / 255) * DENSITY);
      line.push(ASCII_CHARS[charIdx]);
    }
    result.push(line);
  }
  return result;
}

export default function AsciiPhoto({ src = null, width = 340, height = 400, className = '' }: AsciiPhotoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const asciiCanvasRef = useRef<HTMLCanvasElement>(null);
  const photoCanvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState(false);
  const [asciiGrid, setAsciiGrid] = useState<string[][]>([]);
  const [loaded, setLoaded] = useState(false);
  const setVariant = useCursorStore((s) => s.setVariant);

  const COLS = 55;
  const ROWS = 65;

  const buildAscii = useCallback((imgCtx: CanvasRenderingContext2D, iw: number, ih: number) => {
    const imageData = imgCtx.getImageData(0, 0, iw, ih);
    const grid = imageToAscii(imageData, COLS, ROWS, iw, ih);
    setAsciiGrid(grid);
    setLoaded(true);
  }, []);

  useEffect(() => {
    const offscreen = document.createElement('canvas');
    const iw = width * 2;
    const ih = height * 2;
    offscreen.width  = iw;
    offscreen.height = ih;
    const ctx = offscreen.getContext('2d')!;

    if (src) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 0, 0, iw, ih);
        buildAscii(ctx, iw, ih);
      };
      img.onerror = () => {
        drawSyntheticFace(ctx, iw, ih);
        buildAscii(ctx, iw, ih);
      };
      img.src = src;
    } else {
      drawSyntheticFace(ctx, iw, ih);
      buildAscii(ctx, iw, ih);
    }

    // Also draw on photo canvas
    const photoCanvas = photoCanvasRef.current;
    if (photoCanvas) {
      photoCanvas.width  = iw;
      photoCanvas.height = ih;
      const pCtx = photoCanvas.getContext('2d')!;
      drawSyntheticFace(pCtx, iw, ih);
    }
  }, [src, width, height, buildAscii]);

  const charSize = width / COLS;

  return (
    <div
      ref={containerRef}
      className={className}
      onMouseEnter={() => { setHovered(true); setVariant('image'); }}
      onMouseLeave={() => { setHovered(false); setVariant('default'); }}
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid rgba(0,212,255,0.15)',
        boxShadow: hovered ? '0 0 40px rgba(0,212,255,0.2), 0 0 80px rgba(0,212,255,0.08)' : '0 4px 32px rgba(0,0,0,0.5)',
        transition: 'box-shadow 0.4s ease',
        cursor: 'none',
      }}
    >
      {/* ASCII layer */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '4px',
          opacity: hovered ? 0 : 1,
          transition: 'opacity 0.6s ease',
          background: 'var(--void-black)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {loaded && (
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: `${charSize * 1.1}px`,
              lineHeight: `${charSize}px`,
              letterSpacing: '-0.02em',
              color: 'transparent',
              backgroundImage: 'linear-gradient(135deg, #00D4FF 0%, #7B2FFF 50%, #39FF14 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              whiteSpace: 'pre',
              userSelect: 'none',
            }}
          >
            {asciiGrid.map((row, ri) => (
              <div key={ri}>{row.join('')}</div>
            ))}
          </div>
        )}
      </div>

      {/* Real photo layer */}
      <canvas
        ref={photoCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.6s ease',
          objectFit: 'cover',
        }}
      />

      {/* Hover label */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.2em',
          color: hovered ? 'var(--ghost-white)' : 'var(--plasma-blue)',
          opacity: 0.7,
          transition: 'color 0.4s',
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
        }}
      >
        {hovered ? '[ REAL ]' : '[ ASCII MODE ]'}
      </div>
    </div>
  );
}

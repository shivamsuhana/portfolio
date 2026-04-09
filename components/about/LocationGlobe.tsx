'use client';

import { useEffect, useRef, useState } from 'react';
import { LOCATIONS } from '@/lib/portfolio-data';

// A canvas-based rotating globe with location dots — no external dependency needed
const GLOBE_R = 130; // radius in px

function toXY(lat: number, lng: number, rotY: number, r: number) {
  const phi   = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + rotY) * Math.PI) / 180;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.cos(phi);
  const z = r * Math.sin(phi) * Math.sin(theta);
  return { x, y, z };
}

export default function LocationGlobe({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotRef    = useRef(180); // initial rotation so India faces front
  const rafRef    = useRef<number>(0);
  const dragging  = useRef(false);
  const lastX     = useRef(0);
  const [hoveredLoc, setHoveredLoc] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const DPR = window.devicePixelRatio || 1;
    const SIZE = GLOBE_R * 2 + 60;
    canvas.width  = SIZE * DPR;
    canvas.height = SIZE * DPR;
    canvas.style.width  = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;
    ctx.scale(DPR, DPR);
    const cx = SIZE / 2;
    const cy = SIZE / 2;

    const draw = () => {
      ctx.clearRect(0, 0, SIZE, SIZE);

      // ─ Sphere background ─────────────────────────
      const sphere = ctx.createRadialGradient(cx - 30, cy - 30, 0, cx, cy, GLOBE_R);
      sphere.addColorStop(0, 'rgba(0,212,255,0.08)');
      sphere.addColorStop(0.6, 'rgba(3,3,6,0.7)');
      sphere.addColorStop(1, 'rgba(123,47,255,0.12)');
      ctx.beginPath();
      ctx.arc(cx, cy, GLOBE_R, 0, Math.PI * 2);
      ctx.fillStyle = sphere;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,212,255,0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // ─ Latitude lines ────────────────────────────
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(232,232,240,0.06)';
      [-60, -30, 0, 30, 60].forEach((lat) => {
        const phi = ((90 - lat) * Math.PI) / 180;
        const r   = GLOBE_R * Math.sin(phi);
        const yy  = cy + GLOBE_R * Math.cos(phi);
        ctx.beginPath();
        ctx.ellipse(cx, yy, r, r * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // ─ Longitude lines ───────────────────────────
      for (let lng = 0; lng < 360; lng += 30) {
        const pts: { x: number; y: number; z: number }[] = [];
        for (let la = -90; la <= 90; la += 5) {
          pts.push(toXY(la, lng, rotRef.current, GLOBE_R));
        }
        ctx.beginPath();
        pts.forEach((p, i) => {
          if (p.z < 0) return; // only front hemisphere
          const ix = cx + p.x;
          const iy = cy - p.y;
          if (i === 0) ctx.moveTo(ix, iy);
          else ctx.lineTo(ix, iy);
        });
        ctx.strokeStyle = 'rgba(232,232,240,0.05)';
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // ─ Location dots ─────────────────────────────
      LOCATIONS.forEach((loc) => {
        const p = toXY(loc.lat, loc.lng, rotRef.current, GLOBE_R);
        if (p.z < 0) return; // back of globe

        const ix = cx + p.x;
        const iy = cy - p.y;
        const depthScale = (p.z + GLOBE_R) / (2 * GLOBE_R);

        const isHome    = loc.type === 'home';
        const dotColor  = isHome ? '#00D4FF' : '#7B2FFF';
        const glowColor = isHome ? 'rgba(0,212,255,0.5)' : 'rgba(123,47,255,0.5)';

        // Glow halo
        const grad = ctx.createRadialGradient(ix, iy, 0, ix, iy, 16 * depthScale);
        grad.addColorStop(0, glowColor);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ix, iy, 16 * depthScale, 0, Math.PI * 2);
        ctx.fill();

        // Dot
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(ix, iy, 5 * depthScale, 0, Math.PI * 2);
        ctx.fill();

        // Pulse ring (only home)
        if (isHome) {
          const pulseT = (Date.now() % 2000) / 2000;
          ctx.strokeStyle = `rgba(0,212,255,${1 - pulseT})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ix, iy, (5 + pulseT * 20) * depthScale, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Label
        if (depthScale > 0.5) {
          ctx.fillStyle = `rgba(232,232,240,${depthScale * 0.8})`;
          ctx.font = `${10 * depthScale}px var(--font-mono)`;
          ctx.fillText(loc.name, ix + 8 * depthScale, iy + 4 * depthScale);
        }
      });

      // ─ Atmosphere rim ────────────────────────────
      const rim = ctx.createRadialGradient(cx, cy, GLOBE_R * 0.85, cx, cy, GLOBE_R * 1.1);
      rim.addColorStop(0, 'transparent');
      rim.addColorStop(0.6, 'rgba(0,212,255,0.04)');
      rim.addColorStop(1, 'rgba(0,212,255,0.12)');
      ctx.beginPath();
      ctx.arc(cx, cy, GLOBE_R * 1.05, 0, Math.PI * 2);
      ctx.fillStyle = rim;
      ctx.fill();

      // Auto-rotate gently
      rotRef.current += 0.15;
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();

    // ─ Drag to rotate ─────────────────────────────
    const onDown = (e: MouseEvent) => { dragging.current = true; lastX.current = e.clientX; };
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      rotRef.current += (e.clientX - lastX.current) * 0.4;
      lastX.current = e.clientX;
    };
    const onUp = () => { dragging.current = false; };
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'var(--ghost-dim)',
          textTransform: 'uppercase',
        }}
      >
        // LOCATIONS — drag to rotate
      </div>
      <canvas
        ref={canvasRef}
        style={{ cursor: 'grab', touchAction: 'none' }}
      />
      {/* Legend */}
      <div style={{ display: 'flex', gap: '20px', fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
        <span style={{ color: 'var(--plasma-blue)' }}>● Home</span>
        <span style={{ color: 'var(--void-purple)' }}>● Work / Study</span>
      </div>
    </div>
  );
}

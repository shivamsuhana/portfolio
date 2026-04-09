'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { SKILLS, type Skill } from '@/lib/portfolio-data';

interface Node {
  id: string;
  label: string;
  proficiency: number;
  category: Skill['category'];
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  connected: string[];
  glowing: boolean;  // ripple state
  glowAlpha: number;
}

interface Edge { source: string; target: string }

// Category → color
const CAT_COLOR: Record<Skill['category'], string> = {
  frontend:  '#00D4FF',
  backend:   '#7B2FFF',
  language:  '#FFB800',
  database:  '#39FF14',
  devops:    '#FF6B35',
  ai:        '#FF3CAC',
  '3d':      '#00FFD1',
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

interface SkillPopupData {
  skill: Skill;
  x: number;
  y: number;
}

interface NeuralGraphProps {
  className?: string;
}

export default function NeuralGraph({ className = '' }: NeuralGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef  = useRef<Node[]>([]);
  const edgesRef  = useRef<Edge[]>([]);
  const rafRef    = useRef<number>(0);
  const sizeRef   = useRef({ w: 0, h: 0 });
  const mouseRef  = useRef({ x: -999, y: -999 });
  const [popup, setPopup] = useState<SkillPopupData | null>(null);

  // Build the graph from SKILLS data
  const initGraph = useCallback((w: number, h: number) => {
    const nodes: Node[] = SKILLS.map((s) => ({
      id:         s.id,
      label:      s.label,
      proficiency: s.proficiency,
      category:   s.category,
      x:          w * 0.1 + Math.random() * w * 0.8,
      y:          h * 0.1 + Math.random() * h * 0.8,
      vx: 0, vy: 0,
      r:  6 + (s.proficiency / 100) * 18, // radius scales with proficiency
      connected: s.connected,
      glowing:   false,
      glowAlpha: 0,
    }));

    const edges: Edge[] = [];
    SKILLS.forEach((s) => {
      s.connected.forEach((tid) => {
        if (!edges.find((e) =>
          (e.source === s.id && e.target === tid) ||
          (e.source === tid && e.target === s.id)
        )) {
          edges.push({ source: s.id, target: tid });
        }
      });
    });

    nodesRef.current = nodes;
    edgesRef.current = edges;
  }, []);

  // Trigger BFS ripple from a node
  const triggerRipple = useCallback((startId: string) => {
    const nodes = nodesRef.current;
    const visited = new Set<string>();
    const queue: { id: string; depth: number }[] = [{ id: startId, depth: 0 }];

    const step = () => {
      if (queue.length === 0) return;
      const { id, depth } = queue.shift()!;
      if (visited.has(id)) { step(); return; }
      visited.add(id);

      const node = nodes.find((n) => n.id === id);
      if (node) {
        node.glowing   = true;
        node.glowAlpha = 1;

        const skill = SKILLS.find((s) => s.id === id);
        skill?.connected.forEach((cid) => {
          if (!visited.has(cid)) queue.push({ id: cid, depth: depth + 1 });
        });
      }
      setTimeout(step, 80);
    };
    step();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const DPR = window.devicePixelRatio || 1;

    const resize = () => {
      const { offsetWidth: w, offsetHeight: h } = canvas.parentElement!;
      canvas.width  = w * DPR;
      canvas.height = h * DPR;
      canvas.style.width  = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.scale(DPR, DPR);
      sizeRef.current = { w, h };
      initGraph(w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    // ─── Physics simulation (force-directed) ────────
    const simulate = () => {
      const { w, h } = sizeRef.current;
      const nodes = nodesRef.current;
      const edges = edgesRef.current;

      // Repulsion between nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 1800 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx -= fx; a.vy -= fy;
          b.vx += fx; b.vy += fy;
        }
      }

      // Attraction along edges
      edges.forEach((e) => {
        const a = nodes.find((n) => n.id === e.source);
        const b = nodes.find((n) => n.id === e.target);
        if (!a || !b) return;
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.04;
        a.vx += (dx / dist) * force;
        a.vy += (dy / dist) * force;
        b.vx -= (dx / dist) * force;
        b.vy -= (dy / dist) * force;
      });

      // Center gravity
      nodes.forEach((n) => {
        n.vx += (w / 2 - n.x) * 0.002;
        n.vy += (h / 2 - n.y) * 0.002;
        n.vx *= 0.85;       // damping
        n.vy *= 0.85;
        n.x = clamp(n.x + n.vx, n.r, w - n.r);
        n.y = clamp(n.y + n.vy, n.r, h - n.r);

        // Decay glow
        if (n.glowing) {
          n.glowAlpha = Math.max(0, n.glowAlpha - 0.012);
          if (n.glowAlpha === 0) n.glowing = false;
        }
      });
    };

    // ─── Draw ────────────────────────────────────────
    const draw = () => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      const nodes = nodesRef.current;
      const edges = edgesRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      // Edges
      edges.forEach((e) => {
        const a = nodes.find((n) => n.id === e.source);
        const b = nodes.find((n) => n.id === e.target);
        if (!a || !b) return;

        const glow = Math.max(a.glowAlpha, b.glowAlpha);
        ctx.strokeStyle = glow > 0
          ? `rgba(0, 212, 255, ${0.08 + glow * 0.6})`
          : 'rgba(232,232,240,0.08)';
        ctx.lineWidth = glow > 0 ? 1.5 : 0.8;
        ctx.shadowBlur   = glow > 0 ? 6 : 0;
        ctx.shadowColor  = 'rgba(0,212,255,0.8)';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // Nodes
      nodes.forEach((n) => {
        const dist = Math.hypot(n.x - mx, n.y - my);
        const isHover = dist < n.r + 12;
        const color = CAT_COLOR[n.category];

        // Glow halo
        if (n.glowing || isHover) {
          const alpha = n.glowing ? n.glowAlpha : 0.5;
          const haloR = n.r + 12 + (n.glowing ? Math.sin(Date.now() * 0.01) * 4 : 0);
          const grad = ctx.createRadialGradient(n.x, n.y, n.r * 0.5, n.x, n.y, haloR);
          grad.addColorStop(0, color.replace(')', `, ${alpha * 0.6})`).replace('rgb', 'rgba'));
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Node circle
        const nodeGrad = ctx.createRadialGradient(n.x - n.r * 0.3, n.y - n.r * 0.3, 0, n.x, n.y, n.r);
        nodeGrad.addColorStop(0, color);
        nodeGrad.addColorStop(1, color + '99');
        ctx.fillStyle = nodeGrad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (isHover ? 1.2 : 1), 0, Math.PI * 2);
        ctx.fill();

        // Pulse ring (idle)
        const pT = ((Date.now() * 0.001 + n.proficiency * 0.1) % 2) / 2;
        ctx.strokeStyle = color + Math.round(Math.max(0, 1 - pT * 2) * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + pT * 16, 0, Math.PI * 2);
        ctx.stroke();

        // Label
        if (isHover || n.r > 14) {
          ctx.fillStyle = isHover ? '#fff' : 'rgba(232,232,240,0.85)';
          ctx.font = `${Math.round(9 + n.r * 0.2)}px var(--font-mono)`;
          ctx.textAlign = 'center';
          ctx.fillText(n.label, n.x, n.y + n.r + 14);
        }
      });

      simulate();
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();

    // ─── Mouse interaction ─────────────────────────
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = nodesRef.current.find((n) => Math.hypot(n.x - mx, n.y - my) < n.r + 12);
      if (hit) {
        triggerRipple(hit.id);
        const skill = SKILLS.find((s) => s.id === hit.id);
        if (skill) {
          setPopup({ skill, x: mx, y: my });
        }
      } else {
        setPopup(null);
      }
    };

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
    };
  }, [initGraph, triggerRipple]);

  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%' }}
      onMouseLeave={() => setPopup(null)}
    >
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, cursor: 'none' }}
      />

      {/* Skill popup */}
      {popup && (
        <div
          style={{
            position: 'absolute',
            left: Math.min(popup.x + 16, (sizeRef.current.w || 600) - 200),
            top: Math.max(popup.y - 80, 0),
            background: 'rgba(3,3,6,0.95)',
            border: `1px solid ${CAT_COLOR[popup.skill.category]}44`,
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            fontFamily: 'var(--font-mono)',
            zIndex: 10,
            minWidth: '180px',
            boxShadow: `0 0 20px ${CAT_COLOR[popup.skill.category]}33`,
            backdropFilter: 'blur(8px)',
            pointerEvents: 'none',
            animation: 'particleAppear 0.2s var(--ease-spring) forwards',
          }}
        >
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: CAT_COLOR[popup.skill.category],
              marginBottom: '6px',
            }}
          >
            {popup.skill.label}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--ghost-dim)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {popup.skill.category}
          </div>
          {/* Proficiency bar */}
          <div style={{ fontSize: '10px', color: 'var(--ghost-dim)', marginBottom: '4px' }}>
            PROFICIENCY
          </div>
          <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${popup.skill.proficiency}%`,
                height: '100%',
                background: CAT_COLOR[popup.skill.category],
                borderRadius: '2px',
              }}
            />
          </div>
          <div style={{ textAlign: 'right', fontSize: '11px', color: CAT_COLOR[popup.skill.category], marginTop: '4px' }}>
            {popup.skill.proficiency}%
          </div>
          {/* Connected skills */}
          <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {popup.skill.connected.map((cid) => {
              const cs = SKILLS.find((s) => s.id === cid);
              if (!cs) return null;
              return (
                <span key={cid} style={{ fontSize: '9px', color: CAT_COLOR[cs.category], border: `1px solid ${CAT_COLOR[cs.category]}44`, borderRadius: '4px', padding: '2px 6px' }}>
                  {cs.label}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Legend */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          pointerEvents: 'none',
        }}
      >
        {(Object.entries(CAT_COLOR) as [Skill['category'], string][]).map(([cat, color]) => (
          <span
            key={cat}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              color,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: 0.7,
            }}
          >
            ● {cat}
          </span>
        ))}
      </div>
    </div>
  );
}

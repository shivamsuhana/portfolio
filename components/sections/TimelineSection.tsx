'use client';

import { useEffect, useRef, useState } from 'react';
import { TIMELINE, type TimelineEntry } from '@/lib/portfolio-data';
import NoiseBg from '@/components/ui/NoiseBg';
import { useCursorStore } from '@/lib/store';

// ─── Particle burst for milestones ──────────
function MilestoneBurst({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <div aria-hidden style={{ position: 'fixed', left: x, top: y, pointerEvents: 'none', zIndex: 100 }}>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * 360;
        const r = 40 + Math.random() * 60;
        const tx = Math.cos((angle * Math.PI) / 180) * r;
        const ty = Math.sin((angle * Math.PI) / 180) * r;
        const size = 2 + Math.random() * 4;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: size, height: size,
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 6px ${color}`,
              left: -size / 2, top: -size / 2,
              animation: `particleBurst${i} 0.8s ease-out forwards`,
            }}
          />
        );
      })}
      <style>{`
        ${Array.from({ length: 18 }).map((_, i) => {
          const angle = (i / 18) * 360;
          const r = 40 + (i % 3) * 25;
          const tx = Math.cos((angle * Math.PI) / 180) * r;
          const ty = Math.sin((angle * Math.PI) / 180) * r;
          return `@keyframes particleBurst${i} { to { transform: translate(${tx}px, ${ty}px); opacity: 0; } }`;
        }).join('\n')}
      `}</style>
    </div>
  );
}

// ─── Single timeline entry card ──────────────
function TimelineCard({ entry, index, isLeft }: { entry: TimelineEntry; index: number; isLeft: boolean }) {
  const ref  = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [burst, setBurst]       = useState<{ x: number; y: number } | null>(null);
  const setVariant              = useCursorStore((s) => s.setVariant);

  // Intersection observer reveal
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setRevealed(true);
            io.disconnect();
          }, index * 120);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [index]);

  // Trigger particle burst when milestone card reveals
  useEffect(() => {
    if (revealed && entry.milestone) {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 4 });
      setTimeout(() => setBurst(null), 1200);
    }
  }, [revealed, entry.milestone]);

  const glow = entry.logoColor;

  return (
    <>
      {burst && <MilestoneBurst x={burst.x} y={burst.y} color={glow} />}
      <div
        ref={ref}
        style={{
          display: 'grid',
          gridTemplateColumns: isLeft ? '1fr 60px auto' : 'auto 60px 1fr',
          gap: '0',
          alignItems: 'flex-start',
          marginBottom: '0',
        }}
      >
        {/* Card side */}
        {isLeft ? (
          <>
            {/* Left card */}
            <div
              onMouseEnter={() => setVariant('button')}
              onMouseLeave={() => setVariant('default')}
              style={{
                gridColumn: 1,
                opacity: revealed ? 1 : 0,
                transform: revealed ? 'translateX(0)' : 'translateX(-40px)',
                transition: `opacity 0.6s ease, transform 0.6s cubic-bezier(0.34,1.56,0.64,1)`,
                paddingRight: '24px',
                textAlign: 'right',
              }}
            >
              <TimelineCardContent entry={entry} glow={glow} />
            </div>

            {/* Spine connector */}
            <TimelineSpine glow={glow} entry={entry} revealed={revealed} />

            {/* Right: date */}
            <div style={{ gridColumn: 3, paddingLeft: '24px', paddingTop: '6px', opacity: revealed ? 1 : 0, transition: 'opacity 0.6s ease 0.2s' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', letterSpacing: '0.1em' }}>
                {entry.dateStart} – {entry.dateEnd}
              </span>
            </div>
          </>
        ) : (
          <>
            {/* Left: date */}
            <div style={{ gridColumn: 1, paddingRight: '24px', paddingTop: '6px', textAlign: 'right', opacity: revealed ? 1 : 0, transition: 'opacity 0.6s ease 0.2s' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', letterSpacing: '0.1em' }}>
                {entry.dateStart} – {entry.dateEnd}
              </span>
            </div>

            {/* Spine connector */}
            <TimelineSpine glow={glow} entry={entry} revealed={revealed} />

            {/* Right card */}
            <div
              onMouseEnter={() => setVariant('button')}
              onMouseLeave={() => setVariant('default')}
              style={{
                gridColumn: 3,
                opacity: revealed ? 1 : 0,
                transform: revealed ? 'translateX(0)' : 'translateX(40px)',
                transition: `opacity 0.6s ease, transform 0.6s cubic-bezier(0.34,1.56,0.64,1)`,
                paddingLeft: '24px',
              }}
            >
              <TimelineCardContent entry={entry} glow={glow} />
            </div>
          </>
        )}
      </div>

      {/* Spine line segment between cards */}
      {index < TIMELINE.length - 1 && (
        <div style={{ gridColumn: 2, width: '2px', height: '48px', background: `linear-gradient(${glow}, rgba(255,255,255,0.06))`, margin: '0 auto', transform: 'translateX(-50%)', marginLeft: 'calc(50% - 1px)' }} />
      )}
    </>
  );
}

function TimelineSpine({ glow, entry, revealed }: { glow: string; entry: TimelineEntry; revealed: boolean }) {
  return (
    <div style={{ gridColumn: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0', paddingTop: '8px' }}>
      {/* Dot */}
      <div
        style={{
          width: entry.milestone ? '18px' : '12px',
          height: entry.milestone ? '18px' : '12px',
          borderRadius: '50%',
          background: glow,
          boxShadow: revealed
            ? `0 0 ${entry.milestone ? 20 : 10}px ${glow}88, 0 0 ${entry.milestone ? 40 : 20}px ${glow}44`
            : 'none',
          border: entry.milestone ? `2px solid ${glow}` : 'none',
          outline: entry.milestone ? `3px solid ${glow}33` : 'none',
          transition: 'box-shadow 0.4s ease',
          flexShrink: 0,
        }}
      />
    </div>
  );
}

function TimelineCardContent({ entry, glow }: { entry: TimelineEntry; glow: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(8,8,20,0.98)' : 'rgba(8,8,18,0.85)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${hovered ? glow + '55' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        transition: 'border 0.3s, background 0.3s, box-shadow 0.3s',
        boxShadow: hovered ? `0 0 20px ${glow}22, 0 8px 32px rgba(0,0,0,0.5)` : '0 4px 20px rgba(0,0,0,0.4)',
        marginBottom: '0',
      }}
    >
      {/* Company + role */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '10px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: glow, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '4px' }}>
            {entry.company}
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(15px,1.6vw,18px)', fontWeight: 700, color: 'var(--ghost-white)', lineHeight: 1.2 }}>
            {entry.role}
          </div>
        </div>
        {entry.milestone && (
          <span style={{ fontSize: '18px', flexShrink: 0, marginTop: '2px' }}>⚡</span>
        )}
      </div>

      {/* Description */}
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--ghost-dim)', lineHeight: 1.65, marginBottom: '14px' }}>
        {entry.description}
      </p>

      {/* Tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {entry.tags.map((t) => (
          <span key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: glow, border: `1px solid ${glow}44`, borderRadius: '4px', padding: '2px 8px', background: glow + '0d', letterSpacing: '0.08em' }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Main section ─────────────────────────────
export default function TimelineSection() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  // Career progress: years from start to now
  const startYear = Math.min(...TIMELINE.map((t) => parseInt(t.dateStart)));
  const nowYear = new Date().getFullYear();
  const progress = Math.min(100, ((nowYear - startYear) / 4) * 100);

  return (
    <section
      id="timeline-section"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--void-black)',
        overflowY: 'auto',
        padding: '80px 5% 100px',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s var(--ease-void)',
      }}
    >
      <NoiseBg opacity={0.02} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--warning-amber))' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.3em', color: 'var(--warning-amber)', textTransform: 'uppercase' }}>TIMELINE.log</span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(255,184,0,0.2), transparent)' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '48px', flexWrap: 'wrap', gap: '8px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,48px)', fontWeight: 800, color: 'var(--ghost-white)', letterSpacing: '-0.03em', lineHeight: 1 }}>
            The Journey
          </h2>
          {/* Progress bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)' }}>
              {startYear}
            </span>
            <div style={{ width: '120px', height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--warning-amber), var(--plasma-blue))', borderRadius: '2px', transition: 'width 1s ease' }} />
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--plasma-blue)' }}>
              {nowYear}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '48px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: 'var(--plasma-blue)', boxShadow: '0 0 8px rgba(0,212,255,0.5)' }} />
            Milestone
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--ghost-dim)' }} />
            Experience
          </div>
        </div>

        {/* Timeline entries */}
        <div style={{ position: 'relative' }}>
          {/* Vertical spine background */}
          <div aria-hidden style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px', background: 'rgba(255,255,255,0.05)', transform: 'translateX(-50%)', zIndex: 0 }} />

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '0' }}>
            {TIMELINE.map((entry, i) => (
              <div key={entry.id}>
                <TimelineCard entry={entry} index={i} isLeft={i % 2 === 0} />
                {i < TIMELINE.length - 1 && (
                  <div style={{ height: '32px', width: '2px', background: `linear-gradient(${entry.logoColor}, ${TIMELINE[i+1].logoColor})`, margin: '0 auto' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* End node */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '0', gap: '12px' }}>
          <div
            style={{
              width: '24px', height: '24px', borderRadius: '50%',
              background: 'var(--acid-green)',
              boxShadow: '0 0 20px rgba(57,255,20,0.6), 0 0 40px rgba(57,255,20,0.3)',
              animation: 'pulseRing 2s ease-out infinite',
            }}
          />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            PRESENT — BUILDING
          </div>
        </div>
      </div>
    </section>
  );
}

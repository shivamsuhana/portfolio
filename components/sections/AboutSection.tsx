'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { OWNER } from '@/lib/portfolio-data';
import GlowCard from '@/components/ui/GlowCard';
import NoiseBg from '@/components/ui/NoiseBg';

const AsciiPhoto      = dynamic(() => import('@/components/about/AsciiPhoto'), { ssr: false });
const KineticManifesto = dynamic(() => import('@/components/about/KineticManifesto'), { ssr: false });
const LocationGlobe   = dynamic(() => import('@/components/about/LocationGlobe'), { ssr: false });
const CvDownload      = dynamic(() => import('@/components/about/CvDownload'), { ssr: false });

export default function AboutSection() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      id="about-section"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--void-black)',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '80px 5% 60px',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.6s var(--ease-void)',
      }}
    >
      <NoiseBg opacity={0.02} />

      {/* ── Section header ───────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '56px',
        }}
      >
        <div
          style={{
            width: '40px',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, var(--plasma-blue))',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.3em',
            color: 'var(--plasma-blue)',
            textTransform: 'uppercase',
          }}
        >
          ABOUT.exe
        </span>
        <div
          style={{
            flex: 1,
            height: '1px',
            background: 'linear-gradient(90deg, var(--plasma-blue-20), transparent)',
          }}
        />
      </div>

      {/* ── Main content grid ─────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: 'clamp(32px, 5%, 64px)',
          alignItems: 'flex-start',
          maxWidth: '1100px',
          margin: '0 auto',
        }}
      >
        {/* Left: ASCII Photo + name */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <AsciiPhoto width={300} height={360} />

          {/* Name + availability */}
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(22px, 3vw, 28px)',
                fontWeight: 800,
                color: 'var(--ghost-white)',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
              }}
            >
              {OWNER.fullName}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--plasma-blue)',
                letterSpacing: '0.15em',
                marginTop: '6px',
                textTransform: 'uppercase',
              }}
            >
              {OWNER.tagline}
            </div>
          </div>

          {/* Status chip */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              background: OWNER.available ? 'rgba(57,255,20,0.08)' : 'rgba(255,184,0,0.08)',
              border: `1px solid ${OWNER.available ? 'rgba(57,255,20,0.25)' : 'rgba(255,184,0,0.25)'}`,
              borderRadius: '20px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: OWNER.available ? 'var(--acid-green)' : 'var(--warning-amber)',
              letterSpacing: '0.1em',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: OWNER.available ? 'var(--acid-green)' : 'var(--warning-amber)',
                boxShadow: OWNER.available ? '0 0 6px rgba(57,255,20,0.7)' : '0 0 6px rgba(255,184,0,0.7)',
                animation: 'pulseRing 2s ease-out infinite',
              }}
            />
            {OWNER.available ? 'AVAILABLE FOR WORK' : 'BUSY — CHECK BACK'}
          </div>

          {/* CV Download */}
          <CvDownload />
        </div>

        {/* Right: Manifesto + stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingTop: '8px' }}>
          <KineticManifesto />

          {/* Stat chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {[
              { label: 'Years Building', value: '3+' },
              { label: 'Projects Shipped', value: '20+' },
              { label: 'Stack Layers', value: 'All of them' },
              { label: 'Lines of Code', value: '∞' },
            ].map(({ label, value }) => (
              <GlowCard
                key={label}
                glowColor="purple"
                intensity="low"
                tilt={false}
                style={{ padding: '16px 20px', textAlign: 'center' } as React.CSSProperties}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '22px',
                    fontWeight: 800,
                    color: 'var(--ghost-white)',
                    lineHeight: 1,
                  }}
                >
                  {value}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    color: 'var(--ghost-dim)',
                    marginTop: '6px',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                  }}
                >
                  {label}
                </div>
              </GlowCard>
            ))}
          </div>

          {/* Tech stack strip */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.2em',
                color: 'var(--ghost-dim)',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              // Core Arsenal
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['Next.js', 'TypeScript', 'Three.js', 'Node.js', 'Python', 'PostgreSQL', 'GLSL', 'Docker', 'Vercel'].map((tech) => (
                <span
                  key={tech}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    color: 'var(--plasma-blue)',
                    background: 'var(--plasma-blue-10)',
                    border: '1px solid var(--plasma-blue-20)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '4px 10px',
                    letterSpacing: '0.05em',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Globe ────────────────────────────────────── */}
      <div
        style={{
          marginTop: '64px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.25em',
            color: 'var(--ghost-dim)',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}
        >
          // GEOGRAPHIC FOOTPRINT
        </div>
        <div
          style={{
            width: '100%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, var(--plasma-blue-20), transparent)',
            marginBottom: '32px',
          }}
        />
        <LocationGlobe />
      </div>
    </section>
  );
}

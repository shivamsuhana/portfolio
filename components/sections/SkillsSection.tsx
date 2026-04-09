'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import NoiseBg from '@/components/ui/NoiseBg';
import { SKILLS } from '@/lib/portfolio-data';

const NeuralGraph       = dynamic(() => import('@/components/skills/NeuralGraph'), { ssr: false });
const LiquidMetalShader = dynamic(() => import('@/components/skills/LiquidMetalShader'), { ssr: false });

const CAT_COLORS: Record<string, string> = {
  frontend:  '#00D4FF',
  backend:   '#7B2FFF',
  language:  '#FFB800',
  database:  '#39FF14',
  devops:    '#FF6B35',
  ai:        '#FF3CAC',
  '3d':      '#00FFD1',
};

export default function SkillsSection() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Group skills by category for the sidebar list
  const categories = [...new Set(SKILLS.map((s) => s.category))];

  return (
    <section
      id="skills-section"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--void-black)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.6s var(--ease-void)',
      }}
    >
      {/* Liquid metal shader background */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.35, zIndex: 0 }}>
        <LiquidMetalShader />
      </div>

      {/* Noise grain on top of shader */}
      <NoiseBg opacity={0.03} />

      {/* Dark overlay to ensure readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(3,3,6,0.55) 0%, rgba(3,3,6,0.82) 70%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            padding: '24px 5% 0',
          }}
        >
          <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--acid-green))' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.3em', color: 'var(--acid-green)', textTransform: 'uppercase' }}>
            SKILLS.sys
          </span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(57,255,20,0.2), transparent)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)', letterSpacing: '0.1em' }}>
            CLICK A NODE · HOVER TO HIGHLIGHT CONNECTIONS
          </span>
        </div>

        {/* Main: graph + sidebar */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: '1fr 200px',
            gap: '0',
            overflow: 'hidden',
            padding: '0 0 0 0',
          }}
        >
          {/* Neural graph canvas area */}
          <div style={{ position: 'relative', overflow: 'hidden' }}>
            <NeuralGraph className="w-full h-full" />
          </div>

          {/* Sidebar: category legend + top skills */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0',
              padding: '20px 5% 20px 12px',
              borderLeft: '1px solid var(--glass-border)',
              background: 'rgba(3,3,6,0.6)',
              backdropFilter: 'blur(8px)',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.2em',
                color: 'var(--ghost-dim)',
                textTransform: 'uppercase',
                marginBottom: '16px',
              }}
            >
              // CATEGORIES
            </div>

            {categories.map((cat) => {
              const catSkills = SKILLS.filter((s) => s.category === cat)
                .sort((a, b) => b.proficiency - a.proficiency);
              const color = CAT_COLORS[cat];
              return (
                <div key={cat} style={{ marginBottom: '16px' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      letterSpacing: '0.15em',
                      color,
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: color,
                        boxShadow: `0 0 6px ${color}99`,
                        flexShrink: 0,
                      }}
                    />
                    {cat}
                  </div>
                  {catSkills.map((s) => (
                    <div key={s.id} style={{ marginBottom: '5px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '9px',
                          color: 'var(--ghost-dim)',
                          marginBottom: '3px',
                        }}
                      >
                        <span>{s.label}</span>
                        <span style={{ color }}>{s.proficiency}%</span>
                      </div>
                      <div style={{ height: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '1px', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${s.proficiency}%`,
                            height: '100%',
                            background: color,
                            borderRadius: '1px',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom stat strip */}
        <div
          style={{
            padding: '12px 5%',
            borderTop: '1px solid var(--glass-border)',
            background: 'rgba(3,3,6,0.7)',
            display: 'flex',
            gap: '32px',
            flexWrap: 'wrap',
          }}
        >
          {[
            { label: 'Total Skills', value: SKILLS.length },
            { label: 'Avg Proficiency', value: `${Math.round(SKILLS.reduce((a, s) => a + s.proficiency, 0) / SKILLS.length)}%` },
            { label: 'Connections', value: SKILLS.reduce((a, s) => a + s.connected.length, 0) },
            { label: 'Categories', value: categories.length },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: 'var(--ghost-white)' }}>
                {value}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--ghost-dim)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

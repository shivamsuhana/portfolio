'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useCallback } from 'react';
import { useBootStore, useNavStore } from '@/lib/store';
import type { SectionId } from '@/lib/design-tokens';

// Heavy 3D components loaded dynamically (no SSR)
const BiosScreen     = dynamic(() => import('@/components/boot/BiosScreen'), { ssr: false });
const GlitchTransition = dynamic(() => import('@/components/boot/GlitchTransition'), { ssr: false });
const ParticleMorph  = dynamic(() => import('@/components/boot/ParticleMorph'), { ssr: false });
const TaglineTyper   = dynamic(() => import('@/components/boot/TaglineTyper'), { ssr: false });
const VoidDesktop    = dynamic(() => import('@/components/desktop/VoidDesktop'), { ssr: false });

// Section pages — loaded on demand
const AboutSection   = dynamic(() => import('@/components/sections/AboutSection'), { ssr: false });
const WorkSection    = dynamic(() => import('@/components/sections/WorkSection'), { ssr: false });
const SkillsSection  = dynamic(() => import('@/components/sections/SkillsSection'), { ssr: false });
const TimelineSection = dynamic(() => import('@/components/sections/TimelineSection'), { ssr: false });
const ContactSection = dynamic(() => import('@/components/sections/ContactSection'), { ssr: false });
const LabSection     = dynamic(() => import('@/components/sections/LabSection'), { ssr: false });

type Phase = 'bios' | 'glitch' | 'particles' | 'tagline' | 'desktop' | 'section';

const SECTION_COMPONENTS: Record<SectionId, React.ComponentType> = {
  about:    AboutSection,
  work:     WorkSection,
  skills:   SkillsSection,
  timeline: TimelineSection,
  contact:  ContactSection,
  lab:      LabSection,
};

const DOCK_ITEMS: { id: SectionId; label: string; key: string; icon: string; color: string }[] = [
  { id: 'about',    label: 'ABOUT.exe',    key: '1', icon: '👤', color: 'var(--plasma-blue)'   },
  { id: 'work',     label: 'WORK.db',      key: '2', icon: '💼', color: 'var(--void-purple)'   },
  { id: 'skills',   label: 'SKILLS.sys',   key: '3', icon: '🧠', color: 'var(--acid-green)'    },
  { id: 'timeline', label: 'TIMELINE.log', key: '4', icon: '📋', color: 'var(--warning-amber)' },
  { id: 'contact',  label: 'CONTACT.net',  key: '5', icon: '📡', color: 'var(--plasma-blue)'   },
  { id: 'lab',      label: 'LAB.beta',     key: '6', icon: '⚗️', color: 'var(--void-purple)'   },
];

export default function Home() {
  const [phase, setPhase] = useState<Phase>('bios');
  const { bootComplete }  = useBootStore();
  const { activeSection, navigateTo } = useNavStore();

  // Section navigation helper
  const openSection = useCallback((id: SectionId) => {
    navigateTo(id);
    setPhase('section');
  }, [navigateTo]);

  // Keyboard shortcuts 1–6 on desktop
  useEffect(() => {
    if (phase !== 'desktop') return;
    const handler = (e: KeyboardEvent) => {
      const item = DOCK_ITEMS.find(d => d.key === e.key);
      if (item) openSection(item.id);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, openSection]);

  // When a section is activated from the desktop icons, transition to it
  useEffect(() => {
    if (bootComplete && activeSection) {
      setPhase('section');
    } else if (bootComplete && !activeSection) {
      setPhase('desktop');
    }
  }, [activeSection, bootComplete]);

  const ActiveSection = activeSection ? SECTION_COMPONENTS[activeSection] : null;

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* ── Phase: BIOS ─────────────────────────────────── */}
      {phase === 'bios' && (
        <BiosScreen onComplete={() => setPhase('glitch')} />
      )}

      {/* ── Phase: GLITCH TRANSITION ────────────────────── */}
      {phase === 'glitch' && (
        <GlitchTransition onComplete={() => setPhase('particles')} />
      )}

      {/* ── Phase: PARTICLE MORPH ───────────────────────── */}
      {phase === 'particles' && (
        <ParticleMorph onComplete={() => setPhase('tagline')} />
      )}

      {/* ── Phase: TAGLINE TYPER ────────────────────────── */}
      {phase === 'tagline' && (
        <TaglineTyper onComplete={() => setPhase('desktop')} />
      )}

      {/* ── Phase: VOID DESKTOP ─────────────────────────── */}
      {(phase === 'desktop' || phase === 'section') && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: phase === 'desktop' ? 1 : 0,
            pointerEvents: phase === 'desktop' ? 'auto' : 'none',
            transition: 'opacity 0.5s ease',
          }}
        >
          <VoidDesktop />

          {/* ── Bottom Dock ── always-visible fallback nav */}
          <nav
            aria-label="Section navigation dock"
            style={{
              position: 'absolute',
              bottom: '28px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '8px',
              background: 'rgba(3,3,6,0.7)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(0,212,255,0.12)',
              borderRadius: '999px',
              padding: '8px 12px',
              zIndex: 50,
            }}
          >
            {DOCK_ITEMS.map(item => (
              <button
                key={item.id}
                id={`dock-${item.id}`}
                onClick={() => openSection(item.id)}
                title={`${item.label} [${item.key}]`}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '3px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'none',
                  padding: '6px 10px',
                  borderRadius: '12px',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>{item.icon}</span>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '8px',
                  letterSpacing: '0.12em',
                  color: item.color,
                  opacity: 0.85,
                }}>{item.label}</span>
                {/* key badge */}
                <span style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '7px',
                  color: 'rgba(255,255,255,0.35)',
                  lineHeight: 1,
                }}>{item.key}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── Phase: ACTIVE SECTION ───────────────────────── */}
      {phase === 'section' && ActiveSection && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 'var(--z-content)',
            animation: 'particleAppear 0.5s var(--ease-void) forwards',
          }}
        >
          {/* Back button */}
          <button
            id="back-to-desktop"
            onClick={() => {
              navigateTo(null);
              setPhase('desktop');
            }}
            style={{
              position: 'fixed',
              top: '20px',
              left: '24px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--plasma-blue)',
              background: 'var(--glass)',
              border: '1px solid var(--plasma-blue-20)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 14px',
              cursor: 'none',
              zIndex: 'var(--z-nav)',
              letterSpacing: '0.1em',
              backdropFilter: 'blur(8px)',
              transition: 'background 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--plasma-blue-10)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--glass)')}
          >
            ← VOID DESKTOP
          </button>

          <ActiveSection />
        </div>
      )}
    </main>
  );
}

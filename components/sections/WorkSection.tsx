'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { PROJECTS, type Project } from '@/lib/portfolio-data';
import GlowCard from '@/components/ui/GlowCard';
import { useCursorStore } from '@/lib/store';

// ─── Category tags ────────────────────────────
const ALL_TAGS = ['All', ...Array.from(new Set(PROJECTS.flatMap((p) => p.tags)))];

// ─── Case Study Modal ─────────────────────────
function CaseStudyModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const setVariant = useCursorStore((s) => s.setVariant);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-modal)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        background: 'rgba(3,3,6,0.92)',
        backdropFilter: 'blur(16px)',
        animation: 'particleAppear 0.3s var(--ease-void)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '820px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'rgba(8,8,20,0.98)',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 0 60px rgba(0,212,255,0.12), 0 0 120px rgba(0,212,255,0.06)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '28px 32px 20px',
            borderBottom: '1px solid var(--glass-border)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--plasma-blue)', letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '8px' }}>
              {project.year} — CASE STUDY
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px,3vw,36px)', fontWeight: 800, color: 'var(--ghost-white)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {project.title}
            </h2>
          </div>
          <button
            id="close-case-study"
            onMouseEnter={() => setVariant('button')}
            onMouseLeave={() => setVariant('default')}
            onClick={onClose}
            style={{
              flexShrink: 0,
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: '1px solid var(--glass-border)',
              background: 'var(--glass)',
              color: 'var(--ghost-dim)',
              cursor: 'none',
              fontSize: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              transition: 'border 0.2s, color 0.2s',
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '32px' }}>
          {/* Description */}
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '17px', color: 'var(--ghost-white)', lineHeight: 1.75, marginBottom: '28px' }}>
            {project.description}
          </p>

          {/* Tags */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px' }}>
            {project.tags.map((t) => (
              <span key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--plasma-blue)', background: 'var(--plasma-blue-10)', border: '1px solid var(--plasma-blue-20)', borderRadius: 'var(--radius-sm)', padding: '4px 12px' }}>
                {t}
              </span>
            ))}
          </div>

          {/* Fake "case study" sections */}
          {[
            { label: '// PROBLEM', text: 'What challenge does this project solve? What was missing in the ecosystem?' },
            { label: '// SOLUTION', text: 'The technical architecture, design decisions, and engineering approach taken.' },
            { label: '// OUTCOME', text: 'Impact, metrics, lessons learned, and what I would do differently.' },
          ].map(({ label, text }) => (
            <div key={label} style={{ marginBottom: '24px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--plasma-blue)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '8px' }}>
                {label}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '14px', color: 'var(--ghost-dim)', lineHeight: 1.7, padding: '14px 16px', background: 'var(--glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)', fontStyle: 'italic' }}>
                {text} <span style={{ color: 'var(--ghost-dim)', opacity: 0.4 }}>[Replace with real content in lib/portfolio-data.ts]</span>
              </div>
            </div>
          ))}

          {/* Links */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setVariant('link')}
                onMouseLeave={() => setVariant('default')}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--acid-green)',
                  border: '1px solid rgba(57,255,20,0.3)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 16px',
                  textDecoration: 'none',
                  background: 'rgba(57,255,20,0.06)',
                  cursor: 'none',
                  letterSpacing: '0.1em',
                }}
              >
                ↗ LIVE DEMO
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setVariant('link')}
                onMouseLeave={() => setVariant('default')}
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--ghost-dim)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', padding: '8px 16px', textDecoration: 'none', background: 'var(--glass)', cursor: 'none', letterSpacing: '0.1em' }}
              >
                ⌥ GITHUB
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Project Card ────────────────────────────
function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, gx: 50, gy: 50 });
  const setVariant = useCursorStore((s) => s.setVariant);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (y - 0.5) * -14, y: (x - 0.5) * 14, gx: x * 100, gy: y * 100 });
  };

  return (
    <div
      ref={cardRef}
      id={`project-card-${project.id}`}
      onMouseEnter={() => { setHovered(true); setVariant('button'); }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0, gx: 50, gy: 50 }); setVariant('default'); }}
      onMouseMove={handleMove}
      onClick={onOpen}
      style={{
        position: 'relative',
        background: 'rgba(8,8,20,0.85)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${hovered ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '28px',
        cursor: 'none',
        overflow: 'hidden',
        transform: hovered
          ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.03) translateY(-4px)`
          : 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)',
        boxShadow: hovered
          ? '0 0 24px rgba(0,212,255,0.25), 0 0 60px rgba(0,212,255,0.08), 0 24px 48px rgba(0,0,0,0.5)'
          : '0 4px 24px rgba(0,0,0,0.4)',
        transition: 'transform 0.12s ease, box-shadow 0.3s ease, border 0.3s ease',
        willChange: 'transform',
        animationName: 'particleAppear',
        animationDuration: '0.5s',
        animationTimingFunction: 'var(--ease-void)',
        animationFillMode: 'both',
        animationDelay: `${index * 0.08}s`,
      }}
    >
      {/* Mouse-follow radial glow */}
      <div aria-hidden style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0,212,255,0.08) 0%, transparent 65%)`, pointerEvents: 'none', opacity: hovered ? 1 : 0, transition: 'opacity 0.3s', borderRadius: 'inherit' }} />

      {/* Featured badge */}
      {project.featured && (
        <span style={{ position: 'absolute', top: '16px', right: '16px', fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.15em', color: 'var(--warning-amber)', border: '1px solid rgba(255,184,0,0.3)', borderRadius: '4px', padding: '3px 8px', background: 'rgba(255,184,0,0.06)' }}>
          FEATURED
        </span>
      )}

      {/* Year + index */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)', letterSpacing: '0.1em' }}>
          {String(index + 1).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
        </span>
        <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--plasma-blue)' }}>{project.year}</span>
      </div>

      {/* Title */}
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 2vw, 22px)', fontWeight: 800, color: 'var(--ghost-white)', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: '12px' }}>
        {project.title}
      </h3>

      {/* Description */}
      <p style={{ fontFamily: 'var(--font-display)', fontSize: '13px', color: 'var(--ghost-dim)', lineHeight: 1.65, marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {project.description}
      </p>

      {/* Tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
        {project.tags.slice(0, 4).map((t) => (
          <span key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--plasma-blue)', background: 'var(--plasma-blue-10)', border: '1px solid var(--plasma-blue-20)', borderRadius: '4px', padding: '3px 8px' }}>
            {t}
          </span>
        ))}
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: hovered ? 'var(--plasma-blue)' : 'var(--ghost-dim)', transition: 'color 0.2s', letterSpacing: '0.1em' }}>
        <span>VIEW CASE STUDY</span>
        <span style={{ transform: hovered ? 'translateX(4px)' : 'none', transition: 'transform 0.2s' }}>→</span>
      </div>
    </div>
  );
}

// ─── Main Section ─────────────────────────────
export default function WorkSection() {
  const [activeTag, setActiveTag] = useState('All');
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [visible, setVisible] = useState(false);
  const setVariant = useCursorStore((s) => s.setVariant);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  const filtered = activeTag === 'All'
    ? PROJECTS
    : PROJECTS.filter((p) => p.tags.includes(activeTag));

  return (
    <section
      id="work-section"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--void-black)',
        overflowY: 'auto',
        padding: '80px 5% 80px',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s var(--ease-void)',
      }}
    >
      {/* Tunnel pipe lines background */}
      <div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden', opacity: 0.04 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: `${(i / 7) * 100}%`, top: 0, bottom: 0, width: '1px', background: 'linear-gradient(0deg, transparent, var(--plasma-blue), transparent)', transform: `perspective(600px) rotateY(${(i - 3.5) * 8}deg)` }} />
        ))}
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--void-purple))' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.3em', color: 'var(--void-purple)', textTransform: 'uppercase' }}>WORK.db</span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(123,47,255,0.3), transparent)' }} />
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(30px,4vw,48px)', fontWeight: 800, color: 'transparent', background: 'linear-gradient(135deg, var(--ghost-white) 0%, var(--plasma-blue) 100%)', backgroundClip: 'text', WebkitBackgroundClip: 'text', letterSpacing: '-0.03em', lineHeight: 1 }}>
            {PROJECTS.length} Projects
          </span>
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '40px' }}>
          {ALL_TAGS.map((tag) => {
            const active = tag === activeTag;
            return (
              <button
                key={tag}
                id={`filter-${tag.replace(/\s/g, '-')}`}
                onMouseEnter={() => setVariant('button')}
                onMouseLeave={() => setVariant('default')}
                onClick={() => setActiveTag(tag)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                  color: active ? 'var(--void-black)' : 'var(--ghost-dim)',
                  background: active ? 'var(--plasma-blue)' : 'var(--glass)',
                  border: `1px solid ${active ? 'var(--plasma-blue)' : 'var(--glass-border)'}`,
                  borderRadius: '20px',
                  padding: '6px 14px',
                  cursor: 'none',
                  transition: 'all 0.2s var(--ease-void)',
                  boxShadow: active ? '0 0 12px rgba(0,212,255,0.4)' : 'none',
                }}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Project grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {filtered.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              onOpen={() => setOpenProject(project)}
            />
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 0', fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--ghost-dim)' }}>
            No projects match <span style={{ color: 'var(--plasma-blue)' }}>{activeTag}</span>
          </div>
        )}

        {/* Bottom stats */}
        <div style={{ display: 'flex', gap: '32px', marginTop: '60px', paddingTop: '24px', borderTop: '1px solid var(--glass-border)', flexWrap: 'wrap' }}>
          {[
            { label: 'Total Projects', value: PROJECTS.length },
            { label: 'Featured', value: PROJECTS.filter(p => p.featured).length },
            { label: 'Technologies', value: new Set(PROJECTS.flatMap(p => p.tags)).size },
            { label: 'Years Active', value: `${Math.min(...PROJECTS.map(p=>p.year))}–${Math.max(...PROJECTS.map(p=>p.year))}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--ghost-white)' }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Case study modal */}
      {openProject && <CaseStudyModal project={openProject} onClose={() => setOpenProject(null)} />}
    </section>
  );
}

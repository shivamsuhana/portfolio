'use client';

import { useEffect, useRef, useState } from 'react';
import { useCursorStore } from '@/lib/store';
import { OWNER } from '@/lib/portfolio-data';

// Split text on word boundaries, preserve newlines
function splitWords(text: string) {
  return text.split(' ').map((word, i) => ({ word, id: i }));
}

interface KineticManifestoProps {
  className?: string;
  onReady?: () => void;
}

export default function KineticManifesto({ className = '', onReady }: KineticManifestoProps) {
  const [visibleParagraphs, setVisibleParagraphs] = useState(0);
  const [wordStates, setWordStates] = useState<boolean[][]>([]);
  const [hoveredWord, setHoveredWord] = useState<{ p: number; w: number } | null>(null);
  const setVariant = useCursorStore((s) => s.setVariant);
  const rafRef = useRef<number>(0);

  // Stagger reveal paragraph by paragraph, word by word
  useEffect(() => {
    const allParagraphs = OWNER.bio;

    // Initialize all words as hidden
    const initial = allParagraphs.map((p) => splitWords(p).map(() => false));
    setWordStates(initial);

    let cancelled = false;
    let pIdx = 0;
    let wIdx = 0;

    const next = () => {
      if (cancelled) return;
      if (pIdx >= allParagraphs.length) {
        onReady?.();
        return;
      }
      const words = splitWords(allParagraphs[pIdx]);
      setWordStates((prev) => {
        const next = prev.map((row) => [...row]);
        if (next[pIdx] && next[pIdx][wIdx] !== undefined) {
          next[pIdx][wIdx] = true;
        }
        return next;
      });
      wIdx++;
      if (wIdx >= words.length) {
        pIdx++;
        wIdx = 0;
        setTimeout(next, 200); // pause between paragraphs
      } else {
        setTimeout(next, 30); // 30ms per word
      }
    };

    // Slight initial delay
    const t = setTimeout(() => {
      setVisibleParagraphs(allParagraphs.length);
      next();
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wordColor = (p: number, w: number) => {
    if (hoveredWord?.p === p && hoveredWord?.w === w) return 'var(--plasma-blue)';
    // Accent some words
    const text = splitWords(OWNER.bio[p])[w]?.word ?? '';
    if (/TypeScript|React|Three\.js|WebGL|GPU|AI|Next\.js|Node\.js/i.test(text))
      return 'var(--plasma-blue)';
    if (/obsession|craft|future|alive|curiosity|awe/i.test(text))
      return 'var(--warning-amber)';
    return 'var(--ghost-white)';
  };

  return (
    <div className={className} style={{ position: 'relative' }}>
      {/* Section label */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.25em',
          color: 'var(--plasma-blue)',
          textTransform: 'uppercase',
          marginBottom: '20px',
          opacity: 0.8,
        }}
      >
        // MANIFESTO
      </div>

      {/* Bio paragraphs — kinetic words */}
      {OWNER.bio.slice(0, visibleParagraphs).map((para, pi) => {
        const words = splitWords(para);
        return (
          <p
            key={pi}
            style={{
              marginBottom: '20px',
              lineHeight: 1.75,
              fontSize: 'clamp(14px, 1.5vw, 16px)',
            }}
          >
            {words.map(({ word, id }) => {
              const visible = wordStates[pi]?.[id] ?? false;
              const isHovered = hoveredWord?.p === pi && hoveredWord?.w === id;
              return (
                <span
                  key={id}
                  onMouseEnter={() => { setHoveredWord({ p: pi, w: id }); setVariant('text'); }}
                  onMouseLeave={() => { setHoveredWord(null); setVariant('default'); }}
                  style={{
                    display: 'inline-block',
                    marginRight: '0.3em',
                    color: wordColor(pi, id),
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    opacity: visible ? 1 : 0,
                    transform: visible
                      ? 'translateY(0) scale(1)'
                      : `translateY(${Math.random() > 0.5 ? '-' : ''}${Math.floor(Math.random() * 20 + 10)}px) scale(0.8)`,
                    transition: visible
                      ? 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.34,1.56,0.64,1), color 0.2s ease, text-shadow 0.2s ease'
                      : 'none',
                    textShadow: isHovered ? '0 0 12px rgba(0,212,255,0.7)' : 'none',
                    cursor: 'none',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}

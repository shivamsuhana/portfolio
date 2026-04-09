'use client';

import { useEffect, useRef, useState } from 'react';
import { useBootStore } from '@/lib/store';

const TAGLINE = 'Full Stack Developer & Creative Engineer';
const SUB     = 'Building things that feel alive.';

interface TaglineTyperProps {
  onComplete: () => void;
}

export default function TaglineTyper({ onComplete }: TaglineTyperProps) {
  const [name, setName]       = useState('');
  const [tagline, setTagline] = useState('');
  const [sub, setSub]         = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [phase, setPhase]     = useState<'name' | 'tagline' | 'sub' | 'done'>('name');
  const completeBoot = useBootStore((s) => s.completeBoot);

  const NAME_TEXT = 'KRISHNA'; // will be replaced with real name

  useEffect(() => {
    let cancelled = false;

    const typeString = async (
      text: string,
      setter: (v: string) => void,
      speedMs = 40,
    ) => {
      for (let i = 0; i <= text.length; i++) {
        if (cancelled) return;
        setter(text.slice(0, i));
        await new Promise<void>((r) => setTimeout(r, speedMs + Math.random() * 20));
      }
    };

    const run = async () => {
      await new Promise<void>((r) => setTimeout(r, 300));
      setPhase('name');
      await typeString(NAME_TEXT, setName, 70);

      await new Promise<void>((r) => setTimeout(r, 400));
      setPhase('tagline');
      await typeString(TAGLINE, setTagline, 30);

      await new Promise<void>((r) => setTimeout(r, 300));
      setPhase('sub');
      await typeString(SUB, setSub, 35);

      await new Promise<void>((r) => setTimeout(r, 600));
      if (!cancelled) {
        setShowPrompt(true);
        setPhase('done');
      }
      await new Promise<void>((r) => setTimeout(r, 1200));
      if (!cancelled) {
        completeBoot();
        onComplete();
      }
    };

    run();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--void-black)',
        zIndex: 'var(--z-modal)',
        gap: '16px',
        padding: '20px',
      }}
    >
      {/* Name */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 'clamp(40px, 8vw, 96px)',
          color: 'var(--ghost-white)',
          letterSpacing: '-0.03em',
          lineHeight: 1,
          minHeight: '1.1em',
          textShadow: `0 0 40px rgba(0,212,255,0.3), 0 0 80px rgba(0,212,255,0.1)`,
        }}
      >
        {name}
        {phase === 'name' && (
          <span
            style={{
              display: 'inline-block',
              width: '0.06em',
              height: '0.9em',
              background: 'var(--plasma-blue)',
              verticalAlign: 'middle',
              marginLeft: '4px',
              animation: 'blink 0.7s step-end infinite',
            }}
          />
        )}
      </div>

      {/* Tagline */}
      {tagline && (
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(13px, 2vw, 18px)',
            color: 'var(--plasma-blue)',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            minHeight: '1.6em',
          }}
        >
          {tagline}
          {phase === 'tagline' && (
            <span
              style={{
                display: 'inline-block',
                width: '8px',
                height: '14px',
                background: 'var(--plasma-blue)',
                verticalAlign: 'middle',
                marginLeft: '2px',
                animation: 'blink 0.7s step-end infinite',
              }}
            />
          )}
        </div>
      )}

      {/* Sub tagline */}
      {sub && (
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(12px, 1.5vw, 16px)',
            color: 'var(--ghost-dim)',
            letterSpacing: '0.05em',
            minHeight: '1.6em',
          }}
        >
          {sub}
          {phase === 'sub' && (
            <span
              style={{
                display: 'inline-block',
                width: '6px',
                height: '12px',
                background: 'var(--ghost-dim)',
                verticalAlign: 'middle',
                marginLeft: '2px',
                animation: 'blink 0.7s step-end infinite',
              }}
            />
          )}
        </div>
      )}

      {/* PRESS ANY KEY prompt */}
      {showPrompt && (
        <div
          style={{
            marginTop: '48px',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--ghost-dim)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            animation: 'blink 1.5s ease-in-out infinite',
          }}
        >
          [ PRESS ANY KEY TO CONTINUE ]
        </div>
      )}

      {/* Bottom left: system info */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          color: 'rgba(232,232,240,0.2)',
          lineHeight: 1.8,
        }}
      >
        <div>VOID OS v2045.1</div>
        <div>BUILD: {new Date().toISOString().slice(0, 10).replace(/-/g, '.')}</div>
      </div>
    </div>
  );
}

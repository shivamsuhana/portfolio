'use client';

import { useEffect, useRef, useState } from 'react';
import { useBootStore } from '@/lib/store';

const BIOS_HEADER = `
██╗   ██╗ ██████╗ ██╗██████╗      ██████╗ ███████╗
██║   ██║██╔═══██╗██║██╔══██╗    ██╔═══██╗██╔════╝
██║   ██║██║   ██║██║██║  ██║    ██║   ██║███████╗
╚██╗ ██╔╝██║   ██║██║██║  ██║    ██║   ██║╚════██║
 ╚████╔╝ ╚██████╔╝██║██████╔╝    ╚██████╔╝███████║
  ╚═══╝   ╚═════╝ ╚═╝╚═════╝      ╚═════╝ ╚══════╝
`.trim();

interface BiosLine { text: string; delay: number; color?: string; bold?: boolean; progress?: number; }

const BIOS_LINES: BiosLine[] = [
  { text: 'VOID OS BIOS v2045.1  //  Kernel 9.7.3-void-amd64', delay: 0 },
  { text: 'Copyright (C) 2045 VOID Systems. All rights reserved.', delay: 150 },
  { text: '', delay: 250 },
  { text: 'CPU: VOID-X9 Neural Processor @ 9.7 THz', delay: 300 },
  { text: 'Memory Test: 1024 PB OK', delay: 500 },
  { text: 'Initializing quantum memory controller... ▮▮▮▮▮▮▮▮ [OK]', delay: 700 },
  { text: '', delay: 800 },
  { text: '-- Detecting Neural Interfaces --', delay: 900 },
  { text: 'Consciousness Engine.................. [FOUND]', delay: 1100 },
  { text: 'Creativity Module v4.2............... [LOADED]', delay: 1250 },
  { text: 'Empathy Processor.................... [ACTIVE]', delay: 1400 },
  { text: 'Problem Solving Unit................. [ONLINE]', delay: 1550 },
  { text: '', delay: 1650 },
  { text: '-- Scanning Skill Matrix --', delay: 1700 },
];

const SKILL_LINES = [
  { label: 'React / Next.js', pct: 95, delay: 1900 },
  { label: 'TypeScript', pct: 92, delay: 2050 },
  { label: 'Node.js', pct: 88, delay: 2200 },
  { label: 'Three.js / WebGL', pct: 85, delay: 2350 },
  { label: 'Python / AI/ML', pct: 80, delay: 2500 },
];

const BOOT_LINES: BiosLine[] = [
  { text: '', delay: 2700 },
  { text: 'Loading consciousness... ', delay: 2750, progress: 97, color: 'var(--plasma-blue)' },
  { text: 'Calibrating aesthetic sensors...', delay: 3000 },
  { text: 'Syncing with the void...', delay: 3150 },
  { text: '', delay: 3250 },
  { text: '▶  VOID OS READY. INITIATING NEURAL HANDSHAKE...', delay: 3350, color: 'var(--acid-green)', bold: true },
];

interface BiosScreenProps {
  onComplete: () => void;
}

export default function BiosScreen({ onComplete }: BiosScreenProps) {
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [skillProgress, setSkillProgress] = useState<number[]>([0, 0, 0, 0, 0]);
  const [bootLines, setBootLines] = useState<number>(0);
  const [done, setDone] = useState(false);
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);
  const setBootPhase = useBootStore((s) => s.setBootPhase);

  useEffect(() => {
    // Show main BIOS lines
    BIOS_LINES.forEach((_, i) => {
      const t = setTimeout(() => setVisibleLines(i + 1), BIOS_LINES[i].delay);
      timerRefs.current.push(t);
    });

    // Animate skill progress bars
    SKILL_LINES.forEach((skill, i) => {
      const t = setTimeout(() => {
        let current = 0;
        const interval = setInterval(() => {
          current += 3;
          if (current >= skill.pct) {
            current = skill.pct;
            clearInterval(interval);
          }
          setSkillProgress((prev) => {
            const next = [...prev];
            next[i] = current;
            return next;
          });
        }, 12);
      }, skill.delay);
      timerRefs.current.push(t);
    });

    // Show boot closing lines
    BOOT_LINES.forEach((_, i) => {
      const t = setTimeout(() => setBootLines(i + 1), BOOT_LINES[i].delay);
      timerRefs.current.push(t);
    });

    // Fire completion
    const completionTimer = setTimeout(() => {
      setDone(true);
      setBootPhase('glitch');
      onComplete();
    }, 3900);
    timerRefs.current.push(completionTimer);

    return () => {
      timerRefs.current.forEach(clearTimeout);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--void-black)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        zIndex: 'var(--z-modal)',
        overflowY: 'auto',
        padding: '40px 20px',
        opacity: done ? 0 : 1,
        transition: 'opacity 0.4s ease',
      }}
      aria-label="System boot sequence"
      role="status"
    >
      {/* CRT scanline overlay */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0,0,0,0.12) 2px,
            rgba(0,0,0,0.12) 4px
          )`,
          pointerEvents: 'none',
          zIndex: 1,
          animation: 'flicker 8s ease-in-out infinite',
        }}
      />

      <div
        style={{
          maxWidth: '800px',
          width: '100%',
          fontFamily: 'var(--font-mono)',
          fontSize: 'clamp(10px, 1.5vw, 13px)',
          lineHeight: 1.7,
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* ASCII Header */}
        <pre
          style={{
            color: 'var(--plasma-blue)',
            fontSize: 'clamp(5px, 1vw, 9px)',
            lineHeight: 1.2,
            marginBottom: '24px',
            textShadow: '0 0 10px rgba(0,212,255,0.5)',
            overflowX: 'auto',
          }}
        >
          {BIOS_HEADER}
        </pre>

        {/* BIOS lines */}
        {BIOS_LINES.slice(0, visibleLines).map((line, i) => (
          <div
            key={i}
            style={{
              color: line.color ?? 'var(--ghost-dim)',
              fontWeight: line.bold ? 700 : 400,
              minHeight: '1.7em',
            }}
          >
            {line.text}
          </div>
        ))}

        {/* Skill bars */}
        {visibleLines >= BIOS_LINES.length && SKILL_LINES.map((skill, i) => (
          <div key={`skill-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
            <span style={{ color: 'var(--ghost-dim)', minWidth: '200px' }}>
              {skill.label}
            </span>
            <span style={{ color: 'var(--ghost-dim)' }}>[</span>
            <div
              style={{
                width: '120px',
                height: '8px',
                background: 'rgba(255,255,255,0.06)',
                borderRadius: '2px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${skillProgress[i]}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--plasma-blue), var(--void-purple))',
                  boxShadow: '0 0 8px rgba(0,212,255,0.6)',
                  transition: 'width 0.05s linear',
                  borderRadius: '2px',
                }}
              />
            </div>
            <span style={{ color: 'var(--ghost-dim)' }}>]</span>
            <span style={{ color: skillProgress[i] === skill.pct ? 'var(--acid-green)' : 'var(--warning-amber)' }}>
              {skillProgress[i] === skill.pct ? `${skill.pct}%` : `${skillProgress[i]}%`}
            </span>
          </div>
        ))}

        {/* Boot closing lines */}
        {BOOT_LINES.slice(0, bootLines).map((line, i) => (
          <div
            key={`boot-${i}`}
            style={{
              color: line.color ?? 'var(--ghost-dim)',
              fontWeight: line.bold ? 700 : 400,
              minHeight: '1.7em',
              marginTop: i === 0 ? '16px' : 0,
              textShadow: line.bold ? '0 0 12px rgba(57,255,20,0.5)' : 'none',
            }}
          >
            {line.progress ? (
              <span>
                {line.text}
                <span
                  style={{
                    display: 'inline-block',
                    width: '80px',
                    height: '6px',
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    verticalAlign: 'middle',
                    marginRight: '8px',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      width: `${line.progress}%`,
                      height: '100%',
                      background: 'var(--plasma-blue)',
                      boxShadow: '0 0 8px rgba(0,212,255,0.7)',
                      animation: 'progressFill 0.8s var(--ease-void) forwards',
                    }}
                  />
                </span>
                <span style={{ color: 'var(--acid-green)' }}>{line.progress}%</span>
              </span>
            ) : (
              line.text
            )}
          </div>
        ))}

        {/* Blinking cursor at the end */}
        {bootLines >= BOOT_LINES.length && (
          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--plasma-blue)' }}>root@void:~$</span>
            <span
              style={{
                display: 'inline-block',
                width: '8px',
                height: '16px',
                background: 'var(--plasma-blue)',
                animation: 'blink 1s step-end infinite',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

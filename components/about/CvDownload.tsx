'use client';

import { useState, useRef } from 'react';
import HoloButton from '@/components/ui/HoloButton';
import { OWNER } from '@/lib/portfolio-data';

type Phase = 'idle' | 'compressing' | 'encrypting' | 'transmitting' | 'done';

const STEPS: { phase: Phase; label: string; duration: number; pct: number }[] = [
  { phase: 'compressing',  label: 'Compressing neural pathways...', duration: 700,  pct: 35 },
  { phase: 'encrypting',   label: 'Encrypting experience data...',  duration: 600,  pct: 68 },
  { phase: 'transmitting', label: 'Establishing quantum link...',   duration: 800,  pct: 94 },
  { phase: 'done',         label: 'TRANSMISSION COMPLETE ✓',        duration: 500,  pct: 100 },
];

export default function CvDownload({ className = '' }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const handleDownload = () => {
    if (phase !== 'idle') return;

    let delay = 0;
    STEPS.forEach((step, i) => {
      const t1 = setTimeout(() => {
        setPhase(step.phase);
        setLabel(step.label);
        // Animate progress to target
        const startPct = i === 0 ? 0 : STEPS[i - 1].pct;
        const endPct   = step.pct;
        const steps    = 30;
        const ms       = step.duration / steps;
        for (let j = 0; j <= steps; j++) {
          setTimeout(() => {
            setProgress(Math.round(startPct + ((endPct - startPct) * j) / steps));
          }, j * ms);
        }
      }, delay);
      timerRef.current.push(t1);
      delay += step.duration;
    });

    // Actually trigger download after animation
    const t2 = setTimeout(() => {
      const link = document.createElement('a');
      link.href = OWNER.cvUrl;
      link.download = 'Krishna_CV.pdf';
      link.click();

      // Reset after 2s
      setTimeout(() => {
        setPhase('idle');
        setProgress(0);
        setLabel('');
      }, 2000);
    }, delay);
    timerRef.current.push(t2);
  };

  const isRunning = phase !== 'idle' && phase !== 'done';

  return (
    <div className={className} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '320px' }}>
      <HoloButton
        id="cv-download-btn"
        onClick={handleDownload}
        variant="primary"
        size="md"
        disabled={isRunning}
        icon={
          <span style={{ fontSize: '14px' }}>
            {phase === 'done' ? '✓' : '↓'}
          </span>
        }
      >
        {phase === 'idle' ? 'DOWNLOAD CV' : phase === 'done' ? 'DOWNLOADED' : 'TRANSMITTING...'}
      </HoloButton>

      {/* Progress display */}
      {phase !== 'idle' && (
        <div
          style={{
            background: 'var(--glass)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
          }}
        >
          <div style={{ color: 'var(--ghost-dim)', marginBottom: '8px', letterSpacing: '0.05em' }}>
            {label}
          </div>

          {/* Progress bar */}
          <div
            style={{
              width: '100%',
              height: '4px',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '6px',
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: progress === 100
                  ? 'var(--acid-green)'
                  : 'linear-gradient(90deg, var(--plasma-blue), var(--void-purple))',
                boxShadow: `0 0 8px ${progress === 100 ? 'rgba(57,255,20,0.6)' : 'rgba(0,212,255,0.6)'}`,
                borderRadius: '2px',
                transition: 'width 0.08s linear, background 0.4s ease',
              }}
            />
          </div>

          <div
            style={{
              color: progress === 100 ? 'var(--acid-green)' : 'var(--plasma-blue)',
              textAlign: 'right',
              transition: 'color 0.4s',
            }}
          >
            {progress}%
          </div>
        </div>
      )}
    </div>
  );
}

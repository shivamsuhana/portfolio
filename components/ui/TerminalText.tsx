'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

interface TerminalTextProps {
  /** Lines to type out in sequence */
  lines: string[];
  /** Delay before starting (ms) */
  startDelay?: number;
  /** Speed: chars per second */
  speed?: number;
  /** Show blinking cursor at end */
  cursor?: boolean;
  /** Color variant */
  color?: 'green' | 'blue' | 'amber' | 'white' | 'dim';
  /** Called when all lines finish typing */
  onComplete?: () => void;
  className?: string;
  /** Prefix for each line (e.g. '> ') */
  prefix?: string;
  /**  If true each line starts on its own element (block) */
  multiLine?: boolean;
}

const colorMap = {
  green: 'var(--acid-green)',
  blue:  'var(--plasma-blue)',
  amber: 'var(--warning-amber)',
  white: 'var(--ghost-white)',
  dim:   'var(--ghost-dim)',
};

export default function TerminalText({
  lines,
  startDelay = 0,
  speed = 40,
  cursor = true,
  color = 'green',
  onComplete,
  className = '',
  prefix = '',
  multiLine = true,
}: TerminalTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayLines, setDisplayLines] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const msPerChar = 1000 / speed;

    const typeLines = async () => {
      await new Promise<void>((r) => setTimeout(r, startDelay));
      if (cancelled) return;

      const result: string[] = [];
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        result.push('');
        const fullLine = prefix + line;

        for (let ci = 0; ci < fullLine.length; ci++) {
          if (cancelled) return;
          result[li] = fullLine.slice(0, ci + 1);
          setDisplayLines([...result]);
          await new Promise<void>((r) => setTimeout(r, msPerChar));
        }

        // Tiny pause between lines
        await new Promise<void>((r) => setTimeout(r, 150));
      }

      if (!cancelled) {
        setDone(true);
        onComplete?.();
      }
    };

    typeLines();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        fontFamily: 'var(--font-mono)',
        color: colorMap[color],
        fontSize: 'inherit',
        lineHeight: '1.6',
        whiteSpace: multiLine ? 'normal' : 'nowrap',
        overflow: 'hidden',
      }}
    >
      {displayLines.map((line, i) => (
        <div
          key={i}
          style={{
            display: multiLine ? 'block' : 'inline',
          }}
        >
          {line}
          {/* Show cursor only on the last line while typing, or at end */}
          {i === displayLines.length - 1 && cursor && (
            <span
              style={{
                display: 'inline-block',
                width: '0.6em',
                height: '1.1em',
                background: colorMap[color],
                marginLeft: '2px',
                verticalAlign: 'middle',
                animation: done ? 'blink 1s step-end infinite' : 'none',
                opacity: done ? undefined : 1,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

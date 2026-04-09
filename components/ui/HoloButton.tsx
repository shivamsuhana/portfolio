'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useCursorStore } from '@/lib/store';

interface HoloButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  /** Icon to show before text */
  icon?: ReactNode;
}

const variantStyles = {
  primary: {
    bg: 'rgba(0,212,255,0.08)',
    border: 'rgba(0,212,255,0.4)',
    color: 'var(--plasma-blue)',
    hoverBg: 'rgba(0,212,255,0.15)',
    hoverShadow: '0 0 20px rgba(0,212,255,0.4), 0 0 60px rgba(0,212,255,0.15)',
  },
  secondary: {
    bg: 'rgba(123,47,255,0.08)',
    border: 'rgba(123,47,255,0.4)',
    color: 'var(--void-purple)',
    hoverBg: 'rgba(123,47,255,0.15)',
    hoverShadow: '0 0 20px rgba(123,47,255,0.4), 0 0 60px rgba(123,47,255,0.15)',
  },
  ghost: {
    bg: 'transparent',
    border: 'var(--glass-border)',
    color: 'var(--ghost-white)',
    hoverBg: 'var(--glass)',
    hoverShadow: '0 4px 24px rgba(0,0,0,0.2)',
  },
  danger: {
    bg: 'rgba(255,60,60,0.08)',
    border: 'rgba(255,60,60,0.4)',
    color: '#FF3C3C',
    hoverBg: 'rgba(255,60,60,0.15)',
    hoverShadow: '0 0 20px rgba(255,60,60,0.4)',
  },
};

const sizeStyles = {
  sm: { padding: '6px 14px', fontSize: '12px', height: '32px' },
  md: { padding: '10px 22px', fontSize: '13px', height: '42px' },
  lg: { padding: '14px 32px', fontSize: '15px', height: '52px' },
};

export default function HoloButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  id,
  className = '',
  type = 'button',
  icon,
}: HoloButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [shimmerX, setShimmerX] = useState(50);
  const setVariant = useCursorStore((s) => s.setVariant);

  const v = variantStyles[variant];
  const s = sizeStyles[size];

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setShimmerX(((e.clientX - rect.left) / rect.width) * 100);
  };

  return (
    <button
      ref={btnRef}
      id={id}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => { setHovered(true); setVariant('button'); }}
      onMouseLeave={() => { setHovered(false); setVariant('default'); }}
      onMouseMove={handleMouseMove}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      className={className}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        fontFamily: 'var(--font-mono)',
        fontWeight: 500,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        border: `1px solid ${v.border}`,
        borderRadius: 'var(--radius-md)',
        color: v.color,
        background: hovered ? v.hoverBg : v.bg,
        boxShadow: hovered ? v.hoverShadow : 'none',
        cursor: 'none',
        overflow: 'hidden',
        transition: 'background 0.25s ease, box-shadow 0.25s ease, transform 0.15s ease',
        transform: pressed ? 'scale(0.97)' : 'scale(1)',
        opacity: disabled ? 0.4 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
        ...s,
      }}
    >
      {/* Shimmer sweep */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)`,
          backgroundSize: '200% 100%',
          backgroundPosition: `${shimmerX}% 0`,
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.3s',
          pointerEvents: 'none',
          borderRadius: 'inherit',
        }}
      />
      {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </button>
  );
}

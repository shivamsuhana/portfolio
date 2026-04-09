'use client';

import React, { useRef, useEffect, useState } from 'react';

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  glowColor?: 'blue' | 'purple' | 'amber' | 'green';
  intensity?: 'low' | 'medium' | 'high';
  /** If true the card tracks mouse for a 3D tilt highlight */
  tilt?: boolean;
  onClick?: () => void;
  id?: string;
}

const glowMap = {
  blue:   { border: 'rgba(0,212,255,0.25)',   shadow: 'rgba(0,212,255,0.35)',   inner: 'rgba(0,212,255,0.06)' },
  purple: { border: 'rgba(123,47,255,0.25)',  shadow: 'rgba(123,47,255,0.35)',  inner: 'rgba(123,47,255,0.06)' },
  amber:  { border: 'rgba(255,184,0,0.25)',   shadow: 'rgba(255,184,0,0.35)',   inner: 'rgba(255,184,0,0.06)' },
  green:  { border: 'rgba(57,255,20,0.25)',   shadow: 'rgba(57,255,20,0.35)',   inner: 'rgba(57,255,20,0.06)' },
};

const intensityScale = { low: 0.5, medium: 1, high: 1.8 };

export default function GlowCard({
  children,
  className = '',
  style: externalStyle,
  glowColor = 'blue',
  intensity = 'medium',
  tilt = true,
  onClick,
  id,
}: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [tiltStyle, setTiltStyle] = useState({});
  const [mouseGlow, setMouseGlow] = useState({ x: 50, y: 50 });

  const glow = glowMap[glowColor];
  const scale = intensityScale[intensity];

  useEffect(() => {
    if (!tilt) return;
    const el = cardRef.current;
    if (!el) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotX = (y - 0.5) * -12;
      const rotY = (x - 0.5) * 12;
      setTiltStyle({
        transform: `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`,
      });
      setMouseGlow({ x: x * 100, y: y * 100 });
    };

    const handleMouseLeave = () => {
      setTiltStyle({ transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)' });
      setMouseGlow({ x: 50, y: 50 });
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [tilt]);

  const shadowBlur1 = Math.round(20 * scale);
  const shadowBlur2 = Math.round(60 * scale);

  return (
    <div
      id={id}
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={className}
      style={{
        position: 'relative',
        background: 'var(--glass)',
        backdropFilter: 'blur(12px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(12px) saturate(1.5)',
        borderRadius: 'var(--radius-lg)',
        border: `1px solid ${hovered ? glow.border : 'var(--glass-border)'}`,
        boxShadow: hovered
          ? `0 0 ${shadowBlur1}px ${glow.shadow}, 0 0 ${shadowBlur2}px ${glow.shadow}33, inset 0 0 20px ${glow.inner}`
          : `0 4px 24px rgba(0,0,0,0.4)`,
        transition: 'border 0.3s ease, box-shadow 0.3s ease',
        transitionProperty: 'border, box-shadow',
        willChange: 'transform',
        ...tiltStyle,
        ...externalStyle,
        overflow: 'hidden',
        cursor: onClick ? 'none' : undefined,
      }}
    >
      {/* Mouse-following radial highlight */}
      {tilt && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at ${mouseGlow.x}% ${mouseGlow.y}%, ${glow.inner} 0%, transparent 60%)`,
            pointerEvents: 'none',
            borderRadius: 'inherit',
            transition: 'opacity 0.2s',
            opacity: hovered ? 1 : 0,
          }}
        />
      )}
      {children}
    </div>
  );
}

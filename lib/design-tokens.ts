// VOID OS — Design Tokens (TS mirror of CSS variables)
// Use these in Three.js, GSAP, D3 — anywhere CSS vars can't reach.

export const colors = {
  voidBlack:    0x030306,
  plasmaBlue:   0x00D4FF,
  ghostWhite:   0xE8E8F0,
  warningAmber: 0xFFB800,
  acidGreen:    0x39FF14,
  voidPurple:   0x7B2FFF,
} as const;

export const colorStrings = {
  voidBlack:    '#030306',
  plasmaBlue:   '#00D4FF',
  ghostWhite:   '#E8E8F0',
  warningAmber: '#FFB800',
  acidGreen:    '#39FF14',
  voidPurple:   '#7B2FFF',
  glass:        'rgba(255,255,255,0.04)',
} as const;

export const glowColors = {
  blue:   'rgba(0, 212, 255, 0.6)',
  purple: 'rgba(123, 47, 255, 0.6)',
  amber:  'rgba(255, 184, 0, 0.6)',
  green:  'rgba(57, 255, 20, 0.7)',
} as const;

export const easing = {
  void:   [0.16, 1, 0.3, 1]   as [number,number,number,number],
  glitch: [0.25, 0.46, 0.45, 0.94] as [number,number,number,number],
  spring: [0.34, 1.56, 0.64, 1] as [number,number,number,number],
} as const;

export const timing = {
  bootBios:       2500,  // ms for BIOS screen
  bootGlitch:     1500,  // ms for glitch transition
  bootParticle:   2000,  // ms for particle morph
  bootTagline:    1000,  // ms for tagline reveal
  sectionZoom:    800,   // ms for wormhole transition
  hoverDelay:     80,    // ms for cursor/hover response
} as const;

export const particleCount = 10_000;

export type SectionId = 'about' | 'work' | 'skills' | 'timeline' | 'contact' | 'lab';

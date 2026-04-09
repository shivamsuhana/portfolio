'use client';

import { useEffect, useRef, useState } from 'react';
import { useSoundStore } from '@/lib/store';

// ─── Sound sprite definitions (base64 or URLs) ─
// We generate simple sounds procedurally via Web Audio API to avoid
// needing audio files hosted anywhere.

type OscType = OscillatorType;

function createClickSound(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine' as OscType;
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.05);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.1);
}

function createHoverSound(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'triangle' as OscType;
  osc.frequency.setValueAtTime(1200, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.03);
  gain.gain.setValueAtTime(0.06, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.06);
}

function createWhooshSound(ctx: AudioContext) {
  const bufferSize = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.4);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime);
}

// ─── Ambient drone generator ──────────────────
function createAmbientDrone(ctx: AudioContext): { start: () => void; stop: () => void } {
  const freqs = [55, 110, 165, 220.5]; // A1 chord
  const oscs: OscillatorNode[] = [];
  const gains: GainNode[] = [];
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.connect(ctx.destination);

  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i === 0 ? 'sawtooth' : 'sine';
    osc.frequency.value = freq + (Math.random() - 0.5) * 2; // slight detune
    g.gain.value = i === 0 ? 0.06 : 0.04;
    osc.connect(g);
    g.connect(masterGain);
    oscs.push(osc);
    gains.push(g);
  });

  return {
    start: () => {
      oscs.forEach((o) => o.start());
      masterGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 2);
    },
    stop: () => {
      masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
      setTimeout(() => { try { oscs.forEach((o) => o.stop()); } catch {} }, 2000);
    },
  };
}

// Global AudioContext singleton
let audioCtx: AudioContext | null = null;
let drone: { start: () => void; stop: () => void } | null = null;

function getCtx(): AudioContext {
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

// ─── Public API (called from anywhere) ────────
export function playClick()  { try { if (useSoundStore.getState().soundEnabled) createClickSound(getCtx()); } catch {} }
export function playHover()  { try { if (useSoundStore.getState().soundEnabled) createHoverSound(getCtx()); } catch {} }
export function playWhoosh() { try { if (useSoundStore.getState().soundEnabled) createWhooshSound(getCtx()); } catch {} }

// ─── Sound Toggle Button ──────────────────────
export default function SoundManager() {
  const { soundEnabled, toggleSound } = useSoundStore();
  const [mounted, setMounted] = useState(false);
  const droneRunning = useRef(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;
    if (soundEnabled) {
      try {
        const ctx = getCtx();
        if (ctx.state === 'suspended') ctx.resume();
        if (!droneRunning.current) {
          drone = createAmbientDrone(ctx);
          drone.start();
          droneRunning.current = true;
        }
      } catch {}
    } else {
      if (droneRunning.current && drone) {
        drone.stop();
        drone = null;
        droneRunning.current = false;
      }
    }
  }, [soundEnabled, mounted]);

  if (!mounted) return null;

  return (
    <button
      id="sound-toggle"
      onClick={() => {
        // Resume AudioContext on user gesture
        try {
          if (!soundEnabled) {
            const ctx = getCtx();
            ctx.resume();
          }
        } catch {}
        toggleSound();
      }}
      title={soundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
      aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 'var(--z-nav)',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        border: `1px solid ${soundEnabled ? 'rgba(57,255,20,0.4)' : 'rgba(255,255,255,0.1)'}`,
        background: soundEnabled ? 'rgba(57,255,20,0.08)' : 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(8px)',
        color: soundEnabled ? 'var(--acid-green)' : 'var(--ghost-dim)',
        cursor: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        transition: 'all 0.3s var(--ease-void)',
        boxShadow: soundEnabled ? '0 0 12px rgba(57,255,20,0.3)' : 'none',
      }}
    >
      {soundEnabled ? '🔊' : '🔇'}
    </button>
  );
}

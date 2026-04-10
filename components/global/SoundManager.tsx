'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSoundStore } from '@/lib/store';

// ─── Exported helpers (called from other components) ─────
let _soundEnabled = false;
let _audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!_soundEnabled) return null;
  if (!_audioCtx || _audioCtx.state === 'closed') {
    _audioCtx = new AudioContext();
  }
  if (_audioCtx.state === 'suspended') {
    _audioCtx.resume();
  }
  return _audioCtx;
}

// Quick synth: tick click
export function playClick() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.04);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.08);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.1);
}

// Hover sweep
export function playHover() {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(720, ctx.currentTime + 0.06);
  gain.gain.setValueAtTime(0.04, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.06);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.07);
}

// Boot riser — call once at boot complete
export function playBootRiser() {
  const ctx = getCtx();
  if (!ctx) return;
  // Layered sweep
  for (let i = 0; i < 3; i++) {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400 + i * 200;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80 + i * 30, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400 + i * 120, ctx.currentTime + 2.5);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.3);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 2.8);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 3);
  }
}

// ─── Ambient drone (looping) ─────────────────────────────
let ambientNodes: { osc: OscillatorNode; gain: GainNode }[] = [];

function startAmbient(ctx: AudioContext) {
  if (ambientNodes.length > 0) return; // already running
  const frequencies = [40, 60, 80.5, 120];
  ambientNodes = frequencies.map((freq) => {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 2);
    osc.start();
    return { osc, gain };
  });
}

function stopAmbient() {
  if (!_audioCtx) return;
  const ctx = _audioCtx;
  ambientNodes.forEach(({ gain, osc }) => {
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
    osc.stop(ctx.currentTime + 1.6);
  });
  ambientNodes = [];
}

// ─── Sound Manager Component ─────────────────────────────
export default function SoundManager() {
  const { soundEnabled } = useSoundStore();

  const syncEnabled = useCallback(() => {
    _soundEnabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    syncEnabled();

    if (soundEnabled) {
      if (!_audioCtx) {
        _audioCtx = new AudioContext();
      }
      if (_audioCtx.state === 'suspended') _audioCtx.resume();
      startAmbient(_audioCtx);
    } else {
      stopAmbient();
    }
  }, [soundEnabled, syncEnabled]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAmbient();
      if (_audioCtx) {
        _audioCtx.close();
        _audioCtx = null;
      }
    };
  }, []);

  return null; // Pure logic component
}

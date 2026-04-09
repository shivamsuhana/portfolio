import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SectionId } from './design-tokens';

// ─────────────────────────────────────────────
//  Boot State
// ─────────────────────────────────────────────
type BootPhase = 'bios' | 'glitch' | 'particles' | 'tagline' | 'done';

interface BootState {
  bootPhase: BootPhase;
  bootComplete: boolean;
  setBootPhase: (phase: BootPhase) => void;
  completeBoot: () => void;
}

export const useBootStore = create<BootState>()((set) => ({
  bootPhase: 'bios',
  bootComplete: false,
  setBootPhase: (phase) => set({ bootPhase: phase }),
  completeBoot: () => set({ bootPhase: 'done', bootComplete: true }),
}));

// ─────────────────────────────────────────────
//  Navigation State
// ─────────────────────────────────────────────
interface NavState {
  activeSection: SectionId | null;
  prevSection: SectionId | null;
  isTransitioning: boolean;
  navigateTo: (section: SectionId | null) => void;
  setTransitioning: (val: boolean) => void;
}

export const useNavStore = create<NavState>()((set) => ({
  activeSection: null,
  prevSection: null,
  isTransitioning: false,
  navigateTo: (section) =>
    set((s) => ({
      prevSection: s.activeSection,
      activeSection: section,
    })),
  setTransitioning: (val) => set({ isTransitioning: val }),
}));

// ─────────────────────────────────────────────
//  Sound State (persisted)
// ─────────────────────────────────────────────
interface SoundState {
  soundEnabled: boolean;
  ambientPlaying: boolean;
  toggleSound: () => void;
  setAmbientPlaying: (val: boolean) => void;
}

export const useSoundStore = create<SoundState>()(
  persist(
    (set) => ({
      soundEnabled: false, // OFF by default — opt-in
      ambientPlaying: false,
      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
      setAmbientPlaying: (val) => set({ ambientPlaying: val }),
    }),
    { name: 'void-sound-prefs' }
  )
);

// ─────────────────────────────────────────────
//  Cursor State
// ─────────────────────────────────────────────
export type CursorVariant = 'default' | 'text' | 'button' | 'image' | 'link' | 'hidden';

interface CursorState {
  variant: CursorVariant;
  position: { x: number; y: number };
  setVariant: (v: CursorVariant) => void;
  setPosition: (x: number, y: number) => void;
}

export const useCursorStore = create<CursorState>()((set) => ({
  variant: 'default',
  position: { x: -100, y: -100 },
  setVariant: (variant) => set({ variant }),
  setPosition: (x, y) => set({ position: { x, y } }),
}));

// ─────────────────────────────────────────────
//  Easter Egg State
// ─────────────────────────────────────────────
interface EasterEggState {
  labUnlocked: boolean;
  matrixActive: boolean;
  screensaverActive: boolean;
  konamiActivated: boolean;
  unlockLab: () => void;
  setMatrix: (val: boolean) => void;
  setScreensaver: (val: boolean) => void;
  activateKonami: () => void;
}

export const useEasterEggStore = create<EasterEggState>()((set) => ({
  labUnlocked: false,
  matrixActive: false,
  screensaverActive: false,
  konamiActivated: false,
  unlockLab: () => set({ labUnlocked: true }),
  setMatrix: (val) => set({ matrixActive: val }),
  setScreensaver: (val) => set({ screensaverActive: val }),
  activateKonami: () => set({ konamiActivated: true, labUnlocked: true }),
}));

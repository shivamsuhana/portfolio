'use client';

import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useNavStore, useSoundStore, useCursorStore } from '@/lib/store';
import type { SectionId } from '@/lib/design-tokens';

// ─── Star Field ──────────────────────────────────────────
function StarField() {
  const meshRef  = useRef<THREE.Points>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useThree(({ gl }) => {
    const handleMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth  - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  });

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += (mouseRef.current.y * 0.02 - meshRef.current.rotation.x) * 0.05;
    meshRef.current.rotation.y += (mouseRef.current.x * 0.02 - meshRef.current.rotation.y) * 0.05;
  });

  const positions = new Float32Array(2000 * 3);
  const sizes     = new Float32Array(2000);
  for (let i = 0; i < 2000; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = 40 + Math.random() * 60;
    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    sizes[i] = Math.random() * 2 + 0.5;
  }

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size"     args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color="#E8E8F0"
        size={0.12}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

// ─── Section Apps Config ──────────────────────────────────
const APPS: {
  id: SectionId;
  label: string;
  icon: string;
  suffix: string;
  color: string;
  glowColor: string;
  angle: number;
  radius: number;
}[] = [
  { id: 'about',    label: 'ABOUT',    icon: '👤', suffix: '.exe', color: '#00D4FF', glowColor: '#00D4FF', angle: 0,           radius: 3.2 },
  { id: 'work',     label: 'WORK',     icon: '📁', suffix: '.db',  color: '#7B2FFF', glowColor: '#7B2FFF', angle: Math.PI / 3, radius: 3.2 },
  { id: 'skills',   label: 'SKILLS',   icon: '🧠', suffix: '.sys', color: '#39FF14', glowColor: '#39FF14', angle: 2 * Math.PI / 3, radius: 3.2 },
  { id: 'timeline', label: 'TIMELINE', icon: '📋', suffix: '.log', color: '#FFB800', glowColor: '#FFB800', angle: Math.PI,     radius: 3.2 },
  { id: 'contact',  label: 'CONTACT',  icon: '📡', suffix: '.net', color: '#00D4FF', glowColor: '#00D4FF', angle: 4 * Math.PI / 3, radius: 3.2 },
  { id: 'lab',      label: 'LAB',      icon: '🧪', suffix: '.beta', color: '#7B2FFF', glowColor: '#7B2FFF', angle: 5 * Math.PI / 3, radius: 3.2 },
];

// ─── Single App Icon ─────────────────────────────────────
function AppIcon({ app, index }: { app: typeof APPS[0]; index: number }) {
  const meshRef  = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const navigateTo = useNavStore((s) => s.navigateTo);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;
    const speed = 0.15;
    const orbitAngle = app.angle + t * speed;
    meshRef.current.position.x = Math.cos(orbitAngle) * app.radius;
    meshRef.current.position.y = Math.sin(orbitAngle * 0.7) * 0.4;
    meshRef.current.position.z = Math.sin(orbitAngle) * app.radius * 0.5;
    meshRef.current.rotation.y += 0.01;

    const targetScale = hovered ? 1.25 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  const hexColor = parseInt(app.color.replace('#', ''), 16);

  return (
    <group>
      <mesh
        ref={meshRef}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => navigateTo(app.id)}
      >
        <boxGeometry args={[0.7, 0.7, 0.1]} />
        <meshStandardMaterial
          color={app.color}
          emissive={app.color}
          emissiveIntensity={hovered ? 0.8 : 0.3}
          transparent
          opacity={0.85}
          roughness={0.1}
          metalness={0.8}
        />
        <Html
          center
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '18px',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {app.icon}
        </Html>
      </mesh>

      {/* Label below icon — rendered as HTML overlay */}
      <Html
        position={[0, -0.7, 0]}
        center
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.15em',
          color: app.color,
          textShadow: `0 0 8px ${app.color}`,
          pointerEvents: 'none',
          userSelect: 'none',
          whiteSpace: 'nowrap',
          opacity: hovered ? 1 : 0.7,
          transition: 'opacity 0.2s',
        }}
      >
        {app.label}{app.suffix}
      </Html>
    </group>
  );
}

// ─── Scene Root ──────────────────────────────────────────
function Scene() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight color="#00D4FF" intensity={2} position={[0, 3, 3]} />
      <pointLight color="#7B2FFF" intensity={1.5} position={[0, -3, 3]} />
      <StarField />
      {APPS.map((app, i) => (
        <AppIcon key={app.id} app={app} index={i} />
      ))}
    </>
  );
}

// ─── System Tray ─────────────────────────────────────────
function SystemTray() {
  const [time, setTime] = useState('');
  const { soundEnabled, toggleSound } = useSoundStore();
  const setVariant = useCursorStore((s) => s.setVariant);

  // Reliable clock via useEffect
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        color: 'var(--ghost-dim)',
        zIndex: 'var(--z-ui)',
        userSelect: 'none',
      }}
    >
      <span>VOID OS v2045.1</span>
      <span style={{ opacity: 0.4 }}>|</span>
      <span style={{ color: 'var(--plasma-blue)' }}>{time}</span>
      <span style={{ opacity: 0.4 }}>|</span>

      {/* Sound toggle */}
      <button
        id="sound-toggle"
        title={soundEnabled ? 'Mute ambient sound (S)' : 'Enable ambient sound (S)'}
        onClick={toggleSound}
        onMouseEnter={() => setVariant('button')}
        onMouseLeave={() => setVariant('default')}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'none',
          padding: '2px 4px',
          color: soundEnabled ? 'var(--plasma-blue)' : 'var(--ghost-dim)',
          fontSize: '12px',
          lineHeight: 1,
          opacity: soundEnabled ? 1 : 0.5,
          transition: 'opacity 0.2s, color 0.2s',
        }}
      >
        {soundEnabled ? '♪' : '♯'}
      </button>

      {/* Status dot */}
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: 'var(--acid-green)',
          boxShadow: '0 0 8px rgba(57,255,20,0.7)',
          animation: 'pulseRing 2s ease-out infinite',
          display: 'inline-block',
        }}
      />
    </div>
  );
}

// ─── Exported Component ───────────────────────────────────
export default function VoidDesktop() {
  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <SystemTray />

      {/* Center label */}
      <div
        style={{
          position: 'absolute',
          bottom: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--ghost-dim)',
          letterSpacing: '0.2em',
          zIndex: 'var(--z-ui)',
          textAlign: 'center',
          animation: 'blink 2s ease-in-out infinite',
        }}
      >
        CLICK AN APP TO ENTER ∕ HOVER TO INSPECT
      </div>

      <Suspense fallback={null}>
        <Canvas
          camera={{ position: [0, 0, 8], fov: 50 }}
          style={{ width: '100%', height: '100%' }}
          gl={{ antialias: true }}
        >
          <Scene />
        </Canvas>
      </Suspense>
    </div>
  );
}

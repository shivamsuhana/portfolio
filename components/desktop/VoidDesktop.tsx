'use client';

import { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Edges, Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useNavStore, useSoundStore, useCursorStore } from '@/lib/store';
import type { SectionId } from '@/lib/design-tokens';

// ─── Star Field is handled via Drei Stars directly ───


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
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const navigateTo = useNavStore((s) => s.navigateTo);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    const speed = 0.15;
    const orbitAngle = app.angle + t * speed;
    groupRef.current.position.x = Math.cos(orbitAngle) * app.radius;
    groupRef.current.position.y = Math.sin(orbitAngle * 0.7) * 0.4;
    groupRef.current.position.z = Math.sin(orbitAngle) * app.radius * 0.5;
    
    // Rotate the cube specifically? We can just rotate the whole group.
    groupRef.current.rotation.y += 0.01;

    const targetScale = hovered ? 1.25 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <group
      ref={groupRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => navigateTo(app.id)}
    >
      <mesh>
        {/* Shorter glass slab */}
        <boxGeometry args={[0.85, 0.85, 0.15]} />
        <meshPhysicalMaterial
          color={app.color}
          emissive={app.color}
          emissiveIntensity={hovered ? 0.3 : 0.05}
          roughness={0.1}
          metalness={0.3}
          transmission={0.9} // Glass effect
          thickness={0.5}
          clearcoat={1}
          ior={1.5}
        />
        
        {/* Tron-style futuristic glowing wireframe edges */}
        <Edges
          scale={1.001}
          threshold={15}
          color={app.color}
        />

        <Html
          center
          position={[0, 0, 0.08]} 
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '28px',
            pointerEvents: 'none',
            userSelect: 'none',
            opacity: hovered ? 1 : 0.75,
            transition: 'opacity 0.2s',
            textShadow: hovered ? `0 0 16px ${app.color}` : 'none',
          }}
        >
          {app.icon}
        </Html>
      </mesh>

      {/* Label below icon — rendered as HTML overlay */}
      <Html
        position={[0, -0.75, 0]}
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

// ─── Center Holographic Piece ────────────────────────────
function CenterPiece() {
  const icoRef   = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const glowRef  = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (icoRef.current) {
      icoRef.current.rotation.x = t * 0.22;
      icoRef.current.rotation.y = t * 0.35;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.4;
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = t * 0.3;
      ring2Ref.current.rotation.z = -t * 0.2;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = t * 0.25;
      ring3Ref.current.rotation.x = t * 0.15;
    }
    if (glowRef.current) {
      const pulse = 0.85 + Math.sin(t * 1.8) * 0.15;
      glowRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outer glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.9, 32, 32]} />
        <meshBasicMaterial
          color="#00D4FF"
          transparent
          opacity={0.04}
          depthWrite={false}
        />
      </mesh>

      {/* Wireframe icosahedron */}
      <mesh ref={icoRef}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial
          color="#00D4FF"
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Inner solid icosahedron (darker) */}
      <mesh rotation={[0.5, 0.5, 0]}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color="#030306"
          emissive="#00D4FF"
          emissiveIntensity={0.15}
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Orbit ring 1 — horizontal */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.8, 0.008, 8, 80]} />
        <meshBasicMaterial color="#00D4FF" transparent opacity={0.35} />
      </mesh>

      {/* Orbit ring 2 — tilted */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.95, 0.005, 8, 80]} />
        <meshBasicMaterial color="#7B2FFF" transparent opacity={0.28} />
      </mesh>

      {/* Orbit ring 3 — vertical */}
      <mesh ref={ring3Ref} rotation={[Math.PI / 2, 0.4, 0]}>
        <torusGeometry args={[1.1, 0.004, 8, 80]} />
        <meshBasicMaterial color="#39FF14" transparent opacity={0.18} />
      </mesh>

      {/* Center point light */}
      <pointLight color="#00D4FF" intensity={3} distance={4} decay={2} />

      {/* HTML overlay — monogram + name */}
      <Html center position={[0, -1.5, 0]}>
        <div style={{
          textAlign: 'center',
          pointerEvents: 'none',
          userSelect: 'none',
          animation: 'particleAppear 2s var(--ease-void) forwards',
          background: 'rgba(10, 15, 30, 0.25)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.15)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          borderRadius: '24px',
          padding: '12px 32px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4), inset 0 0 20px rgba(0, 212, 255, 0.1)',
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '26px',
            fontWeight: 800,
            letterSpacing: '0.15em',
            color: '#FFFFFF',
            textShadow: '0 0 12px rgba(255,255,255,0.6), 0 0 24px rgba(0,212,255,0.6)',
            lineHeight: 1,
          }}>
            KRISHNA
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.4em',
            color: 'rgba(0, 212, 255, 0.8)',
            marginTop: '8px',
            textTransform: 'uppercase',
          }}>
            FULL STACK · CREATIVE
          </div>
        </div>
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
      
      {/* Cinematic Deep Sky */}
      <Stars radius={50} depth={50} count={6000} factor={4} saturation={0} fade speed={1.5} />
      {/* Atmospheric Void Dust */}
      <Sparkles count={200} scale={15} size={2} speed={0.2} opacity={0.15} color="#7B2FFF" />
      
      <CenterPiece />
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

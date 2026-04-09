'use client';

import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { particleCount, colorStrings } from '@/lib/design-tokens';

const NAME_TEXT = 'KRISHNA'; // Placeholder — will be updated with user's name

// ─── Vertex Shader ───────────────────────────────────────
const VERTEX_SHADER = `
  attribute vec3 a_target;
  attribute float a_offset;
  uniform float u_morph;   // 0 = random cloud, 1 = name shape
  uniform float u_time;
  varying float v_alpha;
  varying vec3 v_color;

  void main() {
    // Morph between random start and target name position
    vec3 pos = mix(position, a_target, u_morph);

    // Subtle idle drift
    float drift = sin(u_time * 0.8 + a_offset * 6.28) * (1.0 - u_morph) * 0.3;
    pos.x += drift;
    pos.y += cos(u_time * 0.6 + a_offset * 6.28) * (1.0 - u_morph) * 0.3;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = mix(2.5, 1.8, u_morph) * (300.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    // Alpha: particles near target glow brighter
    v_alpha = mix(0.4 + 0.3 * sin(u_time + a_offset * 12.0), 0.9, u_morph);

    // Color gradient: blue → purple along X axis
    float t = (pos.x + 3.0) / 6.0;
    v_color = mix(
      vec3(0.0, 0.831, 1.0),    // plasma blue
      vec3(0.482, 0.188, 1.0),  // void purple
      clamp(t, 0.0, 1.0)
    );
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying float v_alpha;
  varying vec3 v_color;

  void main() {
    // Soft round point
    vec2 coord = gl_PointCoord - 0.5;
    float d = dot(coord, coord);
    if (d > 0.25) discard;
    float alpha = v_alpha * (1.0 - smoothstep(0.1, 0.25, d));
    gl_FragColor = vec4(v_color, alpha);
  }
`;

// ─── Sample name positions from a hidden canvas ────────────
function sampleNamePositions(name: string, count: number): Float32Array {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size * 3;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${size * 0.65}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, canvas.width / 2, canvas.height / 2);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const pixels: [number, number][] = [];

  for (let y = 0; y < canvas.height; y += 3) {
    for (let x = 0; x < canvas.width; x += 3) {
      const idx = (y * canvas.width + x) * 4;
      if (data[idx] > 128) {
        pixels.push([x, y]);
      }
    }
  }

  const targets = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (pixels.length === 0) {
      targets[i * 3]     = (Math.random() - 0.5) * 6;
      targets[i * 3 + 1] = (Math.random() - 0.5) * 2;
      targets[i * 3 + 2] = (Math.random() - 0.5) * 1;
      continue;
    }
    const [px, py] = pixels[Math.floor(Math.random() * pixels.length)];
    targets[i * 3]     = ((px / canvas.width) - 0.5) * 9;
    targets[i * 3 + 1] = -((py / canvas.height) - 0.5) * 3;
    targets[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }

  canvas.remove();
  return targets;
}

// ─── Three.js particle system ────────────────────────────
function ParticleField({ onMorphComplete }: { onMorphComplete: () => void }) {
  const meshRef = useRef<THREE.Points>(null);
  const morphRef = useRef(0);
  const completedRef = useRef(false);
  const { gl } = useThree();

  useEffect(() => {
    const geometry = meshRef.current?.geometry;
    if (!geometry) return;

    // Random start positions (cloud)
    const positions = new Float32Array(particleCount * 3);
    const offsets   = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      offsets[i] = Math.random();
    }

    // Sample name target positions
    const targets = sampleNamePositions(NAME_TEXT, particleCount);

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('a_target',  new THREE.BufferAttribute(targets, 3));
    geometry.setAttribute('a_offset',  new THREE.BufferAttribute(offsets, 1));
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const mat = mesh.material as THREE.ShaderMaterial;

    mat.uniforms.u_time.value = clock.elapsedTime;

    // Ease morph from 0 → 1 over ~2 seconds (starts after 0.5s)
    const t = clock.elapsedTime;
    if (t > 0.5) {
      morphRef.current = Math.min((t - 0.5) / 2.0, 1.0);
      mat.uniforms.u_morph.value = morphRef.current;
    }

    if (morphRef.current >= 1 && !completedRef.current) {
      completedRef.current = true;
      setTimeout(onMorphComplete, 600);
    }
  });

  const material = new THREE.ShaderMaterial({
    vertexShader:   VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      u_morph: { value: 0 },
      u_time:  { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return (
    <points ref={meshRef} material={material}>
      <bufferGeometry />
    </points>
  );
}

// ─── Exported component ──────────────────────────────────
interface ParticleMorphProps {
  onComplete: () => void;
}

export default function ParticleMorph({ onComplete }: ParticleMorphProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--void-black)',
        zIndex: 'var(--z-modal)',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        gl={{ alpha: false, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={['#030306']} />
        <ParticleField onMorphComplete={onComplete} />
      </Canvas>
    </div>
  );
}

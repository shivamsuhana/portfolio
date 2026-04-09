'use client';

import { useEffect, useRef } from 'react';

interface GlitchTransitionProps {
  onComplete: () => void;
}

// Simple WebGL glitch effect — no dependency on Three.js
const VERT_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAG_SHADER = `
  precision mediump float;
  uniform float u_time;
  uniform vec2  u_resolution;
  varying vec2  v_uv;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  void main() {
    vec2 uv = v_uv;

    // Scanlines
    float scanline = sin(uv.y * u_resolution.y * 1.5) * 0.04;

    // Horizontal displacement bands
    float bandNoise = random(vec2(floor(uv.y * 30.0), floor(u_time * 15.0)));
    float displacement = 0.0;
    if (bandNoise > 0.92) {
      displacement = (random(vec2(uv.y, u_time)) - 0.5) * 0.08;
    }
    uv.x += displacement;

    // RGB channel split
    float r = displacement * 2.0;
    float colorShift = 0.004 + abs(displacement) * 0.5;

    // Background gradient
    vec3 col = vec3(0.012, 0.012, 0.024); // void black
    col += vec3(0.0, 0.525, 1.0) * 0.06 * (1.0 - uv.y);   // plasma blue tint from bottom
    col += vec3(0.482, 0.186, 1.0) * 0.04 * uv.y;          // purple tint from top

    // Glitch noise flashes
    float t = mod(u_time, 0.5);
    if (t < 0.05) {
      col += vec3(0.0, 0.8, 1.0) * random(vec2(uv.y, u_time)) * 0.15;
    }

    col += scanline;

    // CRT vignette
    vec2 vigUV = uv * 2.0 - 1.0;
    float vignette = 1.0 - dot(vigUV, vigUV) * 0.35;
    col *= vignette;

    // Fade based on time (fades in then out)
    float fade = smoothstep(0.0, 0.2, u_time) * (1.0 - smoothstep(0.7, 1.0, u_time));
    col *= fade;

    gl_FragColor = vec4(col, fade);
  }
`;

export default function GlitchTransition({ onComplete }: GlitchTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const startRef  = useRef<number | null>(null);
  const DURATION  = 1500; // ms

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) { onComplete(); return; }

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);

    // Compile shaders
    const compileShader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SHADER);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    // Full-screen quad
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1,  1, 1, -1,  1, 1,
    ]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc  = gl.getUniformLocation(program, 'u_resolution');
    gl.uniform2f(resLoc, canvas.width, canvas.height);

    const render = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const t = Math.min(elapsed / DURATION, 1);

      gl.uniform1f(timeLoc, elapsed / 1000);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(render);
      } else {
        onComplete();
      }
    };
    rafRef.current = requestAnimationFrame(render);

    return () => cancelAnimationFrame(rafRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 'var(--z-modal)',
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
}

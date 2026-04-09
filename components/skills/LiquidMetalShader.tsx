'use client';

import { useEffect, useRef } from 'react';

// Liquid metal GLSL fragment shader
const VERT = `
  attribute vec2 a_pos;
  void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
  precision mediump float;
  uniform float u_time;
  uniform vec2  u_res;

  // Simplex-style noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0))*289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0/289.0))*289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0,0.0) : vec2(0.0,1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0*fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314*(a0*a0 + h*h);
    vec3 g;
    g.x  = a0.x*x0.x + h.x*x0.y;
    g.yz = a0.yz*x12.xz + h.yz*x12.yw;
    return 130.0 * dot(m, g);
  }

  // Metallic reflectance approximation
  vec3 metallic(vec2 uv, float n1, float n2) {
    float angle = atan(n2, n1);
    float ref   = sin(angle * 8.0 + u_time * 0.3) * 0.5 + 0.5;

    // Base void-black with metallic chrome sheen
    vec3 base   = vec3(0.012, 0.012, 0.024);
    vec3 chrome = mix(
      vec3(0.0, 0.525, 0.8),   // plasma blue metallic
      vec3(0.482, 0.188, 0.8), // void purple metallic
      clamp(ref, 0.0, 1.0)
    );
    return mix(base, chrome, clamp(ref * 0.4 + n1 * 0.15, 0.0, 0.45));
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_res;

    // Multi-octave noise field
    float t = u_time * 0.18;
    float n1 = snoise(uv * 2.5 + vec2(t, t * 0.7));
    float n2 = snoise(uv * 4.0 - vec2(t * 0.8, t * 1.2));
    float n3 = snoise(uv * 7.0 + vec2(t * 0.5, -t));

    float field = n1 * 0.55 + n2 * 0.3 + n3 * 0.15;

    vec3 col = metallic(uv, field, n2);

    // Subtle plasma veins
    float vein = abs(sin(field * 6.28 + u_time * 0.5)) * 0.12;
    col += vec3(0.0, vein, vein * 1.5);

    // Edge vignette
    vec2 v = uv * 2.0 - 1.0;
    float vig = 1.0 - dot(v, v) * 0.6;
    col *= vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface LiquidMetalShaderProps {
  className?: string;
}

export default function LiquidMetalShader({ className = '' }: LiquidMetalShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const glRef     = useRef<WebGLRenderingContext | null>(null);
  const uTimeRef  = useRef<WebGLUniformLocation | null>(null);
  const uResRef   = useRef<WebGLUniformLocation | null>(null);
  const startRef  = useRef<number>(Date.now());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    glRef.current = gl;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    uTimeRef.current = gl.getUniformLocation(prog, 'u_time');
    uResRef.current  = gl.getUniformLocation(prog, 'u_res');

    const resize = () => {
      const { offsetWidth: w, offsetHeight: h } = canvas.parentElement!;
      canvas.width  = w;
      canvas.height = h;
      canvas.style.width  = `${w}px`;
      canvas.style.height = `${h}px`;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResRef.current!, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    const render = () => {
      gl.uniform1f(uTimeRef.current!, (Date.now() - startRef.current) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafRef.current = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
      aria-hidden
    />
  );
}

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useEasterEggStore, useCursorStore } from '@/lib/store';

// ─── Music Visualizer ─────────────────────────
function MusicVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const rafRef = useRef<number>(0);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyserRef.current = analyser;
      sourceRef.current = source as unknown as MediaStreamAudioSourceNode;
      setListening(true);
    } catch {
      setError('Mic access denied — showing demo mode');
      setListening(true); // demo mode
    }
  }, []);

  useEffect(() => {
    if (!listening) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    let t = 0;

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      ctx.fillStyle = 'rgba(3,3,6,0.15)';
      ctx.fillRect(0, 0, W, H);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let dataArray: any;
      if (analyserRef.current) {
        const bufLen = analyserRef.current.frequencyBinCount;
        dataArray = new Uint8Array(bufLen);
        analyserRef.current.getByteFrequencyData(dataArray);
      } else {
        // Demo mode — sine-based fake audio
        dataArray = new Uint8Array(64);
        for (let i = 0; i < 64; i++) {
          dataArray[i] = Math.abs(Math.sin(t * 0.05 + i * 0.3) * 128 + Math.sin(t * 0.02 + i * 0.7) * 64);
        }
        t++;
      }

      const bars = dataArray.length;
      const barW = W / bars;
      const colors = ['#00D4FF','#7B2FFF','#39FF14','#FFB800'];

      for (let i = 0; i < bars; i++) {
        const val = dataArray[i] / 255;
        const h = val * H * 0.85;
        const color = colors[Math.floor((val * 3.99)) % colors.length];

        // Reflection
        const grad = ctx.createLinearGradient(0, H / 2 - h, 0, H / 2);
        grad.addColorStop(0, color + '00');
        grad.addColorStop(1, color + 'cc');
        ctx.fillStyle = grad;
        ctx.fillRect(i * barW, H / 2 - h, barW - 1, h);

        // Mirror
        const gradM = ctx.createLinearGradient(0, H / 2, 0, H / 2 + h * 0.5);
        gradM.addColorStop(0, color + '55');
        gradM.addColorStop(1, color + '00');
        ctx.fillStyle = gradM;
        ctx.fillRect(i * barW, H / 2, barW - 1, h * 0.5);
      }

      // Center line
      ctx.strokeStyle = 'rgba(0,212,255,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, H / 2);
      ctx.lineTo(W, H / 2);
      ctx.stroke();
    };

    draw();
    return () => { cancelAnimationFrame(rafRef.current); };
  }, [listening]);

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '160px', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.4)' }}
      />
      {!listening && (
        <button
          id="start-visualizer"
          onClick={start}
          style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(3,3,6,0.7)', borderRadius: 'var(--radius-md)', border: '1px solid var(--plasma-blue-20)',
            color: 'var(--plasma-blue)', fontFamily: 'var(--font-mono)', fontSize: '12px', letterSpacing: '0.2em',
            cursor: 'none', backdropFilter: 'blur(4px)',
          }}
        >
          ▶ START VISUALIZER (requests mic)
        </button>
      )}
      {error && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--warning-amber)', marginTop: '8px', letterSpacing: '0.1em' }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}

// ─── WebGL Particle Experiment ─────────────────
function ParticleExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width  = canvas.offsetWidth  * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const W = () => canvas.offsetWidth;
    const H = () => canvas.offsetHeight;

    // Particle system
    type P = { x: number; y: number; vx: number; vy: number; r: number; hue: number; life: number; };
    const particles: P[] = [];

    const spawn = (mx: number, my: number) => {
      for (let i = 0; i < 4; i++) {
        particles.push({
          x: mx, y: my,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          r: Math.random() * 4 + 1,
          hue: Math.random() * 60 + 180, // blue-purple range
          life: 1,
        });
      }
    };

    let t = 0;
    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);
      ctx.fillStyle = 'rgba(3,3,6,0.12)';
      ctx.fillRect(0, 0, W(), H());

      const mx = mouse.current.x * W();
      const my = mouse.current.y * H();

      // Auto-spawn particles
      if (t % 3 === 0) spawn(mx + (Math.random() - 0.5) * 20, my + (Math.random() - 0.5) * 20);

      // Update + draw
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x  += p.vx;
        p.y  += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life -= 0.012;
        p.r  *= 0.99;

        if (p.life <= 0 || p.r < 0.1) { particles.splice(i, 1); continue; }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        grad.addColorStop(0, `hsla(${p.hue},100%,70%,${p.life * 0.9})`);
        grad.addColorStop(1, `hsla(${p.hue},100%,50%,0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Glow at cursor
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, 60);
      g.addColorStop(0, 'rgba(0,212,255,0.08)');
      g.addColorStop(1, 'rgba(0,212,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, 60, 0, Math.PI * 2);
      ctx.fill();

      t++;
    };

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
    };

    canvas.addEventListener('mousemove', handleMove);
    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '200px', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.5)', display: 'block', cursor: 'none' }}
    />
  );
}

// ─── AI Twin Chat ─────────────────────────────
interface Message { role: 'user' | 'assistant'; content: string; }

const STARTER_QUESTIONS = [
  'What are you best at technically?',
  'What was your biggest challenge ever?',
  'What kind of work excites you most?',
  'Tell me about one of your projects.',
  'Are you available to hire?',
];

function AiTwin() {
  const [messages, setMessages]   = useState<Message[]>([
    { role: 'assistant', content: "System online. I'm Krishna's AI twin — ask me anything about his work, skills, or experience. I'll answer as him." }
  ]);
  const [input, setInput]         = useState('');
  const [loading, setLoading]     = useState(false);
  const logRef                    = useRef<HTMLDivElement>(null);
  const inputRef                  = useRef<HTMLInputElement>(null);
  const setVariant                = useCursorStore((s) => s.setVariant);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const send = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q || loading) return;
    setMessages((m) => [...m, { role: 'user', content: q }]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai-twin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, { role: 'user', content: q }] }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'assistant', content: data.reply ?? 'Signal lost. Try again.' }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Network error. The void is unstable.' }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  }, [loading, messages]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Chat log */}
      <div
        ref={logRef}
        style={{
          background: 'rgba(4,4,12,0.95)',
          border: '1px solid rgba(0,212,255,0.15)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          height: '280px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <span style={{
              flexShrink: 0,
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: m.role === 'user' ? 'rgba(123,47,255,0.2)' : 'rgba(0,212,255,0.2)',
              border: `1px solid ${m.role === 'user' ? 'var(--void-purple)' : 'var(--plasma-blue)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
            }}>
              {m.role === 'user' ? '👤' : '🤖'}
            </span>
            <div style={{
              fontFamily: m.role === 'assistant' ? 'var(--font-mono)' : 'var(--font-display)',
              fontSize: '13px',
              lineHeight: 1.65,
              color: m.role === 'user' ? 'var(--ghost-dim)' : 'var(--ghost-white)',
              flex: 1,
            }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,212,255,0.2)', border: '1px solid var(--plasma-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>🤖</span>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--plasma-blue)' }}>
              <span style={{ animation: 'blink 1s step-end infinite' }}>▋</span>
              <span style={{ opacity: 0.5, marginLeft: '6px' }}>thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick starters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => send(q)}
            onMouseEnter={() => setVariant('button')}
            onMouseLeave={() => setVariant('default')}
            style={{
              fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)',
              background: 'var(--glass)', border: '1px solid var(--glass-border)',
              borderRadius: '12px', padding: '4px 10px', cursor: 'none',
              transition: 'all 0.2s', letterSpacing: '0.05em',
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', background: 'rgba(4,4,12,0.8)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 'var(--radius-md)', padding: '10px 14px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--plasma-blue)' }}>❯</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send(input)}
          onMouseEnter={() => setVariant('text')}
          onMouseLeave={() => setVariant('default')}
          placeholder="Ask me anything..."
          disabled={loading}
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'var(--ghost-white)', fontFamily: 'var(--font-mono)', fontSize: '13px', cursor: 'none',
          }}
        />
        <button
          onClick={() => send(input)}
          disabled={loading || !input.trim()}
          onMouseEnter={() => setVariant('button')}
          onMouseLeave={() => setVariant('default')}
          style={{
            fontFamily: 'var(--font-mono)', fontSize: '11px',
            color: loading ? 'var(--ghost-dim)' : 'var(--plasma-blue)',
            background: 'transparent', border: 'none', cursor: 'none',
            letterSpacing: '0.1em', opacity: loading ? 0.4 : 1,
          }}
        >
          SEND
        </button>
      </div>
    </div>
  );
}

// ─── Secret Lock Screen ───────────────────────
function SecretLock({ onUnlock }: { onUnlock: () => void }) {
  const [input, setInput] = useState('');
  const [shake, setShake] = useState(false);
  const setVariant = useCursorStore((s) => s.setVariant);
  const activateKonami = useEasterEggStore((s) => s.activateKonami);

  const attempt = () => {
    const val = input.toLowerCase().trim();
    if (['konami', 'lab', 'beta', 'unlock', 'access', 'void', 'hire me', 'hireme'].includes(val)) {
      activateKonami();
      onUnlock();
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setInput('');
    }
  };

  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'var(--void-black)', gap: '24px', padding: '40px',
    }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.3em', textTransform: 'uppercase' }}>
        ⚠ RESTRICTED SECTOR
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px,5vw,60px)', fontWeight: 900, color: 'var(--ghost-white)', letterSpacing: '-0.03em', textAlign: 'center', lineHeight: 1 }}>
        LAB.beta
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--ghost-dim)', textAlign: 'center', maxWidth: '360px', lineHeight: 1.6 }}>
        This sector requires clearance.<br/>
        Find the easter eggs, or type the passphrase.
      </div>

      {/* Input */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          background: 'rgba(4,4,12,0.9)',
          border: '1px solid rgba(0,212,255,0.25)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          width: '100%',
          maxWidth: '400px',
          transform: shake ? 'translateX(-6px)' : 'none',
          transition: shake ? 'transform 0.05s' : 'transform 0.3s',
          animation: shake ? 'shakeX 0.4s ease' : 'none',
        }}
      >
        <span style={{ color: 'var(--acid-green)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>❯</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && attempt()}
          onMouseEnter={() => setVariant('text')}
          onMouseLeave={() => setVariant('default')}
          placeholder="Enter passphrase..."
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--ghost-white)', fontFamily: 'var(--font-mono)', fontSize: '13px', cursor: 'none' }}
        />
        <button
          onClick={attempt}
          onMouseEnter={() => setVariant('button')}
          onMouseLeave={() => setVariant('default')}
          style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', background: 'transparent', border: 'none', cursor: 'none', letterSpacing: '0.15em' }}
        >
          ENTER
        </button>
      </div>

      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ghost-dim)', opacity: 0.5, textAlign: 'center', letterSpacing: '0.1em' }}>
        HINT: ↑↑↓↓←→←→BA · or type "konami" · or find the secret
      </div>
    </div>
  );
}

// ─── Lab Panel ────────────────────────────────
type Tab = 'visualizer' | 'particles' | 'ai' | 'commands';

const SECRET_COMMANDS: { cmd: string; output: string }[] = [
  { cmd: 'whoami',      output: 'krishna — full stack developer, creative engineer, builder of void' },
  { cmd: 'ls skills/',  output: 'TypeScript  React  Next.js  Three.js  GLSL  Node.js  Python  GraphQL  D3' },
  { cmd: 'cat mission', output: '"Build things that feel alive. Software should be an experience, not a transaction."' },
  { cmd: 'uptime',      output: '3+ years of building. ~50 projects shipped. 0 regrets.' },
  { cmd: 'ping hire',   output: 'PONG — currently available for freelance / full-time opportunities.' },
  { cmd: 'cat .secret', output: '> The real easter egg was the skills we learned along the way. <\n  But also: type "hire me" anywhere on the site.' },
];

function SecretTerminal() {
  const [history, setHistory] = useState<{ cmd: string; output: string }[]>([]);
  const [input, setInput]     = useState('');
  const logRef                = useRef<HTMLDivElement>(null);
  const setVariant            = useCursorStore((s) => s.setVariant);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [history]);

  const run = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    const found = SECRET_COMMANDS.find((c) => c.cmd.toLowerCase() === trimmed);
    const output = found
      ? found.output
      : trimmed === 'help'
        ? SECRET_COMMANDS.map((c) => c.cmd).join('\n')
        : trimmed === 'clear'
          ? null
          : `bash: ${trimmed}: command not found\nTry: help`;

    if (trimmed === 'clear') { setHistory([]); setInput(''); return; }
    setHistory((h) => [...h, { cmd, output: output ?? '' }]);
    setInput('');
  };

  return (
    <div style={{ background: 'rgba(4,4,12,0.95)', border: '1px solid rgba(57,255,20,0.2)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
      <div style={{ background: 'rgba(57,255,20,0.04)', borderBottom: '1px solid rgba(57,255,20,0.1)', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        {['#FF5F57','#FEBC2E','#28C840'].map((c) => <div key={c} style={{ width: '10px', height: '10px', borderRadius: '50%', background: c, opacity: 0.7 }} />)}
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', marginLeft: '8px', letterSpacing: '0.1em' }}>lab@void-os — zsh</span>
      </div>
      <div ref={logRef} style={{ padding: '16px', height: '220px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: 1.7 }}>
        <div style={{ color: 'var(--acid-green)', opacity: 0.6, marginBottom: '8px' }}>
          Welcome to LAB.beta terminal. Type <span style={{ color: 'var(--acid-green)' }}>help</span> for commands.
        </div>
        {history.map((h, i) => (
          <div key={i} style={{ marginBottom: '10px' }}>
            <div style={{ color: 'var(--acid-green)' }}>❯ {h.cmd}</div>
            <div style={{ color: 'var(--ghost-dim)', paddingLeft: '12px', whiteSpace: 'pre-line' }}>{h.output}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderTop: '1px solid rgba(57,255,20,0.08)' }}>
        <span style={{ color: 'var(--acid-green)', fontSize: '13px' }}>❯</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && run(input)}
          onMouseEnter={() => setVariant('text')}
          onMouseLeave={() => setVariant('default')}
          placeholder="type a command..."
          style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--ghost-white)', fontFamily: 'var(--font-mono)', fontSize: '13px', cursor: 'none' }}
        />
      </div>
    </div>
  );
}

// ─── Main Export ──────────────────────────────
export default function LabSection() {
  const { labUnlocked, activateKonami } = useEasterEggStore();
  const [unlocked, setUnlocked]         = useState(false);
  const [activeTab, setActiveTab]       = useState<Tab>('visualizer');
  const [visible, setVisible]           = useState(false);
  const setVariant                      = useCursorStore((s) => s.setVariant);

  useEffect(() => {
    setTimeout(() => setVisible(true), 80);
    if (labUnlocked) setUnlocked(true);
  }, [labUnlocked]);

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'visualizer', label: 'MUSIC.viz',   icon: '🎵' },
    { id: 'particles',  label: 'PARTICLE.exp', icon: '✨' },
    { id: 'ai',         label: 'AI.twin',       icon: '🤖' },
    { id: 'commands',   label: 'TERMINAL.sh',   icon: '💻' },
  ];

  return (
    <section
      id="lab-section"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--void-black)',
        overflowY: 'auto',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s var(--ease-void)',
      }}
    >
      {!unlocked ? (
        <SecretLock onUnlock={() => { setUnlocked(true); activateKonami(); }} />
      ) : (
        <div style={{ padding: '80px 5%', maxWidth: '900px', margin: '0 auto' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
            <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--acid-green))' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.3em', color: 'var(--acid-green)', textTransform: 'uppercase' }}>LAB.beta</span>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, rgba(57,255,20,0.3), transparent)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--acid-green)', opacity: 0.6, border: '1px solid rgba(57,255,20,0.2)', padding: '3px 10px', borderRadius: '4px' }}>
              CLASSIFIED
            </span>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,52px)', fontWeight: 900, color: 'var(--ghost-white)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '8px' }}>
            The Experiments.
          </h2>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '14px', color: 'var(--ghost-dim)', marginBottom: '36px', lineHeight: 1.65 }}>
            The things I build between the things I build. Interactive, weird, and alive.
          </p>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '28px', flexWrap: 'wrap' }}>
            {TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  id={`lab-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={() => setVariant('button')}
                  onMouseLeave={() => setVariant('default')}
                  style={{
                    fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.1em',
                    color: active ? 'var(--void-black)' : 'var(--ghost-dim)',
                    background: active ? 'var(--acid-green)' : 'var(--glass)',
                    border: `1px solid ${active ? 'var(--acid-green)' : 'var(--glass-border)'}`,
                    borderRadius: '20px', padding: '6px 14px', cursor: 'none',
                    transition: 'all 0.2s var(--ease-void)',
                    boxShadow: active ? '0 0 12px rgba(57,255,20,0.4)' : 'none',
                  }}
                >
                  {tab.icon} {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div style={{ animation: 'particleAppear 0.4s var(--ease-void) both' }} key={activeTab}>
            {activeTab === 'visualizer' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.15em' }}>
                  // REAL-TIME AUDIO VISUALIZER
                </div>
                <MusicVisualizer />
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', opacity: 0.6 }}>
                  Web Audio API + Canvas 2D · Click start to use your microphone, or enjoy the demo mode
                </div>
              </div>
            )}

            {activeTab === 'particles' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.15em' }}>
                  // INTERACTIVE PARTICLE FIELD — MOVE YOUR CURSOR
                </div>
                <ParticleExperiment />
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', opacity: 0.6 }}>
                  Canvas 2D particle system · Cursor-reactive with radial glow
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.15em' }}>
                  // AI TWIN — POWERED BY CLAUDE — ANSWERS AS KRISHNA
                </div>
                <AiTwin />
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', opacity: 0.6 }}>
                  System prompt = Krishna&apos;s resume + projects + bio · Add ANTHROPIC_API_KEY to .env to enable
                </div>
              </div>
            )}

            {activeTab === 'commands' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--acid-green)', letterSpacing: '0.15em' }}>
                  // SECRET TERMINAL — TYPE &quot;help&quot; FOR COMMANDS
                </div>
                <SecretTerminal />
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', opacity: 0.6 }}>
                  Try: whoami · ls skills/ · cat mission · uptime · ping hire · cat .secret
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

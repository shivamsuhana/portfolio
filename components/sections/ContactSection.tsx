'use client';

import { useState, useRef, useEffect } from 'react';
import NoiseBg from '@/components/ui/NoiseBg';
import { OWNER } from '@/lib/portfolio-data';
import { useCursorStore } from '@/lib/store';

// ─── Step definitions ─────────────────────────
type Step = 'name' | 'email' | 'subject' | 'message' | 'confirm' | 'transmitting' | 'done' | 'error';

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const STEP_PROMPTS: Record<Step, string> = {
  name:         'IDENTIFY YOURSELF // Enter your name',
  email:        'SIGNAL COORDINATE // Enter your email',
  subject:      'TRANSMISSION TYPE // What is this about?',
  message:      'FULL MESSAGE // Type your message (Enter to submit)',
  confirm:      'CONFIRM TRANSMISSION? // [Y / N]',
  transmitting: 'ESTABLISHING LINK...',
  done:         'TRANSMISSION COMPLETE',
  error:        'TRANSMISSION FAILED // Try again?',
};

// Fake progress items that animate during send
const TRANSMIT_STEPS = [
  'Encrypting payload...',
  'Finding optimal route...',
  'Pinging void@gateway...',
  'Handshake established ✓',
  'Transmitting message...',
  'Awaiting acknowledgement...',
  'Signal received ✓',
];

export default function ContactSection() {
  const [step, setStep]         = useState<Step>('name');
  const [input, setInput]       = useState('');
  const [form, setForm]         = useState<FormData>({ name: '', email: '', subject: '', message: '' });
  const [log, setLog]           = useState<{ prompt: string; answer: string }[]>([]);
  const [visible, setVisible]   = useState(false);
  const [txLog, setTxLog]       = useState<string[]>([]);
  const [txIdx, setTxIdx]       = useState(0);
  const [cursor, setCursor]     = useState(true);
  const inputRef                = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const logRef                  = useRef<HTMLDivElement>(null);
  const setVariant              = useCursorStore((s) => s.setVariant);

  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  // Blink cursor
  useEffect(() => {
    const id = setInterval(() => setCursor((c) => !c), 530);
    return () => clearInterval(id);
  }, []);

  // Auto-scroll log
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [log, txLog, step]);

  // Focus input when step changes
  useEffect(() => {
    inputRef.current?.focus();
  }, [step]);

  // Animate transmit log
  useEffect(() => {
    if (step !== 'transmitting') return;
    let idx = 0;
    const interval = setInterval(() => {
      setTxLog((prev) => [...prev, TRANSMIT_STEPS[idx]]);
      setTxIdx(idx);
      idx++;
      if (idx >= TRANSMIT_STEPS.length) {
        clearInterval(interval);
        // Actually submit
        submitForm();
      }
    }, 380);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const advance = (value: string) => {
    if (!value.trim()) return;

    const trimmed = value.trim();

    switch (step) {
      case 'name':
        setForm((f) => ({ ...f, name: trimmed }));
        setLog((l) => [...l, { prompt: STEP_PROMPTS.name, answer: trimmed }]);
        setStep('email');
        break;
      case 'email':
        if (!validateEmail(trimmed)) {
          setLog((l) => [...l, { prompt: STEP_PROMPTS.email, answer: `⚠ "${trimmed}" is not a valid email. Try again.` }]);
          break;
        }
        setForm((f) => ({ ...f, email: trimmed }));
        setLog((l) => [...l, { prompt: STEP_PROMPTS.email, answer: trimmed }]);
        setStep('subject');
        break;
      case 'subject':
        setForm((f) => ({ ...f, subject: trimmed }));
        setLog((l) => [...l, { prompt: STEP_PROMPTS.subject, answer: trimmed }]);
        setStep('message');
        break;
      case 'message':
        setForm((f) => ({ ...f, message: trimmed }));
        setLog((l) => [...l, { prompt: STEP_PROMPTS.message, answer: trimmed }]);
        setStep('confirm');
        break;
      case 'confirm':
        if (trimmed.toLowerCase() === 'y' || trimmed.toLowerCase() === 'yes') {
          setLog((l) => [...l, { prompt: STEP_PROMPTS.confirm, answer: 'Y — CONFIRMED' }]);
          setStep('transmitting');
          setTxLog([]);
        } else {
          setLog([]);
          setForm({ name: '', email: '', subject: '', message: '' });
          setStep('name');
        }
        break;
      case 'error':
        if (trimmed.toLowerCase() === 'y' || trimmed.toLowerCase() === 'yes') {
          setLog([]);
          setTxLog([]);
          setForm({ name: '', email: '', subject: '', message: '' });
          setStep('name');
        }
        break;
    }
    setInput('');
  };

  const submitForm = async () => {
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) setStep('done');
      else setStep('error');
    } catch {
      setStep('error');
    }
  };

  const isTextArea = step === 'message';
  const isIdle     = !['transmitting', 'done', 'error'].includes(step);

  return (
    <section
      id="contact-section"
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        background: 'var(--void-black)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '80px 5% 60px',
        overflowY: 'auto',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.5s var(--ease-void)',
      }}
    >
      <NoiseBg opacity={0.02} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '720px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{ width: '40px', height: '1px', background: 'linear-gradient(90deg, transparent, var(--plasma-blue))' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.3em', color: 'var(--plasma-blue)', textTransform: 'uppercase' }}>CONTACT.net</span>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, var(--plasma-blue-20), transparent)' }} />
          {/* Status dot */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: OWNER.available ? 'var(--acid-green)' : 'var(--warning-amber)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: OWNER.available ? 'var(--acid-green)' : 'var(--warning-amber)', boxShadow: OWNER.available ? '0 0 8px rgba(57,255,20,0.7)' : '0 0 8px rgba(255,184,0,0.7)', display: 'inline-block', animation: 'pulseRing 2s ease-out infinite' }} />
            {OWNER.available ? 'ONLINE — OPEN TO WORK' : 'BUSY'}
          </div>
        </div>

        {/* Title */}
        <div style={{ marginBottom: '36px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,52px)', fontWeight: 800, color: 'var(--ghost-white)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '12px' }}>
            Say Hello.
          </h2>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '14px', color: 'var(--ghost-dim)', lineHeight: 1.65 }}>
            Send a message through the void. I respond to everything.
          </p>
        </div>

        {/* Terminal window */}
        <div
          style={{
            background: 'rgba(4,4,12,0.95)',
            border: '1px solid rgba(0,212,255,0.2)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: '0 0 60px rgba(0,212,255,0.08), 0 32px 64px rgba(0,0,0,0.6)',
          }}
        >
          {/* Terminal title bar */}
          <div style={{ background: 'rgba(0,212,255,0.05)', borderBottom: '1px solid rgba(0,212,255,0.12)', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
              <div key={c} style={{ width: '11px', height: '11px', borderRadius: '50%', background: c, opacity: 0.8 }} />
            ))}
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--ghost-dim)', marginLeft: '8px', letterSpacing: '0.1em' }}>
              contact@void-os — bash
            </span>
          </div>

          {/* Log */}
          <div ref={logRef} style={{ padding: '20px 20px 0', minHeight: '160px', maxHeight: '380px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: 1.75 }}>
            {/* Boot text */}
            <div style={{ color: 'var(--ghost-dim)', marginBottom: '8px', opacity: 0.6 }}>
              VOID CONTACT PROTOCOL v2045 — Secure channel open
            </div>

            {/* Completed steps */}
            {log.map((l, i) => (
              <div key={i} style={{ marginBottom: '12px' }}>
                <div style={{ color: 'var(--plasma-blue)', opacity: 0.7, fontSize: '10px', letterSpacing: '0.1em' }}>
                  {l.prompt}
                </div>
                <div style={{ color: 'var(--ghost-white)', paddingLeft: '12px' }}>
                  &gt; {l.answer}
                </div>
              </div>
            ))}

            {/* Transmit log */}
            {step === 'transmitting' && txLog.map((line, i) => (
              <div key={i} style={{ color: i === txLog.length - 1 ? 'var(--plasma-blue)' : 'var(--ghost-dim)', opacity: i === txLog.length - 1 ? 1 : 0.6, marginBottom: '6px', transition: 'color 0.3s' }}>
                {line.includes('✓') ? '✓' : '►'} {line}
              </div>
            ))}

            {/* Done message */}
            {step === 'done' && (
              <div style={{ marginTop: '12px', padding: '16px', background: 'rgba(57,255,20,0.06)', border: '1px solid rgba(57,255,20,0.2)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--acid-green)', fontWeight: 700, marginBottom: '6px' }}>✓ MESSAGE DELIVERED</div>
                <div style={{ color: 'var(--ghost-dim)', fontSize: '12px' }}>
                  Your message is in {OWNER.name}&apos;s void. Expect a response within 24 orbital cycles.
                </div>
              </div>
            )}

            {/* Error */}
            {step === 'error' && (
              <div style={{ marginTop: '12px', padding: '16px', background: 'rgba(255,60,60,0.06)', border: '1px solid rgba(255,60,60,0.2)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: '#FF3C3C', fontWeight: 700, marginBottom: '6px' }}>⚠ TRANSMISSION FAILED</div>
                <div style={{ color: 'var(--ghost-dim)', fontSize: '12px' }}>
                  The void rejected the signal. Retry? [Y/N]
                </div>
              </div>
            )}

            {/* Current prompt */}
            {isIdle && (
              <div style={{ color: 'var(--plasma-blue)', opacity: 0.7, fontSize: '10px', letterSpacing: '0.1em', marginTop: '8px' }}>
                {STEP_PROMPTS[step]}
              </div>
            )}
          </div>

          {/* Input line */}
          {isIdle && (
            <div
              style={{ display: 'flex', alignItems: step === 'message' ? 'flex-start' : 'center', gap: '10px', padding: '12px 20px 20px', borderTop: '1px solid rgba(0,212,255,0.08)', marginTop: '12px' }}
              onClick={() => inputRef.current?.focus()}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--plasma-blue)', flexShrink: 0, paddingTop: step === 'message' ? '2px' : '0' }}>
                ❯
              </span>
              {isTextArea ? (
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={input}
                  onMouseEnter={() => setVariant('text')}
                  onMouseLeave={() => setVariant('default')}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      advance(input);
                    }
                  }}
                  rows={3}
                  placeholder="Type your message... (Ctrl+Enter to send)"
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--ghost-white)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    lineHeight: 1.65,
                    resize: 'none',
                    cursor: 'none',
                  }}
                />
              ) : (
                <input
                  ref={inputRef as React.RefObject<HTMLInputElement>}
                  type={step === 'email' ? 'email' : 'text'}
                  value={input}
                  onMouseEnter={() => setVariant('text')}
                  onMouseLeave={() => setVariant('default')}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') advance(input); }}
                  placeholder="..."
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--ghost-white)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    cursor: 'none',
                  }}
                />
              )}
              {/* Blinking cursor */}
              {cursor && (
                <div
                  aria-hidden
                  style={{
                    width: '8px',
                    height: '15px',
                    background: 'var(--plasma-blue)',
                    opacity: 0.9,
                    flexShrink: 0,
                    alignSelf: 'center',
                  }}
                />
              )}
            </div>
          )}
        </div>

        {/* Alternate reach-out */}
        <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {[
            { label: 'EMAIL', value: OWNER.email, href: `mailto:${OWNER.email}`, color: 'var(--plasma-blue)' },
          ].map(({ label, value, href, color }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setVariant('link')}
              onMouseLeave={() => setVariant('default')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color,
                textDecoration: 'none',
                padding: '10px 16px',
                border: `1px solid ${color}33`,
                borderRadius: 'var(--radius-md)',
                background: `${color}0a`,
                transition: 'background 0.2s, border 0.2s',
                cursor: 'none',
              }}
            >
              <span style={{ opacity: 0.7, fontSize: '10px', letterSpacing: '0.2em' }}>{label}</span>
              <span>{value}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

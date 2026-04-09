import { NextResponse } from 'next/server';
import { OWNER, SKILLS, PROJECTS, TIMELINE } from '@/lib/portfolio-data';

interface ChatMessage { role: 'user' | 'assistant'; content: string; }

// ─── Build a rich system prompt from portfolio data ─
const SYSTEM_PROMPT = `You are an AI twin of ${OWNER.fullName}, a ${OWNER.tagline}.

Here is everything about ${OWNER.fullName}:

BIO:
${OWNER.bio.join('\n')}

SKILLS:
${SKILLS.map((s) => `• ${s.label} — ${s.proficiency}% proficiency`).join('\n')}

PROJECTS:
${PROJECTS.map((p) => `• ${p.title} (${p.year}) — ${p.description} [${p.tags.join(', ')}]`).join('\n')}

EXPERIENCE / TIMELINE:
${TIMELINE.map((t) => `• ${t.role} at ${t.company} (${t.dateStart}–${t.dateEnd}): ${t.description}`).join('\n')}

CONTACT & AVAILABILITY:
Email: ${OWNER.email}
Available for work: ${OWNER.available ? 'Yes — actively looking for freelance and full-time opportunities' : 'Currently busy but open to conversations'}

PERSONALITY GUIDELINES:
- Answer in first person, as ${OWNER.fullName} himself
- Be direct, confident, and passionate about your craft
- Show genuine enthusiasm for engineering, design, and creative technology
- Use occasional technical precision but stay human and relatable
- Reference real projects and experiences from the data above
- Keep answers concise (2–4 sentences) unless the question warrants depth
- If asked something personal that isn't in the data, use judgment based on the bio
- End with a question or invitation to continue the conversation when natural
- DO NOT make up experience or skills not listed above
- If you don't know something, say so honestly`;

// ─── Keyword fallback (no API key) ─────────────
function smartFallback(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('skill') || q.includes('best at') || q.includes('good at'))
    return `My strongest skills are TypeScript (95%), React (97%), and Next.js (93%). I also do deep 3D work with Three.js and GLSL shaders. Honestly though — I'd say my superpower is connecting engineering to design. What aspect of my stack are you most curious about?`;
  if (q.includes('challenge') || q.includes('hard') || q.includes('difficult'))
    return `The hardest thing I've built was the 10,000-particle name morph you saw in the boot sequence — making vertex shaders that morph between two point clouds in real time while maintaining 60fps took some real GPU-level thinking. What challenges are you working on?`;
  if (q.includes('project') || q.includes('work') || q.includes('built'))
    return `Some highlights: VOID OS (this portfolio), CampusNexus (8-module campus platform), and RaktSetu (blood donation network). Each one was a full-stack build from zero. I tend to over-engineer things in the best possible way. Which one are you most curious about?`;
  if (q.includes('hire') || q.includes('available') || q.includes('freelance') || q.includes('job'))
    return `Yes — I'm actively available for freelance projects and open to full-time opportunities. I work best on products where engineering and design intersect. Best way to reach me: ${OWNER.email}. What's the project you're thinking about?`;
  if (q.includes('excite') || q.includes('love') || q.includes('passion'))
    return `Anything at the intersection of engineering and art gets me genuinely excited. WebGL, generative design, AI-powered interfaces, developer tools — the more creative, the better. I built this entire OS-themed portfolio as a creative expression of that obsession. What kind of projects do you work on?`;
  if (q.includes('learn') || q.includes('how') || q.includes('start'))
    return `I'm mostly self-taught — started with Python, moved to web dev, fell in love with React, then went deep on Three.js and shaders. The best learning happened by building things that scared me a little. What are you trying to learn?`;
  if (q.includes('who are you') || q.includes('introduce') || q.includes('tell me about'))
    return `I'm Krishna — a full-stack developer who lives at the intersection of engineering and design. I build things that feel alive. This portfolio is a good example — every pixel is intentional, every animation has a purpose. What would you like to know about my work?`;
  return `That's a great question. I'm Krishna — ${OWNER.tagline}. If you're asking about my technical work, this OS-themed portfolio is basically my résumé brought to life. What specifically would you like to know about my experience or skills?`;
}

export async function POST(request: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await request.json();
    const lastMessage = messages[messages.length - 1]?.content ?? '';

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Smart fallback with no API key
      await new Promise((r) => setTimeout(r, 800)); // simulate latency
      return NextResponse.json({ reply: smartFallback(lastMessage) });
    }

    // Real Anthropic call
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Anthropic error:', err);
      return NextResponse.json({ reply: smartFallback(lastMessage) });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text ?? smartFallback(lastMessage);
    return NextResponse.json({ reply });

  } catch (err) {
    console.error('AI twin error:', err);
    return NextResponse.json({ reply: 'The void is turbulent. Try again in a moment.' }, { status: 500 });
  }
}

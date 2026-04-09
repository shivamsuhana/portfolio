// ─────────────────────────────────────────────
//  VOID OS — Portfolio Content
//  Replace all placeholder values with your real data.
// ─────────────────────────────────────────────

export const OWNER = {
  name:       'KRISHNA',
  fullName:   'Krishna',
  tagline:    'Full Stack Developer & Creative Engineer',
  sub:        'Building things that feel alive.',
  bio: [
    "I'm a full-stack developer who lives at the intersection of engineering and design. I believe software should be an experience — something that sparks curiosity, demands attention, and stays in memory long after the tab is closed.",
    "From crafting GPU-level WebGL shaders to architecting distributed backend systems, I operate at every layer of the stack. My tools are TypeScript, React, Node.js, Python, Three.js — but the real tool is obsession with the craft.",
    "I don't build products. I build small, working pieces of the future.",
  ],
  location:   'India',
  email:      'shivamsuhana649@gmail.com',
  cvUrl:      '/krishna-cv.pdf', // Replace with real CV URL
  available:  true,              // Controls the status dot in CONTACT.net
};

// ── Locations (for the globe) ─────────────────
export const LOCATIONS = [
  { lat: 20.5937,  lng: 78.9629,  name: 'India',        type: 'home' as const },
  { lat: 37.7749,  lng: -122.4194, name: 'San Francisco', type: 'work' as const },
  { lat: 51.5074,  lng: -0.1278,  name: 'London',        type: 'work' as const },
  { lat: 1.3521,   lng: 103.8198, name: 'Singapore',     type: 'work' as const },
];

// ── Skills (for the neural graph) ────────────
export interface Skill {
  id:          string;
  label:       string;
  proficiency: number; // 0–100
  category:    'frontend' | 'backend' | 'language' | 'database' | 'devops' | 'ai' | '3d';
  connected:   string[]; // IDs of related skills
}

export const SKILLS: Skill[] = [
  // Languages
  { id: 'ts',      label: 'TypeScript',   proficiency: 95, category: 'language',  connected: ['react', 'nextjs', 'nodejs', 'graphql'] },
  { id: 'python',  label: 'Python',       proficiency: 87, category: 'language',  connected: ['ai', 'postgresql'] },
  { id: 'glsl',    label: 'GLSL',         proficiency: 78, category: 'language',  connected: ['threejs', 'webgl'] },
  // Frontend
  { id: 'react',   label: 'React',        proficiency: 97, category: 'frontend',  connected: ['ts', 'nextjs', 'framer', 'threejs'] },
  { id: 'nextjs',  label: 'Next.js',      proficiency: 93, category: 'frontend',  connected: ['react', 'ts', 'vercel'] },
  { id: 'threejs', label: 'Three.js',     proficiency: 85, category: '3d',        connected: ['glsl', 'react', 'webgl'] },
  { id: 'webgl',   label: 'WebGL',        proficiency: 79, category: '3d',        connected: ['glsl', 'threejs'] },
  { id: 'framer',  label: 'Framer Motion',proficiency: 90, category: 'frontend',  connected: ['react', 'gsap'] },
  { id: 'gsap',    label: 'GSAP',         proficiency: 88, category: 'frontend',  connected: ['framer', 'react'] },
  { id: 'd3',      label: 'D3.js',        proficiency: 82, category: 'frontend',  connected: ['ts', 'react'] },
  // Backend
  { id: 'nodejs',  label: 'Node.js',      proficiency: 91, category: 'backend',   connected: ['ts', 'postgresql', 'graphql', 'docker'] },
  { id: 'graphql', label: 'GraphQL',      proficiency: 84, category: 'backend',   connected: ['nodejs', 'ts', 'postgresql'] },
  // Database
  { id: 'postgresql', label: 'PostgreSQL',proficiency: 85, category: 'database',  connected: ['nodejs', 'python', 'graphql'] },
  { id: 'redis',   label: 'Redis',        proficiency: 78, category: 'database',  connected: ['nodejs', 'docker'] },
  // DevOps
  { id: 'docker',  label: 'Docker',       proficiency: 82, category: 'devops',    connected: ['nodejs', 'vercel', 'redis'] },
  { id: 'vercel',  label: 'Vercel',       proficiency: 95, category: 'devops',    connected: ['nextjs', 'docker'] },
  // AI
  { id: 'ai',      label: 'AI / LLMs',    proficiency: 80, category: 'ai',        connected: ['python', 'ts', 'nodejs'] },
];

// ── Projects (for WORK.db) ────────────────────
export interface Project {
  id:          string;
  title:       string;
  description: string;
  tags:        string[];
  url?:        string;
  github?:     string;
  image?:      string;
  year:        number;
  featured:    boolean;
}

export const PROJECTS: Project[] = [
  {
    id: 'void-os-portfolio',
    title: 'VOID OS Portfolio',
    description: 'A portfolio that feels like booting into an alien operating system from 2045. 10k particle morphs, GLSL shaders, AI twin.',
    tags: ['Next.js', 'Three.js', 'GLSL', 'WebGL', 'TypeScript'],
    year: 2025,
    featured: true,
  },
  {
    id: 'campusnexus',
    title: 'CampusNexus',
    description: 'A comprehensive campus management platform with 8 modules — attendance, resources, marketplace, grievances, and more.',
    tags: ['React', 'Node.js', 'PostgreSQL', 'PHP'],
    year: 2025,
    featured: true,
  },
  {
    id: 'raktsetu',
    title: 'RaktSetu',
    description: 'Blood donation platform connecting donors with recipients in real time. Built for scale and accessibility.',
    tags: ['PHP', 'MySQL', 'JavaScript'],
    year: 2024,
    featured: true,
  },
  {
    id: 'neural-canvas',
    title: 'Neural Canvas',
    description: 'WebGL-powered generative art playground driven by AI. Real-time GLSL shader generation from text prompts.',
    tags: ['WebGL', 'GLSL', 'Claude API', 'TypeScript'],
    year: 2025,
    featured: false,
  },
];

// ── Timeline / Experience ─────────────────────
export interface TimelineEntry {
  id:          string;
  company:     string;
  role:        string;
  dateStart:   string;
  dateEnd:     string;
  description: string;
  tags:        string[];
  milestone?:  boolean; // triggers particle burst
  logoColor:   string;
}

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'freelance-2025',
    company: 'Independent',
    role: 'Freelance Full Stack Developer',
    dateStart: '2025',
    dateEnd: 'Present',
    description: 'Building high-impact web applications and creative developer projects for clients globally. Specializing in Next.js, Three.js, and AI-powered interfaces.',
    tags: ['Next.js', 'Three.js', 'TypeScript', 'Claude API'],
    milestone: true,
    logoColor: '#00D4FF',
  },
  {
    id: 'campusnexus-2025',
    company: 'CampusNexus',
    role: 'Lead Developer',
    dateStart: '2024',
    dateEnd: '2025',
    description: 'Architected and built a full-stack campus management ecosystem with 8 interconnected modules, role-based auth, and a custom glassmorphism design system.',
    tags: ['React', 'PHP', 'MySQL', 'UI/UX'],
    milestone: false,
    logoColor: '#7B2FFF',
  },
  {
    id: 'raktsetu-2024',
    company: 'RaktSetu',
    role: 'Full Stack Developer',
    dateStart: '2024',
    dateEnd: '2024',
    description: 'Built a blood donation platform from scratch — real-time donor matching, location-based search, and admin dashboard.',
    tags: ['PHP', 'MySQL', 'JavaScript'],
    milestone: false,
    logoColor: '#FF3C3C',
  },
  {
    id: 'student-2022',
    company: 'University',
    role: 'CS Student & Builder',
    dateStart: '2022',
    dateEnd: '2024',
    description: 'Started the journey. Built dozens of projects. Fell in love with the intersection of engineering and art.',
    tags: ['Python', 'Web Dev', 'DSA'],
    milestone: true,
    logoColor: '#FFB800',
  },
];

import type { Metadata } from 'next';
import { Syne, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import MagneticCursor from '@/components/ui/MagneticCursor';
import NoiseBg from '@/components/ui/NoiseBg';
import GlobalProviders from '@/components/global/GlobalProviders';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['300', '400', '500', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VOID OS — Krishna | Full Stack Developer & Creative Engineer',
  description: 'Krishna\'s portfolio — a full OS experience from 2045. Particle morphs, GLSL shaders, AI twin, and 6 interactive app sections. Dark, alive, and unforgettable.',
  keywords: ['portfolio', 'full stack developer', 'creative developer', 'Three.js', 'React', 'Next.js', 'VOID OS', 'WebGL', 'GLSL', 'TypeScript'],
  authors: [{ name: 'Krishna' }],
  robots: { index: true, follow: true },
  openGraph: {
    title: 'VOID OS — Krishna | Full Stack Developer',
    description: 'Boot into the portfolio. Every section is an app. The machine is alive.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VOID OS — Krishna | Full Stack Developer',
    description: 'Boot into the portfolio. Every section is an app.',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#030306',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${jetbrainsMono.variable}`}
      style={{
        ['--font-display' as string]: 'var(--font-syne), sans-serif',
        ['--font-mono' as string]:    'var(--font-jetbrains), monospace',
      }}
    >
      <body style={{ background: 'var(--void-black)', overflowX: 'hidden' }}>
        {/* Global animated noise grain */}
        <NoiseBg fixed opacity={0.025} />

        {/* Custom magnetic cursor */}
        <div className="cursor-wrapper" suppressHydrationWarning>
          <MagneticCursor />
        </div>

        {/* Global systems — easter eggs + sound (client-only) */}
        <GlobalProviders />

        {children}
      </body>
    </html>
  );
}

'use client';

import dynamic from 'next/dynamic';

const EasterEggSystem = dynamic(() => import('./EasterEggSystem'), { ssr: false });
const SoundManager    = dynamic(() => import('./SoundManager'),    { ssr: false });

export default function GlobalProviders() {
  return (
    <>
      <EasterEggSystem />
      <SoundManager />
    </>
  );
}

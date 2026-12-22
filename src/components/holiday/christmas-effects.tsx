'use client';

import { useEffect, useState } from 'react';
import { isChristmasSeason } from '@/components/holiday/christmas-season';
import { Snowfall } from '@/components/holiday/snowfall';
import { ChristmasTree } from '@/components/holiday/christmas-tree';

/**
 * Seasonal decorations for the public pages: falling snow that starts on its
 * own, and a Christmas tree with presents in the bottom-right corner on wide
 * screens. Shows only from 1 December to 6 January, so it switches itself
 * off. Visitors who ask their device for reduced motion get the tree without
 * falling snow. Everything is decided after the page loads in the browser, so
 * the server's HTML and every page's content stay exactly as they are.
 */
export function ChristmasEffects() {
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (!isChristmasSeason(new Date())) return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);
    setIsVisible(true);
    const onMotionChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    motionQuery.addEventListener('change', onMotionChange);
    return () => motionQuery.removeEventListener('change', onMotionChange);
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {prefersReducedMotion ? null : <Snowfall />}
      {/* Wide screens only: the corner is empty there, and on a phone a tree would cover content. */}
      <ChristmasTree className="fixed bottom-0 right-4 z-30 hidden h-44 w-36 xl:block" />
    </>
  );
}

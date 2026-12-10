'use client';

import { useRef } from 'react';

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'motion/react';

import { MARQUEE_ITEMS } from '@/data/portfolio';

/** One full loop (the track moves -50%, i.e. one copy of the items) takes this long at rest. */
const LOOP_SECONDS = 42;
/** Fast scrolling can push the strip to at most this multiple of its resting speed. */
const MAX_BOOST = 4;

export function Marquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const reduce = useReducedMotion();
  const paused = useRef(false);

  const offset = useMotionValue(0);
  const x = useTransform(offset, v => `${wrap(-50, 0, v)}%`);

  // Scroll speed, smoothed, nudges the strip along with the reader.
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 300,
  });
  const boost = useTransform(
    velocity,
    [-2000, 0, 2000],
    [MAX_BOOST, 0, MAX_BOOST],
    {
      clamp: true,
    }
  );

  useAnimationFrame((_, delta) => {
    if (reduce || paused.current) return;
    const step = (50 / LOOP_SECONDS) * (delta / 1000);
    offset.set(offset.get() - step * (1 + boost.get()));
  });

  return (
    <div
      className="border-rule bg-paper-deep w-full min-w-0 overflow-hidden border-y py-6"
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
    >
      <motion.div
        className="font-heading tracking-display-tight flex w-max items-center gap-10 font-bold whitespace-nowrap"
        style={{ fontSize: 'clamp(24px, 3vw, 40px)', x }}
        aria-hidden
      >
        {doubled.map((item, i) => (
          <span key={i} className="flex shrink-0 items-center gap-10">
            <span className="text-ink">{item}</span>
            <span className="text-accent">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

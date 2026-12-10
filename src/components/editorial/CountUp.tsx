'use client';

import { useEffect, useRef } from 'react';

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

/**
 * Renders a metric like "40%" or "15+" and counts it up from zero the first
 * time it scrolls into view. The server HTML holds the real figure, so it is
 * correct without JS, and anything already on screen at load is left as-is
 * (same rule as RevealObserver) so the first paint never flickers.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const match = /^(\d+)(.*)$/.exec(value);
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : '';

  const count = useMotionValue(target);
  const text = useTransform(count, v => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    const el = ref.current;
    if (!el || !match || reduce) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;

    count.set(0);
    let stop: (() => void) | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        stop = animate(count, target, {
          duration: 1.4,
          ease: [0.22, 1, 0.36, 1],
        }).stop;
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop?.();
      count.set(target);
    };
    // `match` is derived from `value`; re-running on `value` covers it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce, target, count]);

  if (!match) return <>{value}</>;

  return (
    <>
      <span className="sr-only">{value}</span>
      <motion.span ref={ref} aria-hidden>
        {text}
      </motion.span>
    </>
  );
}

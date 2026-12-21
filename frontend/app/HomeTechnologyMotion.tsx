'use client';

import React, { useEffect, useRef, useState } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// Keep decorative video work offscreen, and respect the user's motion preference.
function useVisibleVideo(
  videoRef: React.RefObject<HTMLVideoElement>,
  sceneRef: React.RefObject<HTMLElement>,
  waitForHero = false,
) {
  useEffect(() => {
    const video = videoRef.current;
    const scene = sceneRef.current;
    if (!video || !scene) return;

    const motion = window.matchMedia(REDUCED_MOTION);
    let sceneVisible = typeof IntersectionObserver === 'undefined';
    const heroes = waitForHero
      ? Array.from(document.querySelectorAll<HTMLElement>('.glass-home .glass-hero'))
      : [];
    const visibleHeroes = new Set(heroes.filter((hero) => {
      const rect = hero.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    }));

    const sync = () => {
      if (motion.matches || document.hidden || !sceneVisible || visibleHeroes.size > 0) {
        video.pause();
        return;
      }
      // Prevent a rejected autoplay promise from becoming an unhandled error.
      void video.play().catch(() => {});
    };

    let sceneObserver: IntersectionObserver | undefined;
    let heroObserver: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      sceneObserver = new IntersectionObserver(([entry]) => {
        sceneVisible = entry.isIntersecting;
        sync();
      });
      sceneObserver.observe(scene);

      if (heroes.length) {
        heroObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) visibleHeroes.add(entry.target as HTMLElement);
            else visibleHeroes.delete(entry.target as HTMLElement);
          });
          sync();
        });
        heroes.forEach((hero) => heroObserver?.observe(hero));
      }
    } else {
      visibleHeroes.clear();
    }
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      sceneObserver?.disconnect();
      heroObserver?.disconnect();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [videoRef, sceneRef, waitForHero]);
}

export function HomeTechnologyBackdrop() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useVisibleVideo(videoRef, sceneRef, true);

  return (
    <div className="home-tech-backdrop" aria-hidden="true">
      <div className="home-tech-scene" ref={sceneRef}>
        <div className="home-tech-grid" />
        <div className="home-tech-neural">
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            poster="/banners/ai-neural-poster.jpg"
            tabIndex={-1}
          >
            <source src="/banners/ai-neural-ambient.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="home-tech-traces" />
      </div>
    </div>
  );
}

type Signal = {
  id: number;
  x: number;
  y: number;
  chipX: number;
  chipY: number;
  length: number;
  angle: number;
};

export function InteractiveProcessor() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sequence = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [signal, setSignal] = useState<Signal | null>(null);
  useVisibleVideo(videoRef, sceneRef);

  // One scroll listener, one scheduled frame, no state updates on scroll.
  useEffect(() => {
    const scene = sceneRef.current;
    const hero = scene?.closest<HTMLElement>('.glass-hero-inner');
    if (!scene || !hero) return;

    const motion = window.matchMedia(REDUCED_MOTION);
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      const progress = motion.matches ? 0 : Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      const slide = Math.min(84, rect.height * .16);
      scene.style.setProperty('--hero-slide', `${(-progress * slide).toFixed(2)}px`);
      scene.style.setProperty('--hero-drift', `${(progress * 22).toFixed(2)}px`);
      scene.style.setProperty('--hero-scale', (1 - progress * .045).toFixed(3));
      scene.style.setProperty('--hero-opacity', (1 - progress * .72).toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    motion.addEventListener('change', schedule);
    update();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const sendSignal = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    // Keyboard activation generates the signal at a visible point on the artwork.
    const x = event.detail === 0 ? .78 : clamp((event.clientX - rect.left) / rect.width);
    const y = event.detail === 0 ? .4 : clamp((event.clientY - rect.top) / rect.height);
    const width = button.clientWidth;
    const height = button.clientHeight;
    const mediaWidth = videoRef.current?.videoWidth || 1280;
    const mediaHeight = videoRef.current?.videoHeight || 720;

    // The processor is at (50%, 52%) of the supplied video. Account for cover-cropping.
    const coverScale = Math.max(width / mediaWidth, height / mediaHeight);
    const chipX = .5;
    const chipY = clamp((height / 2 + mediaHeight * .02 * coverScale) / height);
    const dx = (chipX - x) * width;
    const dy = (chipY - y) * height;

    if (timer.current) clearTimeout(timer.current);
    setSignal({
      id: ++sequence.current,
      x: x * 100,
      y: y * 100,
      chipX: chipX * 100,
      chipY: chipY * 100,
      length: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx) * 180 / Math.PI,
    });
    timer.current = setTimeout(() => setSignal(null), 900);
  };

  return (
    <div className="ai-hero-visual ai-hero-interactive" ref={sceneRef}>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        poster="/banners/ai-processor-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/banners/ai-processor-loop.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        className="ai-signal-target"
        aria-label="Send a light signal to the AI processor"
        onClick={sendSignal}
      >
        {signal && (
          <span
            key={signal.id}
            className="ai-signal-effect"
            aria-hidden="true"
            style={{
              '--signal-x': `${signal.x}%`,
              '--signal-y': `${signal.y}%`,
              '--chip-x': `${signal.chipX}%`,
              '--chip-y': `${signal.chipY}%`,
              '--signal-length': `${signal.length}px`,
              '--signal-angle': `${signal.angle}deg`,
            } as React.CSSProperties}
          >
            <span className="ai-signal-origin" />
            <span className="ai-signal-beam"><span /></span>
            <span className="ai-signal-arrival" />
          </span>
        )}
      </button>
    </div>
  );
}

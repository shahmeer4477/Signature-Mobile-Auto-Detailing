import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface ChristmasIntroLoaderProps {
  onComplete: () => void;
}

interface IntroFlake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  sway: string;
  blur: string;
}

interface IntroSparkle {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Full-screen luxury Christmas intro/loading overlay.
 * - Tracks real document, font, and hero asset readiness (no artificial blocking wait).
 * - Includes a safety timeout so visitors can never get stuck on the loading screen.
 * - Respects prefers-reduced-motion accessibility preferences.
 * - Smoothly fades out once ready, then notifies parent to trigger the existing Christmas Special popup.
 */
export const ChristmasIntroLoader: React.FC<ChristmasIntroLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const snowflakes = useMemo<IntroFlake[]>(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const r1 = seeded(i + 5);
      const r2 = seeded(i + 41);
      const r3 = seeded(i + 79);
      const r4 = seeded(i + 113);
      const r5 = seeded(i + 163);
      const depth = r2;
      return {
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        size: Math.round((1.8 + depth * 3.8) * 10) / 10,
        duration: `${(7 + (1 - depth) * 6.5).toFixed(2)}s`,
        delay: `${(-r3 * 12).toFixed(2)}s`,
        opacity: Number((0.22 + depth * 0.5).toFixed(2)),
        sway: `${Math.round((r4 - 0.5) * 32)}px`,
        blur: r5 > 0.7 ? 'blur(1px)' : 'none',
      };
    });
  }, []);

  const sparkles = useMemo<IntroSparkle[]>(
    () => [
      { id: 1, top: '14%', left: '16%', size: 12, duration: '3.6s', delay: '0.1s' },
      { id: 2, top: '22%', left: '34%', size: 10, duration: '4.4s', delay: '1.2s' },
      { id: 3, top: '12%', left: '52%', size: 14, duration: '3.9s', delay: '0.5s' },
      { id: 4, top: '20%', left: '72%', size: 11, duration: '4.6s', delay: '1.8s' },
      { id: 5, top: '15%', left: '86%', size: 13, duration: '4.1s', delay: '0.9s' },
      { id: 6, top: '34%', left: '10%', size: 9, duration: '5.0s', delay: '2.1s' },
      { id: 7, top: '36%', left: '88%', size: 10, duration: '4.3s', delay: '1.4s' },
      { id: 8, top: '64%', left: '22%', size: 9, duration: '4.8s', delay: '0.7s' },
      { id: 9, top: '68%', left: '78%', size: 11, duration: '4.2s', delay: '2.3s' },
    ],
    []
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let rafId: number | null = null;
    let finishTimer: number | null = null;
    let unmountTimer: number | null = null;
    let safetyTimer: number | null = null;

    // Real readiness tracking
    let targetProgress = document.readyState === 'complete' ? 50 : 22;
    let currentProgress = 0;
    let isWindowLoaded = document.readyState === 'complete';
    let isFontsReady = false;
    let isHeroReady = false;
    let hasTriggeredFinish = false;

    const updateTarget = () => {
      if (hasTriggeredFinish) return;
      let next = 18;
      if (document.readyState === 'interactive') next += 16;
      if (isWindowLoaded) next += 28;
      if (isFontsReady) next += 24;
      if (isHeroReady) next += 30;
      targetProgress = Math.min(100, next);
      if (isWindowLoaded && isFontsReady && isHeroReady) {
        targetProgress = 100;
      }
    };

    const startExit = () => {
      if (cancelled || hasTriggeredFinish) return;
      hasTriggeredFinish = true;
      targetProgress = 100;
    };

    // 1. Track window load
    const handleLoad = () => {
      isWindowLoaded = true;
      updateTarget();
    };
    if (!isWindowLoaded) {
      window.addEventListener('load', handleLoad, { once: true });
    }

    // 2. Track web fonts ready (Cinzel + Plus Jakarta Sans)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (cancelled) return;
          isFontsReady = true;
          updateTarget();
        })
        .catch(() => {
          isFontsReady = true;
          updateTarget();
        });
    } else {
      isFontsReady = true;
    }

    // 3. Preload & verify essential hero background image
    const heroImg = new Image();
    heroImg.onload = () => {
      if (cancelled) return;
      isHeroReady = true;
      updateTarget();
    };
    heroImg.onerror = () => {
      if (cancelled) return;
      isHeroReady = true;
      updateTarget();
    };
    heroImg.src = SITE_CONFIG.IMAGES.hero;

    // 4. Safety failsafe so visitors are never stuck even on slow/offline networks
    safetyTimer = window.setTimeout(() => {
      isWindowLoaded = true;
      isFontsReady = true;
      isHeroReady = true;
      startExit();
    }, 3800);

    updateTarget();

    // Smooth visual interpolation toward real readiness target
    let lastTime = performance.now();
    const minVisualSpeed = prefersReducedMotion ? 160 : 52; // %/s cap for smooth non-jerky count

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const diff = targetProgress - currentProgress;
      if (diff > 0) {
        const step = Math.min(diff, Math.max(diff * 4.5, minVisualSpeed * 0.45) * dt, minVisualSpeed * dt);
        currentProgress = Math.min(100, currentProgress + step);
        setProgress(Math.round(currentProgress));
      }

      if (currentProgress >= 100 && targetProgress >= 100) {
        if (safetyTimer !== null) window.clearTimeout(safetyTimer);
        finishTimer = window.setTimeout(() => {
          if (cancelled) return;
          setIsFadingOut(true);
          unmountTimer = window.setTimeout(() => {
            if (cancelled) return;
            onCompleteRef.current();
          }, prefersReducedMotion ? 120 : 620);
        }, prefersReducedMotion ? 80 : 180);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.removeEventListener('load', handleLoad);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (finishTimer !== null) window.clearTimeout(finishTimer);
      if (unmountTimer !== null) window.clearTimeout(unmountTimer);
      if (safetyTimer !== null) window.clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Signature Mobile Auto Detailing"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#05100C] transition-all duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isFadingOut ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Layered Luxury Dark Emerald Night Sky Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 34%, #0E2B21 0%, #071611 52%, #030A07 100%)',
        }}
      />

      {/* Soft Glowing Champagne Moon Halo */}
      <div
        className="absolute top-[12%] sm:top-[14%] left-1/2 -translate-x-1/2 w-[260px] h-[260px] sm:w-[360px] sm:h-[360px] rounded-full pointer-events-none xmas-moon-glow"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle, rgba(247,233,196,0.18) 0%, rgba(223,190,130,0.09) 34%, rgba(212,175,55,0.02) 62%, transparent 75%)',
        }}
      />

      {/* Falling Snowflakes Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="xmas-snowflake"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                backgroundColor: 'rgba(255, 252, 245, 0.82)',
                boxShadow: '0 0 6px rgba(247, 233, 196, 0.35)',
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                filter: flake.blur,
                '--flake-opacity': String(flake.opacity),
                '--flake-sway': flake.sway,
                '--flake-fall-mid': '52vh',
                '--flake-fall-end': '106vh',
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle Golden Christmas Sparkles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {sparkles.map((spark) => (
          <svg
            key={spark.id}
            viewBox="0 0 24 24"
            className="xmas-sparkle"
            style={{
              top: spark.top,
              left: spark.left,
              width: `${spark.size}px`,
              height: `${spark.size}px`,
              animationDuration: spark.duration,
              animationDelay: spark.delay,
            }}
          >
            <path
              d="M12 0L13.8 10.2L24 12L13.8 13.8L12 24L10.2 13.8L0 12L10.2 10.2L12 0Z"
              fill="rgba(247, 233, 196, 0.85)"
            />
          </svg>
        ))}
      </div>

      {/* Delicate Framing Gold Hairline Borders */}
      <div
        className="absolute inset-3 sm:inset-5 border border-[#DFBE82]/14 pointer-events-none rounded-[1px]"
        aria-hidden="true"
      />

      {/* Animated Santa Claus & Reindeer Sleigh Gliding Across Upper Sky */}
      <div
        className="absolute top-[15%] sm:top-[17%] left-0 right-0 h-[110px] sm:h-[135px] flex items-center justify-center pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="xmas-sleigh-track flex items-center">
          <div className="xmas-sleigh-bob flex items-center">
            <svg
              viewBox="0 0 540 120"
              className="w-[310px] sm:w-[440px] md:w-[500px] h-auto drop-shadow-[0_0_14px_rgba(223,190,130,0.45)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="xmasGoldFoil" x1="0" y1="0" x2="540" y2="120" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#B89228" />
                  <stop offset="38%" stopColor="#DFBE82" />
                  <stop offset="72%" stopColor="#F7E9C4" />
                  <stop offset="100%" stopColor="#D4AF37" />
                </linearGradient>
                <linearGradient id="xmasStardustTrail" x1="0" y1="68" x2="155" y2="68" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#DFBE82" stopOpacity="0" />
                  <stop offset="65%" stopColor="#DFBE82" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F7E9C4" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {/* Graceful Luminous Stardust Trail Behind Runners */}
              <path
                d="M8 76 C48 80, 96 76, 150 68"
                stroke="url(#xmasStardustTrail)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M28 84 C70 86, 112 83, 152 76"
                stroke="url(#xmasStardustTrail)"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <circle cx="58" cy="70" r="1.4" fill="#F7E9C4" opacity="0.7" />
              <circle cx="88" cy="83" r="1.1" fill="#DFBE82" opacity="0.8" />
              <circle cx="112" cy="64" r="1.6" fill="#F7E9C4" opacity="0.85" />
              <circle cx="132" cy="80" r="1.2" fill="#DFBE82" opacity="0.75" />

              {/* Golden Reins Connecting Santa to Reindeer Team */}
              <path
                d="M226 48 C252 60, 276 58, 304 51 C330 46, 355 51, 386 46 C418 42, 444 43, 474 42"
                stroke="url(#xmasGoldFoil)"
                strokeWidth="1.2"
                opacity="0.85"
              />
              <path
                d="M226 51 C258 66, 286 63, 314 55 C342 50, 368 55, 396 50 C426 46, 452 47, 480 46"
                stroke="url(#xmasGoldFoil)"
                strokeWidth="0.9"
                opacity="0.6"
              />

              {/* Ornate Sleigh & Gift Silhouette */}
              <g fill="url(#xmasGoldFoil)">
                {/* Runners */}
                <path d="M148 79 C168 83, 212 83, 232 76 C241 72, 246 66, 243 62 C240 59, 236 62, 237 65 C239 70, 232 74, 224 76 C204 80, 168 80, 149 76 Z" />
                <rect x="166" y="70" width="2.4" height="9" rx="1" />
                <rect x="206" y="70" width="2.4" height="8" rx="1" />
                {/* Sleigh body */}
                <path d="M150 56 C149 48, 154 44, 160 45 C163 46, 163 51, 166 55 C171 61, 188 62, 198 59 C205 57, 210 53, 218 53 C224 53, 228 57, 229 63 C231 60, 235 58, 239 60 C235 66, 228 71, 216 72 L168 72 C156 72, 151 64, 150 56 Z" />
                {/* Subtle gift sack tucked behind Santa */}
                <path d="M167 52 C164 44, 167 34, 174 33 C179 32, 183 36, 186 38 C189 41, 190 48, 188 56 L168 56 Z" />
                {/* Santa Claus seated silhouette */}
                <path d="M194 58 C193 48, 197 41, 204 39 C209 38, 214 40, 217 44 L227 47 C229 48, 229 50, 227 51 L217 50 L215 57 Z" />
                {/* Santa head & classic curved hat */}
                <circle cx="207" cy="34" r="5" />
                <path d="M202 32 C202 25, 195 23, 189 26 C188 26.5, 188 27.5, 189 28 C193 27, 196 29, 199 32 L212 31 C211 26, 205 24, 202 32 Z" />
                <circle cx="187.5" cy="27.5" r="2" />
              </g>

              {/* Reindeer 1 (Rear) */}
              <g transform="translate(274, 22)" fill="url(#xmasGoldFoil)">
                <path d="M12 35 C18 32, 27 32, 34 34 C38 35, 42 32, 44 26 L47 18 C48 16, 51 15, 55 16 L58 17 C59 18, 58 20, 56 20 L51 20 L48 30 C46 36, 40 40, 31 41 L20 42 C14 42, 10 39, 8 36 L6 33 L9 32 Z" />
                {/* Antlers */}
                <path d="M47 16 L45 8 M45 11 L41 8 M49 16 L51 7 M51 11 L55 8" stroke="url(#xmasGoldFoil)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                {/* Dynamic galloping legs */}
                <path d="M16 40 L9 50 L6 53" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M21 41 L17 51 L19 55" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <path d="M36 39 L44 47 L49 46" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M40 37 L48 41 L54 44" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
              </g>

              {/* Reindeer 2 (Middle) */}
              <g transform="translate(348, 17)" fill="url(#xmasGoldFoil)">
                <path d="M12 35 C18 32, 27 32, 34 34 C38 35, 42 32, 44 26 L47 18 C48 16, 51 15, 55 16 L58 17 C59 18, 58 20, 56 20 L51 20 L48 30 C46 36, 40 40, 31 41 L20 42 C14 42, 10 39, 8 36 L6 33 L9 32 Z" />
                <path d="M47 16 L45 8 M45 11 L41 8 M49 16 L51 7 M51 11 L55 8" stroke="url(#xmasGoldFoil)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                <path d="M16 40 L8 49 L4 51" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M21 41 L15 51 L18 56" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <path d="M36 39 L45 46 L51 43" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M40 37 L49 41 L56 42" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
              </g>

              {/* Reindeer 3 (Lead) */}
              <g transform="translate(424, 12)" fill="url(#xmasGoldFoil)">
                <path d="M12 35 C18 32, 27 32, 34 34 C38 35, 42 32, 44 26 L47 18 C48 16, 51 15, 55 16 L58 17 C59 18, 58 20, 56 20 L51 20 L48 30 C46 36, 40 40, 31 41 L20 42 C14 42, 10 39, 8 36 L6 33 L9 32 Z" />
                <path d="M47 16 L45 7 M45 10 L40 7 M49 16 L51 6 M51 10 L56 7" stroke="url(#xmasGoldFoil)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                <path d="M16 40 L9 50 L6 53" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M21 41 L17 52 L20 56" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                <path d="M36 39 L46 45 L52 41" stroke="url(#xmasGoldFoil)" strokeWidth="2.3" strokeLinecap="round" fill="none" />
                <path d="M40 37 L50 39 L57 39" stroke="url(#xmasGoldFoil)" strokeWidth="2.1" strokeLinecap="round" fill="none" />
                {/* Soft subtle warm nose glow on lead reindeer */}
                <circle cx="58.5" cy="18" r="2.2" fill="#F7E9C4" opacity="0.95" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Central Luxury Brand Title & Smooth Loading Progress */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 mt-14 sm:mt-16 max-w-lg w-full">
        {/* Subtle Champagne Divider Ornament Above Name */}
        <div className="flex items-center justify-center gap-3 mb-5 xmas-intro-brand" aria-hidden="true">
          <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#DFBE82]/60" />
          <svg viewBox="0 0 16 16" className="w-3 h-3 text-[#DFBE82]" fill="currentColor">
            <path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" />
          </svg>
          <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#DFBE82]/60" />
        </div>

        {/* Exact Brand Lockup */}
        <h1 className="xmas-intro-brand flex flex-col items-center">
          <span className="font-['Cinzel','Cormorant_Garamond',serif] text-3xl sm:text-5xl font-bold tracking-[0.22em] text-gold-gradient leading-none pl-[0.22em]">
            SIGNATURE
          </span>
          <span className="font-['Cinzel','Cormorant_Garamond',serif] text-[11px] sm:text-[13px] font-semibold tracking-[0.34em] text-[#FBF9F5]/90 mt-3 pl-[0.34em]">
            MOBILE AUTO DETAILING
          </span>
        </h1>

        {/* Status Subtitle */}
        <p className="xmas-intro-sub text-xs sm:text-sm text-[#B8C4BC] font-normal tracking-[0.08em] mt-5 mb-8">
          Preparing Your Premium Experience...
        </p>

        {/* Smooth Luxury Loading Progress Bar + Percentage */}
        <div className="w-full max-w-[260px] sm:max-w-[300px] xmas-intro-sub">
          <div
            className="relative h-[2px] w-full bg-[#16362C] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full w-full origin-left bg-gradient-to-r from-[#B88F24] via-[#DFBE82] to-[#F7E9C4] shadow-[0_0_12px_rgba(223,190,130,0.65)] transition-transform duration-100 ease-out"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, progress / 100))})` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-center">
            <span className="font-['Cinzel',serif] text-xs sm:text-[13px] font-semibold tracking-[0.22em] text-[#DFBE82] tabular-nums pl-[0.22em]">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

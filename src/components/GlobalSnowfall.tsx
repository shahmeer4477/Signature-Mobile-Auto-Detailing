import React, { useEffect, useRef } from 'react';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmplitude: number;
  swayFrequency: number;
  swayPhase: number;
  opacity: number;
  softness: number;
}

/**
 * Lightweight, continuous global snowfall overlay rendered on a single canvas.
 * - Uses pointer-events-none so interactions are never blocked.
 * - Scales flake density to viewport size for smooth 60fps scrolling on all devices.
 * - Respects prefers-reduced-motion and pauses automatically when the tab is hidden.
 */
export const GlobalSnowfall: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrameId: number | null = null;
    let resizeTimeoutId: number | null = null;
    let lastTime = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Snowflake[] = [];
    let isRunning = false;

    const computeFlakeCount = (w: number) => {
      if (w < 640) return 42; // Mobile: airy & ultra-lightweight
      if (w < 1024) return 68; // Tablet: balanced density
      return 96; // Desktop: subtle, cinematic winter coverage
    };

    const createFlake = (randomY: boolean): Snowflake => {
      const depth = Math.random(); // 0 = distant tiny, 1 = closer soft flake
      const radius = 0.9 + Math.pow(depth, 1.35) * 2.5;
      const speedY = 16 + depth * 32; // px per second
      const driftX = (Math.random() - 0.5) * 10; // slight prevailing breeze
      const swayAmplitude = 8 + Math.random() * 18;
      const swayFrequency = 0.35 + Math.random() * 0.55;
      const swayPhase = Math.random() * Math.PI * 2;
      const opacity = 0.16 + depth * 0.42; // subtle so text & imagery stay crisp
      const softness = depth > 0.72 ? 0.35 : 0.55;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 4,
        radius,
        speedY,
        driftX,
        swayAmplitude,
        swayFrequency,
        swayPhase,
        opacity,
        softness,
      };
    };

    const setCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = computeFlakeCount(width);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        const additions = targetCount - flakes.length;
        for (let i = 0; i < additions; i++) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }

      // Keep existing flakes within resized horizontal bounds
      for (const flake of flakes) {
        if (flake.x > width) flake.x = Math.random() * width;
      }
    };

    // Pre-render one feathered white snowflake sprite to avoid per-frame gradient allocations
    const spriteSize = 32;
    const sprite = document.createElement('canvas');
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sCtx = sprite.getContext('2d');
    if (sCtx) {
      const half = spriteSize / 2;
      const grad = sCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.45, 'rgba(248, 250, 252, 0.65)');
      grad.addColorStop(1, 'rgba(248, 250, 252, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, spriteSize, spriteSize);
    }

    const drawFrame = (timestamp: number) => {
      if (!isRunning) return;

      const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, 0.05) : 0.016;
      lastTime = timestamp;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.swayPhase += f.swayFrequency * dt;
        f.x += (f.driftX + Math.sin(f.swayPhase) * f.swayAmplitude * 0.45) * dt;

        // Wrap horizontally for continuous cross-screen coverage
        if (f.x < -f.radius * 4) f.x = width + f.radius * 2;
        if (f.x > width + f.radius * 4) f.x = -f.radius * 2;

        // Respawn gently at the top once past the bottom edge
        if (f.y > height + f.radius * 4) {
          flakes[i] = createFlake(false);
          continue;
        }

        const size = f.radius * (2.1 + (1 - f.softness) * 0.6);
        ctx.globalAlpha = f.opacity;
        ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
      }

      ctx.globalAlpha = 1;
      animationFrameId = window.requestAnimationFrame(drawFrame);
    };

    const start = () => {
      if (motionQuery.matches || document.hidden || isRunning) return;
      isRunning = true;
      lastTime = 0;
      animationFrameId = window.requestAnimationFrame(drawFrame);
    };

    const stop = (clearCanvas = false) => {
      isRunning = false;
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (clearCanvas) {
        ctx.clearRect(0, 0, width, height);
      }
    };

    const handleResize = () => {
      if (resizeTimeoutId !== null) {
        window.clearTimeout(resizeTimeoutId);
      }
      resizeTimeoutId = window.setTimeout(() => {
        setCanvasSize();
      }, 150);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop(false);
      } else {
        start();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stop(true);
      } else {
        setCanvasSize();
        start();
      }
    };

    setCanvasSize();
    start();

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stop(true);
      if (resizeTimeoutId !== null) {
        window.clearTimeout(resizeTimeoutId);
      }
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[25]"
    />
  );
};

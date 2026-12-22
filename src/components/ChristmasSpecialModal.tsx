import React, { useMemo, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import christmasBanner from '../assets/images/christmas_luxury_banner_1797954027829.jpg';

interface ChristmasSpecialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClaimOffer: (serviceId: string, notes: string) => void;
}

export const CHRISTMAS_OFFER_NOTES =
  'Christmas Special Offer selected — Full Signature Detail (Interior + Exterior) for $200. Original price $229. Customer saves $29.';

interface SnowFlakeConfig {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  sway: string;
  blur: string;
}

interface GlowOrbConfig {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
}

interface SparkleConfig {
  id: number;
  top: string;
  left: string;
  size: number;
  duration: string;
  delay: string;
}

// Deterministic pseudo-random helper so snowfall never jumps across renders
function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export const ChristmasSpecialModal: React.FC<ChristmasSpecialModalProps> = ({
  isOpen,
  onClose,
  onClaimOffer,
}) => {
  const [imageError, setImageError] = useState(false);

  const snowflakes = useMemo<SnowFlakeConfig[]>(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const r1 = seeded(i + 1);
      const r2 = seeded(i + 37);
      const r3 = seeded(i + 73);
      const r4 = seeded(i + 109);
      const r5 = seeded(i + 151);
      const depth = r2;
      const size = Math.round((2 + depth * 4) * 10) / 10;
      return {
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        size,
        duration: `${(7.5 + (1 - depth) * 6.5).toFixed(2)}s`,
        delay: `${(-r3 * 12).toFixed(2)}s`,
        opacity: Number((0.28 + depth * 0.5).toFixed(2)),
        sway: `${Math.round((r4 - 0.5) * 34)}px`,
        blur: r5 > 0.68 ? 'blur(1px)' : 'none',
      };
    });
  }, []);

  const fairyOrbs = useMemo<GlowOrbConfig[]>(
    () => [
      { id: 1, top: '5%', left: '14%', size: 12, duration: '3.2s', delay: '0s' },
      { id: 2, top: '11%', left: '26%', size: 9, duration: '4.1s', delay: '0.8s' },
      { id: 3, top: '4%', left: '46%', size: 10, duration: '3.6s', delay: '1.3s' },
      { id: 4, top: '8%', left: '62%', size: 11, duration: '4.4s', delay: '0.4s' },
      { id: 5, top: '6%', left: '79%', size: 13, duration: '3.8s', delay: '1.9s' },
      { id: 6, top: '16%', left: '89%', size: 10, duration: '4.2s', delay: '1.1s' },
      { id: 7, top: '20%', left: '8%', size: 9, duration: '3.9s', delay: '2.1s' },
    ],
    []
  );

  const sparkles = useMemo<SparkleConfig[]>(
    () => [
      { id: 1, top: '13%', left: '19%', size: 14, duration: '4.2s', delay: '0.2s' },
      { id: 2, top: '9%', left: '53%', size: 12, duration: '3.8s', delay: '1.6s' },
      { id: 3, top: '18%', left: '78%', size: 15, duration: '4.6s', delay: '0.9s' },
      { id: 4, top: '28%', left: '9%', size: 11, duration: '5.1s', delay: '2.4s' },
      { id: 5, top: '31%', left: '91%', size: 12, duration: '4.4s', delay: '1.2s' },
      { id: 6, top: '22%', left: '34%', size: 10, duration: '4.9s', delay: '2.8s' },
    ],
    []
  );

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="christmas-offer-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-5 bg-black/82 backdrop-blur-md overflow-y-auto xmas-backdrop-enter"
    >
      {/* Subtle Ambient Falling Snow Across Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {snowflakes.slice(0, 14).map((flake) => (
          <span
            key={`bg-${flake.id}`}
            className="xmas-snowflake"
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                backgroundColor: 'rgba(251, 249, 245, 0.72)',
                boxShadow: '0 0 6px rgba(251, 249, 245, 0.35)',
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                filter: flake.blur,
                '--flake-opacity': String(flake.opacity * 0.6),
                '--flake-sway': flake.sway,
                '--flake-fall-mid': '50vh',
                '--flake-fall-end': '105vh',
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Main Luxury Holiday Modal Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[560px] rounded-sm bg-[#07130F] border border-[#DFBE82]/40 shadow-[0_32px_90px_rgba(0,0,0,0.92),0_0_55px_rgba(212,175,55,0.16)] overflow-hidden my-auto xmas-modal-enter"
      >
        {/* Background Editorial Holiday Image with Measured Dark Emerald Scrim */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden bg-gradient-to-b from-[#0E281F] via-[#081A14] to-[#05100C]"
          aria-hidden="true"
        >
          {!imageError && (
            <img
              src={christmasBanner}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-top opacity-85"
            />
          )}
          {/* Top-to-bottom luxury emerald scrim preserving evergreens & hood gleam while securing WCAG AA+ text legibility */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,19,15,0.18) 0%, rgba(7,19,15,0.48) 28%, rgba(7,19,15,0.86) 56%, rgba(7,19,15,0.95) 80%, rgba(5,16,12,0.98) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 75% 55% at 50% 52%, rgba(7,19,15,0.68) 0%, rgba(7,19,15,0.15) 100%)',
            }}
          />
        </div>

        {/* Gentle Interior Snowfall inside Popup */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]" aria-hidden="true">
          {snowflakes.slice(14).map((flake) => (
            <span
              key={`fg-${flake.id}`}
              className="xmas-snowflake"
              style={
                {
                  left: flake.left,
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  backgroundColor: 'rgba(255, 252, 245, 0.85)',
                  boxShadow: '0 0 6px rgba(247, 233, 196, 0.45)',
                  animationDuration: flake.duration,
                  animationDelay: flake.delay,
                  filter: flake.blur,
                  '--flake-opacity': String(flake.opacity * 0.72),
                  '--flake-sway': flake.sway,
                  '--flake-fall-mid': '340px',
                  '--flake-fall-end': '720px',
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Warm Golden Fairy-Light Twinkle Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]" aria-hidden="true">
          {fairyOrbs.map((orb) => (
            <span
              key={orb.id}
              className="xmas-fairy-orb"
              style={{
                top: orb.top,
                left: orb.left,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                background:
                  'radial-gradient(circle, rgba(255,244,205,0.95) 0%, rgba(223,190,130,0.45) 45%, transparent 72%)',
                boxShadow: '0 0 18px 4px rgba(223,190,130,0.35)',
                animationDuration: orb.duration,
                animationDelay: orb.delay,
              }}
            />
          ))}

          {/* Delicate Champagne Sparkle Particles */}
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
                fill="rgba(247, 233, 196, 0.9)"
              />
            </svg>
          ))}
        </div>

        {/* Delicate Inset Gold Frame Hairline */}
        <div
          className="absolute inset-2.5 sm:inset-3 rounded-[1px] border border-[#DFBE82]/18 pointer-events-none z-[3]"
          aria-hidden="true"
        />

        {/* Top Gold Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#DFBE82] to-transparent z-[4]" />

        {/* Accessible Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#07130F]/80 border border-[#DFBE82]/45 text-[#F7E9C4] hover:text-[#FFFFFF] hover:border-[#DFBE82] hover:bg-[#0B1C16] flex items-center justify-center cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE82]"
          aria-label="Close Christmas special offer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Editorial Content Stack */}
        <div className="relative z-10 px-6 sm:px-10 pt-24 sm:pt-32 pb-7 sm:pb-9 text-center">
          {/* Brand Whisper */}
          <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.28em] text-[#DFBE82]/85 uppercase mb-3">
            Signature Mobile Auto Detailing
          </p>

          {/* MERRY CHRISTMAS — Refined unboxed ornament rule */}
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#DFBE82]/70" aria-hidden="true" />
            <span className="font-['Cinzel','Cormorant_Garamond',serif] text-xs sm:text-sm font-semibold tracking-[0.28em] text-[#F7E9C4] uppercase">
              MERRY CHRISTMAS
            </span>
            <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#DFBE82]/70" aria-hidden="true" />
          </div>

          {/* Primary Headline */}
          <h2
            id="christmas-offer-title"
            className="font-['Cinzel','Cormorant_Garamond',serif] text-2xl sm:text-[34px] font-bold tracking-[0.06em] text-gold-gradient leading-tight text-balance mb-2"
          >
            CHRISTMAS SPECIAL
          </h2>

          {/* Package Subtitle */}
          <p className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] text-[#FBF9F5] uppercase mb-5">
            INTERIOR DETAIL + EXTERIOR DETAIL
          </p>

          {/* Delicate Champagne Divider */}
          <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#DFBE82]/60 to-transparent mx-auto mb-5" aria-hidden="true" />

          {/* Clean Typographic Price Block (No Heavy Nested Box) */}
          <div className="max-w-sm mx-auto mb-5">
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[#C9D2CC] mb-1.5 tabular-nums">
              <span className="tracking-wide">Regular Price:</span>
              <span className="line-through decoration-[#DFBE82]/70 font-medium">$229</span>
            </div>

            <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
              <span className="text-xs sm:text-sm font-semibold tracking-[0.16em] text-[#DFBE82] uppercase">
                CHRISTMAS OFFER:
              </span>
              <span className="font-['Cinzel','Cormorant_Garamond',serif] text-4xl sm:text-5xl font-bold text-[#F7E9C4] tracking-tight tabular-nums leading-none drop-shadow-[0_2px_18px_rgba(212,175,55,0.3)]">
                $200
              </span>
            </div>

            <div className="mt-3 pt-2.5 border-t border-b border-[#DFBE82]/25 py-2">
              <p className="text-xs sm:text-[13px] font-bold tracking-[0.2em] text-[#DFBE82] uppercase tabular-nums">
                SAVE $29 — 13% OFF!
              </p>
            </div>
          </div>

          {/* Warm Holiday Closing Line */}
          <p className="text-xs sm:text-sm text-[#DCE3DE] font-normal max-w-md mx-auto mb-6 leading-relaxed">
            Give your vehicle the gift of a premium detail this Christmas.
          </p>

          {/* Single Prominent Gold CTA Button */}
          <button
            type="button"
            onClick={() => onClaimOffer('full-detail', CHRISTMAS_OFFER_NOTES)}
            className="relative overflow-hidden xmas-cta-sheen w-full max-w-sm mx-auto py-3.5 px-6 rounded-sm bg-gradient-to-r from-[#C89F2E] via-[#E5C98E] to-[#B88F24] text-[#07130F] font-bold text-xs sm:text-[13px] tracking-[0.16em] uppercase shadow-[0_10px_30px_rgba(212,175,55,0.28)] hover:shadow-[0_12px_36px_rgba(212,175,55,0.45)] hover:brightness-105 active:scale-[0.99] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7E9C4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07130F] mb-4"
          >
            <span>CLAIM CHRISTMAS OFFER</span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          {/* Quiet Dismiss Link */}
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-[#A8B5AD] hover:text-[#F7E9C4] transition-colors duration-200 underline-offset-4 hover:underline cursor-pointer tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DFBE82] rounded-sm px-2 py-1"
          >
            No thanks, continue browsing
          </button>
        </div>

        {/* Bottom Gold Accent Line */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#DFBE82]/60 to-transparent z-[4]" />
      </div>
    </div>
  );
};

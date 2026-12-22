import React, { useEffect, useState } from 'react';

/**
 * Luxury Ivory & Champagne-Gold Loading Experience shown briefly while
 * the initial cinematic poster & intro video metadata/buffer initialize.
 * Fades out smoothly once ready to avoid abrupt visual cuts.
 */
export function LoadingScreen({
  visible,
  statusText = 'Preparing Maison Velora',
}) {
  const [shouldRender, setShouldRender] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#1A130D] via-[#2B1F14] to-[#1A130D] text-[#FFFDF9] transition-opacity duration-500 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      <div className="relative flex flex-col items-center text-center px-6">
        {/* Animated golden emblem ring */}
        <div className="w-20 h-20 rounded-full border border-[#DFBE7E]/40 flex items-center justify-center mb-6 animate-gold-pulse">
          <div className="w-14 h-14 rounded-full border-2 border-t-[#DFBE7E] border-r-[#C9A256]/40 border-b-[#DFBE7E]/20 border-l-[#C9A256]/40 animate-spin" />
          <span className="absolute font-display text-2xl font-bold text-[#DFBE7E]">
            V
          </span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[0.24em] text-[#FFFDF9]">
          VELORA
        </h1>
        <p className="text-xs tracking-[0.42em] uppercase text-[#DFBE7E] mt-2">
          Perfumes
        </p>

        <div className="w-48 h-[1px] bg-gradient-to-r from-transparent via-[#C9A256] to-transparent my-5" />

        <p className="text-xs tracking-[0.18em] uppercase text-[#EED9AE]/85">
          {statusText}
        </p>
      </div>
    </div>
  );
}

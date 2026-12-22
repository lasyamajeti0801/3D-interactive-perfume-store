import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { useShowroomStore } from '../../store/showroomStore';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL;
const POSTER_SRC = `${BASE}media/clip-1-poster.webp`;
const MP4_SRC = `${BASE}media/clip-1.mp4`;
const WEBM_SRC = `${BASE}media/clip-1.webm`;

const WAKE_SHOWROOM_LEAD_SEC = 1.1;
const CROSSFADE_LEAD_SEC = 0.82;
const CROSSFADE_DURATION_SEC = 0.92;

/**
 * Scroll-Triggered Cinematic Intro (Clip 1 Only).
 * - Preloads ONLY the opening poster & Clip 1 video metadata/initial frames while the branded
 *   LoadingScreen is shown, preventing heavy 3D bundle parsing from delaying first paint.
 * - Waits paused cleanly on Frame 0 until the user scrolls into the intro trigger.
 * - Triggers native GPU-accelerated playback ONCE via GSAP ScrollTrigger (`once: true`),
 *   never scrubbing `currentTime` frame-by-frame so playback remains stutter-free.
 * - Automatically transitions seamlessly into the lazy-loaded 3D showroom once finished.
 */
export function IntroSequence() {
  const phase = useShowroomStore((s) => s.phase);
  const setIntroAssetsReady = useShowroomStore((s) => s.setIntroAssetsReady);
  const setIsIntroPlaying = useShowroomStore((s) => s.setIsIntroPlaying);
  const setIntroTransitioning = useShowroomStore((s) => s.setIntroTransitioning);
  const completeIntro = useShowroomStore((s) => s.completeIntro);

  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const brandRef = useRef(null);
  const scrollCueRef = useRef(null);
  const progressBarRef = useRef(null);

  const hasTriggeredPlayRef = useRef(false);
  const hasWokenShowroomRef = useRef(false);
  const hasTransitionedRef = useRef(false);
  const hasCompletedRef = useRef(false);

  const [needsTapFallback, setNeedsTapFallback] = useState(false);

  const triggerSeamlessTransition = useCallback(() => {
    if (hasTransitionedRef.current || hasCompletedRef.current) return;
    hasTransitionedRef.current = true;
    setIsIntroPlaying(false);

    if (!hasWokenShowroomRef.current) {
      hasWokenShowroomRef.current = true;
      setIntroTransitioning(true);
    }

    const stage = stageRef.current;
    const brand = brandRef.current;
    if (!stage) {
      hasCompletedRef.current = true;
      completeIntro();
      return;
    }

    if (brand) {
      gsap.to(brand, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      });
    }

    gsap.to(stage, {
      scale: 1.14,
      opacity: 0,
      duration: CROSSFADE_DURATION_SEC,
      ease: 'power2.inOut',
      force3D: true,
      onComplete: () => {
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          completeIntro();
        }
      },
    });
  }, [completeIntro, setIntroTransitioning, setIsIntroPlaying]);

  useEffect(() => {
    if (phase !== 'intro') return;

    hasTriggeredPlayRef.current = false;
    hasWokenShowroomRef.current = false;
    hasTransitionedRef.current = false;
    hasCompletedRef.current = false;
    setNeedsTapFallback(false);
    setIsIntroPlaying(false);

    window.scrollTo(0, 0);

    const container = containerRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!container || !stage || !video) return;

    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.playbackRate = 1;
    video.pause();

    let rafId = null;
    let vfcId = null;
    let readinessTimer = null;
    let disposed = false;
    let posterReady = false;
    let markedReady = false;

    const markIntroReady = () => {
      if (disposed || markedReady) return;
      markedReady = true;
      setIntroAssetsReady(true);
    };

    // Preload and decode the opening frame poster so Frame 0 displays with zero flicker
    const posterImg = new Image();
    posterImg.src = POSTER_SRC;
    const onPosterDone = () => {
      posterReady = true;
      if (video.readyState >= 3) {
        markIntroReady();
      }
    };
    if (typeof posterImg.decode === 'function') {
      posterImg.decode().then(onPosterDone).catch(onPosterDone);
    } else {
      posterImg.onload = onPosterDone;
      posterImg.onerror = onPosterDone;
    }

    const ctx = gsap.context(() => {
      gsap.set(stage, {
        opacity: 1,
        scale: 1,
        transformOrigin: '50% 56%',
        force3D: true,
      });
      if (brandRef.current) {
        gsap.set(brandRef.current, { opacity: 1 });
      }
      if (scrollCueRef.current) {
        gsap.set(scrollCueRef.current, { opacity: 1 });
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
    }, containerRef);

    const updateProgressAndTransition = () => {
      if (disposed || hasCompletedRef.current) return;

      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const progress = Math.min(1, Math.max(0, video.currentTime / duration));
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        const remaining = duration - video.currentTime;

        // Wake the 3D showroom & start its entrance glide just before the dissolve
        if (
          remaining <= Math.min(WAKE_SHOWROOM_LEAD_SEC, duration * 0.4) &&
          !hasWokenShowroomRef.current
        ) {
          hasWokenShowroomRef.current = true;
          setIntroTransitioning(true);
        }

        // Start cross-dissolving smoothly while the video continues gliding forward
        if (
          remaining <= Math.min(CROSSFADE_LEAD_SEC, duration * 0.28) &&
          !hasTransitionedRef.current
        ) {
          triggerSeamlessTransition();
        }
      }
    };

    const scheduleFrameObserver = () => {
      if (disposed || hasTransitionedRef.current) return;

      if (typeof video.requestVideoFrameCallback === 'function') {
        vfcId = video.requestVideoFrameCallback(() => {
          updateProgressAndTransition();
          if (!disposed && !hasTransitionedRef.current && !video.ended) {
            scheduleFrameObserver();
          }
        });
      } else {
        rafId = window.requestAnimationFrame(() => {
          updateProgressAndTransition();
          if (!disposed && !hasTransitionedRef.current && !video.ended) {
            scheduleFrameObserver();
          }
        });
      }
    };

    const startPlaybackOnce = async () => {
      if (disposed || hasTriggeredPlayRef.current) return;
      hasTriggeredPlayRef.current = true;
      markIntroReady();
      setIsIntroPlaying(true);

      // Lock further document scrolling once triggered so the pinned viewport remains rock-steady
      document.documentElement.style.overflowY = 'hidden';
      document.body.style.overflowY = 'hidden';

      if (scrollCueRef.current) {
        gsap.to(scrollCueRef.current, {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
        });
      }

      const beginPlay = async () => {
        if (disposed) return;
        try {
          await video.play();
          if (!disposed) {
            setNeedsTapFallback(false);
            scheduleFrameObserver();
          }
        } catch {
          if (!disposed) {
            setNeedsTapFallback(true);
          }
        }
      };

      if (video.readyState >= 2) {
        beginPlay();
      } else {
        const onReadyToPlay = () => {
          video.removeEventListener('canplay', onReadyToPlay);
          beginPlay();
        };
        video.addEventListener('canplay', onReadyToPlay);
      }
    };

    const onCanPlay = () => {
      if (posterReady || video.readyState >= 3) {
        markIntroReady();
      }
    };
    const onTimeUpdate = () => updateProgressAndTransition();
    const onEnded = () => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(1)';
      }
      if (!hasTransitionedRef.current) {
        triggerSeamlessTransition();
      }
    };
    const onError = () => {
      markIntroReady();
      if (!hasTransitionedRef.current) {
        triggerSeamlessTransition();
      }
    };

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    // Ensure branded LoadingScreen reveals Frame 0 promptly once buffered (with a 1.8s network cap)
    const mountedAt = performance.now();
    const checkInitialReadiness = () => {
      if (disposed || markedReady) return;
      const elapsed = performance.now() - mountedAt;
      if (
        (posterReady && video.readyState >= 3 && elapsed >= 380) ||
        (video.readyState >= 2 && elapsed >= 1400) ||
        elapsed >= 2200
      ) {
        markIntroReady();
      } else {
        readinessTimer = window.setTimeout(checkInitialReadiness, 60);
      }
    };
    checkInitialReadiness();

    // Single lightweight ScrollTrigger: fires ONCE when the user scrolls into the intro section
    const stCtx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: 'top -8px',
        once: true,
        onEnter: () => {
          startPlaybackOnce();
        },
      });
    }, containerRef);

    return () => {
      disposed = true;
      if (readinessTimer) window.clearTimeout(readinessTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (vfcId !== null && typeof video.cancelVideoFrameCallback === 'function') {
        video.cancelVideoFrameCallback(vfcId);
      }
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
      video.pause();
      stCtx.revert();
      ctx.revert();
    };
  }, [
    phase,
    setIntroAssetsReady,
    setIntroTransitioning,
    setIsIntroPlaying,
    triggerSeamlessTransition,
  ]);

  const handleScrollCueClick = () => {
    window.scrollTo({ top: 36, behavior: 'smooth' });
  };

  const handleManualStart = () => {
    const video = videoRef.current;
    if (!video) return;
    setNeedsTapFallback(false);
    video.play().catch(() => {
      triggerSeamlessTransition();
    });
  };

  if (phase !== 'intro') return null;

  return (
    <div ref={containerRef} className="relative z-40 w-full h-[145vh] select-none">
      <div
        ref={stageRef}
        style={{
          willChange: 'transform, opacity',
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
          contain: 'layout style paint',
        }}
        className="fixed inset-0 w-full h-screen overflow-hidden bg-[#1A130D]"
      >
        <video
          ref={videoRef}
          poster={POSTER_SRC}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          style={{
            transform: 'translate3d(0, 0, 0)',
            backfaceVisibility: 'hidden',
          }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        >
          <source src={MP4_SRC} type="video/mp4" />
          <source src={WEBM_SRC} type="video/webm" />
        </video>

        {/* Subtle luxury vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A130D]/60 via-transparent to-[#1A130D]/30" />

        {/* Minimal Floating Brand Mark */}
        <div
          ref={brandRef}
          className="pointer-events-none absolute top-5 left-5 sm:top-7 sm:left-8 z-10"
        >
          <div className="glass-dark-luxury px-4 py-2 rounded-full flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#DFBE7E]" />
            <span className="font-display text-base sm:text-lg font-semibold tracking-[0.2em] text-[#FFFDF9]">
              VELORA PERFUMES
            </span>
          </div>
        </div>

        {/* Bottom Scroll Cue (disappears smoothly once scroll triggers playback) */}
        <div
          ref={scrollCueRef}
          className="pointer-events-auto absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-center"
        >
          <button
            type="button"
            onClick={handleScrollCueClick}
            className="flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
            aria-label="Scroll down to enter Velora boutique"
          >
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#FFFDF9]/95 font-medium drop-shadow">
              Scroll Down to Enter Boutique
            </span>
            <div className="w-6 h-10 rounded-full border border-[#DFBE7E]/75 flex items-start justify-center p-1.5 bg-[#1A130D]/35 backdrop-blur-sm">
              <div className="w-1 h-2.5 rounded-full bg-[#DFBE7E] animate-bounce" />
            </div>
          </button>
        </div>

        {/* GPU-Composited Champagne-Gold Playback Progress Hairline */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFFDF9]/15 z-20">
          <div
            ref={progressBarRef}
            style={{
              transform: 'scaleX(0)',
              transformOrigin: 'left center',
              willChange: 'transform',
            }}
            className="h-full w-full bg-gradient-to-r from-[#B08738] via-[#DFBE7E] to-[#FFFDF9]"
          />
        </div>

        {/* Rare fallback button only if browser environment blocks playback */}
        {needsTapFallback && (
          <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#1A130D]/40 backdrop-blur-sm">
            <button
              type="button"
              onClick={handleManualStart}
              className="glass-dark-luxury px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-[0.24em] text-[#FFFDF9] border border-[#DFBE7E]/60 hover:border-[#DFBE7E] transition"
            >
              Enter Maison Velora
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

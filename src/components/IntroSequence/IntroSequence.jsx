import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play, Sparkles } from 'lucide-react';
import { useShowroomStore } from '../../store/showroomStore';

const BASE = import.meta.env.BASE_URL;
const POSTER_SRC = `${BASE}media/clip-1-poster.webp`;
const MP4_SRC = `${BASE}media/clip-1.mp4`;
const WEBM_SRC = `${BASE}media/clip-1.webm`;

const WAKE_SHOWROOM_LEAD_SEC = 1.25;
const CROSSFADE_LEAD_SEC = 0.82;
const CROSSFADE_DURATION_SEC = 0.92;

/**
 * Autoplay Cinematic Intro (Clip 1 Only).
 * - Preloads ONLY the opening poster & Clip 1 video metadata/initial frames while the branded
 *   LoadingScreen is shown, preventing heavy 3D bundle parsing from delaying playback.
 * - Automatically plays immediately once buffered (muted + playsInline, no scrolling or clicks required).
 * - Never seeks/scrubs `currentTime` during playback, ensuring smooth native frame delivery.
 * - Automatically transitions seamlessly into the lazy-loaded 3D showroom once finished.
 * - Displays a graceful Play button fallback only if browser policy blocks muted autoplay.
 */
export function IntroSequence() {
  const phase = useShowroomStore((s) => s.phase);
  const setIntroAssetsReady = useShowroomStore((s) => s.setIntroAssetsReady);
  const setIsIntroPlaying = useShowroomStore((s) => s.setIsIntroPlaying);
  const setIntroTransitioning = useShowroomStore((s) => s.setIntroTransitioning);
  const completeIntro = useShowroomStore((s) => s.completeIntro);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const brandRef = useRef(null);
  const progressBarRef = useRef(null);

  const hasStartedPlayRef = useRef(false);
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

    hasStartedPlayRef.current = false;
    hasWokenShowroomRef.current = false;
    hasTransitionedRef.current = false;
    hasCompletedRef.current = false;
    setNeedsTapFallback(false);
    setIsIntroPlaying(false);

    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video) return;

    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.playbackRate = 1;
    if (video.currentTime > 0.05) {
      video.currentTime = 0;
    }

    let rafId = null;
    let vfcId = null;
    let readinessTimer = null;
    let disposed = false;
    let posterReady = false;
    let markedReady = false;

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
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
    }, rootRef);

    const updateProgressAndTransition = () => {
      if (disposed || hasCompletedRef.current) return;

      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const progress = Math.min(1, Math.max(0, video.currentTime / duration));
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        const remaining = duration - video.currentTime;

        // Wake and mount the 3D showroom right before the cross-dissolve
        if (
          remaining <= Math.min(WAKE_SHOWROOM_LEAD_SEC, duration * 0.42) &&
          !hasWokenShowroomRef.current
        ) {
          hasWokenShowroomRef.current = true;
          setIntroTransitioning(true);
        }

        // Start cross-dissolving smoothly while the video glides forward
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

    const startAutoplayOnce = async () => {
      if (disposed || hasStartedPlayRef.current) return;
      hasStartedPlayRef.current = true;
      setIsIntroPlaying(true);

      try {
        await video.play();
        if (!disposed) {
          setNeedsTapFallback(false);
          scheduleFrameObserver();
        }
      } catch {
        if (!disposed) {
          setIsIntroPlaying(false);
          setNeedsTapFallback(true);
        }
      }
    };

    const markIntroReadyAndPlay = () => {
      if (disposed || markedReady) return;
      markedReady = true;
      setIntroAssetsReady(true);
      startAutoplayOnce();
    };

    // Preload and decode the opening frame poster so Frame 0 displays with zero black frames
    const posterImg = new Image();
    posterImg.src = POSTER_SRC;
    const onPosterDone = () => {
      posterReady = true;
      if (video.readyState >= 3) {
        markIntroReadyAndPlay();
      }
    };
    if (typeof posterImg.decode === 'function') {
      posterImg.decode().then(onPosterDone).catch(onPosterDone);
    } else {
      posterImg.onload = onPosterDone;
      posterImg.onerror = onPosterDone;
    }

    const onCanPlay = () => {
      if (posterReady || video.readyState >= 3) {
        markIntroReadyAndPlay();
      }
    };
    const onPlaying = () => {
      setNeedsTapFallback(false);
      setIsIntroPlaying(true);
      scheduleFrameObserver();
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
      setIntroAssetsReady(true);
      if (!hasTransitionedRef.current) {
        triggerSeamlessTransition();
      }
    };

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('canplaythrough', onCanPlay);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    // Reveal and start autoplay promptly once buffered (with a network fallback cap)
    const mountedAt = performance.now();
    const checkInitialReadiness = () => {
      if (disposed || markedReady) return;
      const elapsed = performance.now() - mountedAt;
      if (
        (posterReady && video.readyState >= 3 && elapsed >= 320) ||
        (video.readyState >= 2 && elapsed >= 1200) ||
        elapsed >= 2000
      ) {
        markIntroReadyAndPlay();
      } else {
        readinessTimer = window.setTimeout(checkInitialReadiness, 50);
      }
    };
    checkInitialReadiness();

    return () => {
      disposed = true;
      if (readinessTimer) window.clearTimeout(readinessTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (vfcId !== null && typeof video.cancelVideoFrameCallback === 'function') {
        video.cancelVideoFrameCallback(vfcId);
      }
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('canplaythrough', onCanPlay);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
      video.pause();
      ctx.revert();
    };
  }, [
    phase,
    setIntroAssetsReady,
    setIntroTransitioning,
    setIsIntroPlaying,
    triggerSeamlessTransition,
  ]);

  const handleManualStart = () => {
    const video = videoRef.current;
    if (!video) return;
    setNeedsTapFallback(false);
    setIsIntroPlaying(true);
    video.play().catch(() => {
      triggerSeamlessTransition();
    });
  };

  if (phase !== 'intro') return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 w-full h-screen overflow-hidden pointer-events-none select-none"
    >
      <div
        ref={stageRef}
        style={{
          willChange: 'transform, opacity',
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
          contain: 'layout style paint',
        }}
        className="relative w-full h-full bg-[#1A130D]"
      >
        <video
          ref={videoRef}
          poster={POSTER_SRC}
          autoPlay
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

        {/* Graceful Play fallback only if browser strictly blocks muted autoplay */}
        {needsTapFallback && (
          <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-[#1A130D]/45 backdrop-blur-sm">
            <button
              type="button"
              onClick={handleManualStart}
              className="glass-dark-luxury px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-[0.24em] text-[#FFFDF9] border border-[#DFBE7E]/65 hover:border-[#DFBE7E] hover:scale-105 transition flex items-center gap-2.5 shadow-luxury"
            >
              <Play className="w-4 h-4 text-[#DFBE7E] fill-[#DFBE7E]" />
              <span>Play Boutique Entrance</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

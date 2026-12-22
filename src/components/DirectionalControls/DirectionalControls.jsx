import React, { useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { useShowroomStore } from '../../store/showroomStore';

function DirectionButton({ direction, label, icon: Icon }) {
  const isPressed = useShowroomStore((s) => s.moveInput[direction]);
  const setMoveDirection = useShowroomStore((s) => s.setMoveDirection);
  const pressStartRef = useRef(0);
  const tapTimerRef = useRef(null);

  const startMove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
    pressStartRef.current = performance.now();
    setMoveDirection(direction, true);
  };

  const stopMove = (e, isPointerUp = false) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isPressed) return;
    const heldMs = performance.now() - pressStartRef.current;
    // If clicked/tapped quickly, sustain a brief smooth step before stopping
    if (isPointerUp && heldMs < 180) {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      tapTimerRef.current = setTimeout(() => {
        setMoveDirection(direction, false);
        tapTimerRef.current = null;
      }, 220);
    } else {
      setMoveDirection(direction, false);
    }
  };

  return (
    <button
      type="button"
      aria-label={`Move ${label}`}
      title={`Move ${label}`}
      onPointerDown={startMove}
      onPointerUp={(e) => stopMove(e, true)}
      onPointerLeave={(e) => stopMove(e, false)}
      onPointerCancel={(e) => stopMove(e, false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`group relative flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full select-none touch-none transition-all duration-150 ${
        isPressed
          ? 'scale-95 bg-[#C9A256]/90 text-[#1A130D] border-2 border-[#FFFDF9] shadow-[0_0_24px_rgba(201,162,86,0.75)]'
          : 'bg-[#FFFDF9]/80 hover:bg-[#FFFDF9] text-[#2E2217] border border-[#C9A256]/60 shadow-[0_10px_28px_rgba(26,19,13,0.22)] backdrop-blur-md hover:border-[#C9A256] hover:scale-105'
      }`}
    >
      <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
      <span
        className={`text-[7px] sm:text-[8px] font-semibold tracking-[0.12em] uppercase mt-0.5 ${
          isPressed ? 'text-[#1A130D]' : 'text-[#8C6723]'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

/**
 * Four On-Screen Directional Arrow Controls in Diamond Formation (Bottom-Right).
 * Supports single-click steps, press-and-hold walking, mobile touch-and-hold,
 * and keyboard arrows with showroom collision detection.
 */
export function DirectionalControls() {
  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-7 sm:right-7 z-30 pointer-events-auto select-none animate-hud-enter"
      aria-label="Showroom navigation controls"
    >
      <div className="p-2.5 sm:p-3 rounded-3xl bg-[#1A130D]/25 backdrop-blur-md border border-[#DFBE7E]/35 shadow-luxury">
        <div className="grid grid-cols-3 grid-rows-3 gap-1.5 sm:gap-2 items-center justify-items-center">
          {/* Top Row: UP - Forward */}
          <div />
          <DirectionButton direction="forward" label="Forward" icon={ArrowUp} />
          <div />

          {/* Middle Row: LEFT, Center Emblem, RIGHT */}
          <DirectionButton direction="left" label="Left" icon={ArrowLeft} />
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#DFBE7E]/50 bg-[#FFFDF9]/30 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#C9A256]" />
          </div>
          <DirectionButton direction="right" label="Right" icon={ArrowRight} />

          {/* Bottom Row: DOWN - Backward */}
          <div />
          <DirectionButton
            direction="backward"
            label="Backward"
            icon={ArrowDown}
          />
          <div />
        </div>
      </div>
      <p className="hidden sm:block text-center text-[10px] tracking-[0.18em] uppercase text-[#FFFDF9]/85 drop-shadow mt-1.5">
        Click or hold arrows · Drag to look
      </p>
    </div>
  );
}

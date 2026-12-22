import React from 'react';
import { Compass, Film, Grid3X3, ShoppingBag } from 'lucide-react';
import { COLLECTIONS } from '../../data/collections';
import { useCartStore } from '../../store/cartStore';
import { DEFAULT_PLAYER_POSE, useShowroomStore } from '../../store/showroomStore';

/**
 * Floating Ivory & Champagne-Gold Showroom Navigation Bar & Hints.
 * Keeps all 11 primary navigation options visible and functional on desktop & mobile.
 */
export function ShowroomHUD() {
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);

  const openCollection = useShowroomStore((s) => s.openCollection);
  const isCatalogOpen = useShowroomStore((s) => s.isCatalogOpen);
  const activeCollectionFilter = useShowroomStore(
    (s) => s.activeCollectionFilter
  );
  const setCatalogOpen = useShowroomStore((s) => s.setCatalogOpen);
  const replayIntro = useShowroomStore((s) => s.replayIntro);
  const requestTeleport = useShowroomStore((s) => s.requestTeleport);
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  if (selectedPerfumeId) return null;

  const handleReturnEntrance = () => {
    setCatalogOpen(false);
    requestTeleport(DEFAULT_PLAYER_POSE);
  };

  const handleCenterIsland = () => {
    requestTeleport({
      position: [0, 1.65, 3.6],
      yaw: 0,
      pitch: -0.04,
    });
    openCollection('center-island');
  };

  const handleCollectionClick = (col) => {
    const isLeft = col.side === 'left';
    requestTeleport({
      position: [isLeft ? -3.8 : 3.8, 1.65, col.zCenter],
      yaw: isLeft ? Math.PI / 2 : -Math.PI / 2,
      pitch: -0.02,
    });
    openCollection(col.id);
  };

  return (
    <>
      {/* Top Luxury Navigation Bar */}
      <header className="fixed top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-5 sm:right-5 z-30 pointer-events-none flex flex-col gap-2 animate-hud-enter">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Brand Crest (VELORA PERFUMES Logo) */}
          <button
            type="button"
            onClick={handleReturnEntrance}
            title="Return to Main Entrance View"
            className="pointer-events-auto glass-luxury px-3 sm:px-5 py-2 rounded-full shadow-luxury flex items-center gap-2.5 hover:border-[#B08738] hover:scale-[1.02] active:scale-[0.98] transition"
          >
            <div className="w-6 h-6 rounded-full bg-[#1A130D] text-[#DFBE7E] flex items-center justify-center font-display text-sm font-bold border border-[#C9A256]">
              V
            </div>
            <div className="text-left">
              <p className="font-display text-sm sm:text-lg font-bold tracking-[0.14em] text-[#1A130D] leading-none">
                VELORA PERFUMES
              </p>
              <p className="text-[8px] sm:text-[9px] tracking-[0.24em] text-[#8C6723] uppercase leading-none mt-0.5">
                Haute Parfumerie
              </p>
            </div>
          </button>

          {/* Primary Action Buttons (30 Perfumes, Intro, Shopping Bag) */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => openCollection('all')}
              className={`px-3 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.1em] uppercase transition flex items-center gap-1.5 shadow-sm hover:scale-[1.02] active:scale-[0.98] ${
                isCatalogOpen && activeCollectionFilter === 'all'
                  ? 'bg-[#1A130D] text-[#DFBE7E] border border-[#C9A256]'
                  : 'glass-luxury text-[#2E2217] hover:border-[#B08738]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5 text-[#B08738]" />
              <span>30 Perfumes</span>
            </button>

            <button
              type="button"
              onClick={replayIntro}
              title="Replay Cinematic Intro"
              className="glass-luxury px-3 sm:px-3.5 py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.1em] uppercase text-[#2E2217] hover:border-[#B08738] hover:scale-[1.02] active:scale-[0.98] transition flex items-center gap-1.5 shadow-sm"
            >
              <Film className="w-3.5 h-3.5 text-[#B08738]" />
              <span>Intro</span>
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open Shopping Bag"
              className="relative px-3 sm:px-4 py-2 rounded-full bg-[#1A130D] text-[#FFFDF9] border border-[#C9A256]/70 hover:bg-[#2E2217] hover:scale-[1.02] active:scale-[0.98] transition flex items-center gap-2 shadow-luxury"
            >
              <ShoppingBag className="w-4 h-4 text-[#DFBE7E]" />
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.1em] uppercase">
                Shopping Bag
              </span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C9A256] text-[#1A130D] text-[11px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {/* Collection Quick-Open & Gallery Navigation Bar */}
        <nav
          aria-label="Perfume Collections"
          className="pointer-events-auto flex flex-wrap items-center gap-1.5 max-w-full"
        >
          <button
            type="button"
            onClick={handleCenterIsland}
            className={`px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap flex items-center gap-1.5 transition hover:scale-[1.02] active:scale-[0.98] ${
              isCatalogOpen && activeCollectionFilter === 'center-island'
                ? 'bg-[#C9A256] text-[#1A130D] border border-[#FFFDF9] shadow-gold'
                : 'glass-dark-luxury text-[#DFBE7E] hover:border-[#DFBE7E]'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Center Island</span>
          </button>

          {COLLECTIONS.map((col) => {
            const isActive =
              isCatalogOpen && activeCollectionFilter === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleCollectionClick(col)}
                className={`px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap transition hover:scale-[1.02] active:scale-[0.98] ${
                  isActive
                    ? 'bg-[#1A130D] text-[#DFBE7E] border border-[#C9A256] shadow-luxury'
                    : 'glass-luxury text-[#2E2217] hover:border-[#B08738]'
                }`}
              >
                {col.shortName}{' '}
                <span
                  className={isActive ? 'text-[#EED9AE]' : 'text-[#8C6723]'}
                >
                  ({col.side === 'left' ? 'Left' : 'Right'})
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Bottom-left Subtle Navigation Guide */}
      <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-20 pointer-events-none hidden sm:block">
        <div className="glass-dark-luxury px-4 py-2.5 rounded-2xl text-[11px] text-[#FAF2E3]/90 space-y-0.5 max-w-xs">
          <p className="font-semibold text-[#DFBE7E] tracking-[0.14em] uppercase text-[10px]">
            Boutique Controls
          </p>
          <p>Arrow Keys or Diamond Pad: Walk</p>
          <p>Drag View: Look Around · Click Bottle: 360° Inspect</p>
        </div>
      </div>
    </>
  );
}

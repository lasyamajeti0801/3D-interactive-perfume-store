import React, { useMemo, useState } from 'react';
import { Check, Compass, Eye, ShoppingBag, Sparkles, X } from 'lucide-react';
import { COLLECTION_BY_ID, COLLECTIONS } from '../../data/collections';
import { PERFUMES, PRICING_CONFIG } from '../../data/perfumes';
import { CENTER_ISLAND_PERFUME_IDS } from '../../utils/perfumeLayout';
import { useShowroomStore } from '../../store/showroomStore';
import { useCartStore } from '../../store/cartStore';

/**
 * Luxury gallery drawer listing all 30 unique Velora perfumes,
 * Center Island featured creations, and all 6 left/right collections.
 * Allows instant 360° 3D inspection or quick Add to Bag.
 */
export function CatalogModal() {
  const isCatalogOpen = useShowroomStore((s) => s.isCatalogOpen);
  const activeCollection = useShowroomStore((s) => s.activeCollectionFilter);
  const setActiveCollection = useShowroomStore(
    (s) => s.setActiveCollectionFilter
  );
  const setCatalogOpen = useShowroomStore((s) => s.setCatalogOpen);
  const selectPerfume = useShowroomStore((s) => s.selectPerfume);
  const requestTeleport = useShowroomStore((s) => s.requestTeleport);

  const addItem = useCartStore((s) => s.addItem);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  const filtered = useMemo(() => {
    if (activeCollection === 'all') return PERFUMES;
    if (activeCollection === 'center-island') {
      return CENTER_ISLAND_PERFUME_IDS.map((id) =>
        PERFUMES.find((p) => p.id === id)
      ).filter(Boolean);
    }
    return PERFUMES.filter((p) => p.collection === activeCollection);
  }, [activeCollection]);

  if (!isCatalogOpen) return null;

  const activeMeta =
    activeCollection === 'center-island'
      ? {
          eyebrow: 'Central Circular Marble Island · Featured Showcase',
          title: 'Center Island Highlights',
          description:
            'Eight signature masterpieces curated atop Velora’s glowing central marble island.',
        }
      : activeCollection === 'all'
      ? {
          eyebrow: 'Maison Velora · 30 Signature Creations',
          title: 'Complete Fragrance Gallery',
          description:
            'Explore every bottle across the left and right boutique wings.',
        }
      : (() => {
          const col = COLLECTION_BY_ID[activeCollection];
          return {
            eyebrow: `${col?.side === 'left' ? 'Left-Side' : 'Right-Side'} Gallery · 5 Creations`,
            title: col?.name || 'Velora Collection',
            description: col?.description || '',
          };
        })();

  const handleSelectTab = (tabId) => {
    setActiveCollection(tabId);
    if (tabId === 'center-island') {
      requestTeleport({
        position: [0, 1.65, 3.6],
        yaw: 0,
        pitch: -0.04,
      });
    } else if (COLLECTION_BY_ID[tabId]) {
      const col = COLLECTION_BY_ID[tabId];
      const isLeft = col.side === 'left';
      requestTeleport({
        position: [isLeft ? -3.8 : 3.8, 1.65, col.zCenter],
        yaw: isLeft ? Math.PI / 2 : -Math.PI / 2,
        pitch: -0.02,
      });
    }
  };

  const handleQuickAdd = (e, perfume) => {
    e.stopPropagation();
    addItem(perfume, '50ml', 1);
    setRecentlyAddedId(perfume.id);
    setTimeout(() => {
      setRecentlyAddedId((cur) => (cur === perfume.id ? null : cur));
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1A130D]/65 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Velora Fragrance Catalogue"
    >
      <div className="w-full max-w-6xl h-full max-h-[90vh] rounded-3xl bg-[#FFFDF9] border border-[#C9A256]/50 shadow-luxury flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-8 py-5 border-b border-[#C9A256]/25 bg-gradient-to-r from-[#FAF2E3] via-[#FFFDF9] to-[#FAF2E3] flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8C6723] font-semibold">
              {activeMeta.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A130D]">
              {activeMeta.title}
            </h2>
            {activeMeta.description && (
              <p className="text-xs text-[#6A5640] mt-1">
                {activeMeta.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCatalogOpen(false)}
              className="px-4 py-2 rounded-full border border-[#C9A256]/45 bg-[#FFFDF9] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2E2217] hover:bg-[#F2E8D8] transition"
            >
              View in 3D Showroom
            </button>
            <button
              type="button"
              onClick={() => setCatalogOpen(false)}
              aria-label="Close catalogue"
              className="w-10 h-10 rounded-full border border-[#C9A256]/40 flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Collection Filter Tabs */}
        <div className="px-5 sm:px-8 py-3 border-b border-[#C9A256]/20 bg-[#FAF5EC]/70 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectTab('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition ${
              activeCollection === 'all'
                ? 'bg-[#1A130D] text-[#DFBE7E] border border-[#C9A256]'
                : 'bg-[#FFFDF9] text-[#4A3928] border border-[#C9A256]/30 hover:border-[#C9A256]'
            }`}
          >
            All 30 Perfumes
          </button>
          <button
            type="button"
            onClick={() => handleSelectTab('center-island')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase whitespace-nowrap flex items-center gap-1.5 transition ${
              activeCollection === 'center-island'
                ? 'bg-[#1A130D] text-[#DFBE7E] border border-[#C9A256]'
                : 'bg-[#FFFDF9] text-[#4A3928] border border-[#C9A256]/30 hover:border-[#C9A256]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#B08738]" />
            Center Island
          </button>
          {COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => handleSelectTab(col.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition ${
                activeCollection === col.id
                  ? 'bg-[#1A130D] text-[#DFBE7E] border border-[#C9A256]'
                  : 'bg-[#FFFDF9] text-[#4A3928] border border-[#C9A256]/30 hover:border-[#C9A256]'
              }`}
            >
              {col.shortName} ({col.side === 'left' ? 'Left' : 'Right'})
            </button>
          ))}
        </div>

        {/* Perfume Grid */}
        <div className="flex-1 overflow-y-auto luxury-scroll p-5 sm:p-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const added = recentlyAddedId === p.id;
            return (
              <div
                key={p.id}
                onClick={() => selectPerfume(p.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectPerfume(p.id);
                  }
                }}
                className="group cursor-pointer text-left rounded-2xl bg-[#FAF4E8]/60 hover:bg-[#FFFDF9] border border-[#C9A256]/30 hover:border-[#C9A256] p-3.5 transition shadow-sm hover:shadow-luxury flex flex-col"
              >
                <div className="relative w-full aspect-[5/6] rounded-xl overflow-hidden bg-[#FFFDF9] border border-[#C9A256]/20 mb-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#1A130D]/80 text-[#DFBE7E] text-[9px] uppercase tracking-widest flex items-center gap-1 opacity-90 group-hover:opacity-100 transition">
                    <Eye className="w-3 h-3" /> 360°
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#8C6723] font-semibold">
                  <span>{p.collection}</span>
                  <span>#{p.id}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#1A130D] mt-0.5 group-hover:text-[#8C6723] transition">
                  {p.name}
                </h3>
                <p className="text-[11px] text-[#6A5640] line-clamp-2 mt-1 flex-1">
                  {p.description}
                </p>

                <div className="mt-3 pt-2.5 border-t border-[#C9A256]/20 flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold text-[#2E2217]">
                    {PRICING_CONFIG.symbol}
                    {p.price50ml.toLocaleString('en-IN')}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, p)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-semibold flex items-center gap-1 transition ${
                        added
                          ? 'bg-emerald-800 text-white'
                          : 'bg-[#1A130D] text-[#DFBE7E] hover:bg-[#2E2217]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="w-3 h-3" /> Added
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3 h-3" /> Add
                        </>
                      )}
                    </button>

                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-[#8C6723]">
                      <Sparkles className="w-3 h-3" /> Select
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

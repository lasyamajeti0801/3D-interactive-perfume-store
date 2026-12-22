import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { PERFUME_BY_ID, PRICING_CONFIG } from '../../data/perfumes';
import { COLLECTION_BY_ID } from '../../data/collections';
import { useShowroomStore } from '../../store/showroomStore';
import { useCartStore } from '../../store/cartStore';
import { ProductViewer } from '../ProductViewer/ProductViewer';

/**
 * Full-screen luxury 360° Product Inspection Overlay.
 * Smoothly brings the selected perfume into focus over a dimmed/blurred
 * showroom background, and restores exact camera position & angle on return.
 */
export function ProductDetailsModal() {
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);
  const closeProductViewer = useShowroomStore((s) => s.closeProductViewer);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const perfume = selectedPerfumeId ? PERFUME_BY_ID[selectedPerfumeId] : null;
  const collection = perfume ? COLLECTION_BY_ID[perfume.collection] : null;

  const [selectedSize, setSelectedSize] = useState('50ml');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const backdropRef = useRef(null);
  const cardRef = useRef(null);
  const isClosingRef = useRef(false);

  // Reset options and smoothly animate selected perfume into focus
  useEffect(() => {
    if (perfume) {
      isClosingRef.current = false;
      setSelectedSize('50ml');
      setQuantity(1);
      setJustAdded(false);

      if (backdropRef.current && cardRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: 'power2.out' }
        );
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, scale: 0.94, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: 'power3.out' }
        );
      }
    }
  }, [perfume]);

  if (!perfume) return null;

  const handleSmoothReturn = () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    if (backdropRef.current && cardRef.current) {
      gsap.to(cardRef.current, {
        opacity: 0,
        scale: 0.95,
        y: 12,
        duration: 0.25,
        ease: 'power2.in',
      });
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: () => closeProductViewer(),
      });
    } else {
      closeProductViewer();
    }
  };

  const activeSizeObj =
    perfume.sizes.find((s) => s.label === selectedSize) || perfume.sizes[0];
  const displayPrice = activeSizeObj.price;

  const handleAddToCart = () => {
    addItem(perfume, selectedSize, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    addItem(perfume, selectedSize, quantity);
    openCart();
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1A130D]/72 backdrop-blur-md p-2 sm:p-5 lg:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${perfume.name} 3D Product View`}
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-6xl h-full max-h-[94vh] rounded-3xl overflow-hidden bg-[#FFFDF9] border border-[#C9A256]/50 shadow-luxury flex flex-col lg:flex-row"
      >
        {/* Top-right Back to Showroom & Close buttons */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleSmoothReturn}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A130D]/85 hover:bg-[#1A130D] text-[#FFFDF9] border border-[#DFBE7E]/50 text-xs font-medium tracking-[0.14em] uppercase transition shadow-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#DFBE7E]" />
            <span className="hidden sm:inline">Back to Showroom</span>
            <span className="sm:hidden">Back</span>
          </button>
          <button
            type="button"
            onClick={handleSmoothReturn}
            aria-label="Close product view and return to showroom"
            className="w-9 h-9 rounded-full bg-[#1A130D]/85 hover:bg-[#1A130D] text-[#FFFDF9] border border-[#DFBE7E]/50 flex items-center justify-center transition shadow-lg"
          >
            <X className="w-4 h-4 text-[#DFBE7E]" />
          </button>
        </div>

        {/* Left Column: True 360° 3D Interactive Viewer */}
        <div className="w-full lg:w-[52%] lg:h-full border-b lg:border-b-0 lg:border-r border-[#C9A256]/25">
          <ProductViewer perfume={perfume} />
        </div>

        {/* Right Column: Luxury Fragrance Specifications & Shopping Controls */}
        <div className="w-full lg:w-[48%] flex-1 overflow-y-auto luxury-scroll p-5 sm:p-7 lg:p-9 bg-gradient-to-b from-[#FFFDF9] to-[#FAF3E6] flex flex-col justify-between gap-5">
          <div>
            {/* High-Quality Bottle Portrait + Collection & Availability Header */}
            <div className="flex items-start gap-4 pr-24 sm:pr-44">
              <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl overflow-hidden bg-[#FFFDF9] border border-[#C9A256]/45 shadow-sm shrink-0">
                <img
                  src={perfume.image}
                  alt={perfume.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E8D8] border border-[#C9A256]/40 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C6723]">
                    <Sparkles className="w-3 h-3" />
                    {collection?.name}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-950/5 border border-emerald-700/25 text-[11px] font-medium text-emerald-800">
                    {perfume.availability}
                  </span>
                </div>

                {/* Product Name & Family */}
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1A130D] mt-2.5 leading-none">
                  {perfume.name}
                </h1>
                <p className="text-xs uppercase tracking-[0.22em] text-[#8C6723] mt-1.5 font-medium">
                  {perfume.category} · {perfume.concentration}
                </p>
              </div>
            </div>

            {/* Price in INR */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-3xl sm:text-4xl font-bold text-[#2E2217]">
                {PRICING_CONFIG.symbol}
                {displayPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-[#6A5640]">
                ({selectedSize} · Sample boutique price)
              </span>
            </div>

            {/* Description */}
            <p className="mt-4 text-sm sm:text-[15px] text-[#4A3928] leading-relaxed">
              {perfume.description}
            </p>

            {/* Fragrance Olfactory Pyramid */}
            <div className="mt-5 p-4 rounded-2xl bg-[#FFFDF9]/90 border border-[#C9A256]/30 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#8C6723]">
                Olfactory Architecture
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#8C6723] font-semibold">
                    Top Notes
                  </span>
                  <span className="text-[#2E2217] font-medium leading-snug block mt-0.5">
                    {perfume.topNotes.join(', ')}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#8C6723] font-semibold">
                    Heart Notes
                  </span>
                  <span className="text-[#2E2217] font-medium leading-snug block mt-0.5">
                    {perfume.heartNotes.join(', ')}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-[#8C6723] font-semibold">
                    Base Notes
                  </span>
                  <span className="text-[#2E2217] font-medium leading-snug block mt-0.5">
                    {perfume.baseNotes.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Size & Quantity Selection */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Size Options */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#8C6723] font-semibold mb-2">
                  Select Bottle Size
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {perfume.sizes.map((s) => {
                    const active = selectedSize === s.label;
                    return (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => setSelectedSize(s.label)}
                        className={`px-3 py-2.5 rounded-xl border text-left transition ${
                          active
                            ? 'bg-[#1A130D] text-[#FFFDF9] border-[#C9A256] shadow-md'
                            : 'bg-[#FFFDF9] text-[#2E2217] border-[#C9A256]/35 hover:border-[#C9A256]'
                        }`}
                      >
                        <div className="text-xs font-bold tracking-wider uppercase">
                          {s.label}
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            active ? 'text-[#DFBE7E]' : 'text-[#8C6723]'
                          }`}
                        >
                          {PRICING_CONFIG.symbol}
                          {s.price.toLocaleString('en-IN')}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#8C6723] font-semibold mb-2">
                  Quantity
                </label>
                <div className="inline-flex items-center justify-between w-full h-[54px] px-3 rounded-xl bg-[#FFFDF9] border border-[#C9A256]/35">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-display text-xl font-bold text-[#1A130D]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#2E2217] hover:bg-[#F2E8D8] transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-3 border-t border-[#C9A256]/25 flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl font-semibold text-xs tracking-[0.18em] uppercase transition shadow-md ${
                  justAdded
                    ? 'bg-emerald-800 text-white'
                    : 'bg-gradient-to-r from-[#C9A256] via-[#DFBE7E] to-[#B08738] text-[#1A130D] hover:brightness-105'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#1A130D] hover:bg-[#2E2217] text-[#FFFDF9] border border-[#C9A256]/50 font-semibold text-xs tracking-[0.18em] uppercase transition shadow-md"
              >
                <Zap className="w-4 h-4 text-[#DFBE7E]" />
                <span>Buy Now</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleSmoothReturn}
              className="w-full py-2.5 rounded-xl border border-[#C9A256]/40 text-[#4A3928] hover:bg-[#F2E8D8]/70 text-xs font-semibold tracking-[0.18em] uppercase transition"
            >
              Back to Showroom
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

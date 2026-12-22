import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ShowroomCanvas } from './components/Showroom/ShowroomCanvas';
import { IntroSequence } from './components/IntroSequence/IntroSequence';
import { DirectionalControls } from './components/DirectionalControls/DirectionalControls';
import { ShowroomHUD } from './components/Navigation/ShowroomHUD';
import { CatalogModal } from './components/Navigation/CatalogModal';
import { ProductDetailsModal } from './components/ProductDetails/ProductDetails';
import { CartToast, ShoppingCartDrawer } from './components/ShoppingCart/ShoppingCart';
import { PERFUME_BY_SLUG } from './data/perfumes';
import { useShowroomStore } from './store/showroomStore';
import { useCartStore } from './store/cartStore';

function ShowroomExperience({ initialMode = 'home' }) {
  const { slug } = useParams();
  const phase = useShowroomStore((s) => s.phase);
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);
  const skipIntro = useShowroomStore((s) => s.skipIntro);
  const selectPerfume = useShowroomStore((s) => s.selectPerfume);
  const openCart = useCartStore((s) => s.openCart);

  // Allow scroll trigger during intro so scrolling initiates Clip 1 once;
  // lock document scrolling once inside the 3D showroom.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (phase === 'intro') {
      window.scrollTo(0, 0);
      html.style.overflowY = 'auto';
      body.style.overflowY = 'auto';
    } else {
      window.scrollTo(0, 0);
      html.style.overflowY = 'hidden';
      body.style.overflowY = 'hidden';
    }
  }, [phase]);

  // Support deep links like /showroom, /product/royal-oud, or /cart
  useEffect(() => {
    if (initialMode === 'product' && slug) {
      const target = PERFUME_BY_SLUG[slug];
      if (target) {
        skipIntro();
        selectPerfume(target.id);
      }
    } else if (initialMode === 'cart') {
      skipIntro();
      openCart();
    } else if (initialMode === 'showroom') {
      skipIntro();
    }
  }, [initialMode, slug, skipIntro, selectPerfume, openCart]);

  return (
    <main
      className={`relative w-full bg-[#1A130D] ${
        phase === 'intro' ? 'min-h-screen' : 'h-screen overflow-hidden'
      }`}
    >
      {/* Real-time 3D Ivory & Champagne-Gold Perfume Showroom (pre-warms behind intro) */}
      <ShowroomCanvas />

      {/* Seamless Autoplay Clip 1 Cinematic Introduction */}
      <IntroSequence />

      {/* Interactive Showroom UI Overlays (directly in root stacking context above z-10 canvas) */}
      {phase === 'showroom' && (
        <>
          <ShowroomHUD />
          {!selectedPerfumeId && <DirectionalControls />}
          <ProductDetailsModal />
          <CatalogModal />
        </>
      )}

      {/* Persistent Shopping Cart Drawer & Toast */}
      <ShoppingCartDrawer />
      <CartToast />
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<ShowroomExperience initialMode="home" />} />
        <Route
          path="/showroom"
          element={<ShowroomExperience initialMode="showroom" />}
        />
        <Route
          path="/product/:slug"
          element={<ShowroomExperience initialMode="product" />}
        />
        <Route
          path="/cart"
          element={<ShowroomExperience initialMode="cart" />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

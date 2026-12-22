import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { IntroSequence } from './components/IntroSequence/IntroSequence';
import { LoadingScreen } from './components/LoadingScreen/LoadingScreen';
import { useShowroomStore } from './store/showroomStore';
import { useCartStore } from './store/cartStore';

const loadShowroomCanvas = () => import('./components/Showroom/ShowroomCanvas');
const loadShowroomHUD = () => import('./components/Navigation/ShowroomHUD');
const loadDirectionalControls = () =>
  import('./components/DirectionalControls/DirectionalControls');
const loadCatalogModal = () => import('./components/Navigation/CatalogModal');
const loadProductDetailsModal = () =>
  import('./components/ProductDetails/ProductDetails');
const loadShoppingCart = () => import('./components/ShoppingCart/ShoppingCart');

const ShowroomCanvas = lazy(() =>
  loadShowroomCanvas().then((m) => ({ default: m.ShowroomCanvas }))
);
const ShowroomHUD = lazy(() =>
  loadShowroomHUD().then((m) => ({ default: m.ShowroomHUD }))
);
const DirectionalControls = lazy(() =>
  loadDirectionalControls().then((m) => ({ default: m.DirectionalControls }))
);
const CatalogModal = lazy(() =>
  loadCatalogModal().then((m) => ({ default: m.CatalogModal }))
);
const ProductDetailsModal = lazy(() =>
  loadProductDetailsModal().then((m) => ({ default: m.ProductDetailsModal }))
);
const ShoppingCartDrawer = lazy(() =>
  loadShoppingCart().then((m) => ({ default: m.ShoppingCartDrawer }))
);
const CartToast = lazy(() =>
  loadShoppingCart().then((m) => ({ default: m.CartToast }))
);

function ShowroomExperience({ initialMode = 'home' }) {
  const { slug } = useParams();
  const phase = useShowroomStore((s) => s.phase);
  const introAssetsReady = useShowroomStore((s) => s.introAssetsReady);
  const isIntroPlaying = useShowroomStore((s) => s.isIntroPlaying);
  const introTransitioning = useShowroomStore((s) => s.introTransitioning);
  const showroomReady = useShowroomStore((s) => s.showroomReady);
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);
  const isCatalogOpen = useShowroomStore((s) => s.isCatalogOpen);
  const skipIntro = useShowroomStore((s) => s.skipIntro);
  const selectPerfume = useShowroomStore((s) => s.selectPerfume);
  const openCart = useCartStore((s) => s.openCart);
  const isCartOpen = useCartStore((s) => s.isOpen);
  const hasCartToast = useCartStore((s) => Boolean(s.lastAddedToast));

  // Defer heavy 3D bundle download & WebGL mount until intro poster + video are ready
  const [mountShowroom, setMountShowroom] = useState(
    initialMode !== 'home'
  );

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
      import('./data/perfumes').then(({ PERFUME_BY_SLUG }) => {
        const target = PERFUME_BY_SLUG[slug];
        if (target) {
          skipIntro();
          selectPerfume(target.id);
        }
      });
    } else if (initialMode === 'cart') {
      skipIntro();
      openCart();
    } else if (initialMode === 'showroom') {
      skipIntro();
    }
  }, [initialMode, slug, skipIntro, selectPerfume, openCart]);

  // Background lazy-prefetch of 3D showroom & HUD chunks once intro assets are ready
  useEffect(() => {
    if (phase === 'showroom' || introTransitioning) {
      setMountShowroom(true);
      return undefined;
    }

    if (!introAssetsReady) return undefined;

    // Prefetch chunks silently over network without blocking the intro video
    loadShowroomCanvas();
    loadShowroomHUD();
    loadDirectionalControls();

    // Only mount WebGL canvas early while paused on Frame 0 (never mid-video playback)
    if (!isIntroPlaying && !mountShowroom) {
      const timer = window.setTimeout(() => {
        if (!useShowroomStore.getState().isIntroPlaying) {
          setMountShowroom(true);
        }
      }, 350);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [phase, introAssetsReady, isIntroPlaying, introTransitioning, mountShowroom]);

  // Prefetch secondary modals lazily once inside the showroom
  useEffect(() => {
    if (phase !== 'showroom') return undefined;
    const idle =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(
            () => {
              loadCatalogModal();
              loadProductDetailsModal();
              loadShoppingCart();
            },
            { timeout: 1500 }
          )
        : window.setTimeout(() => {
            loadCatalogModal();
            loadProductDetailsModal();
            loadShoppingCart();
          }, 500);

    return () => {
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, [phase]);

  const showLoader =
    (phase === 'intro' && !introAssetsReady) ||
    (phase === 'showroom' && !showroomReady);

  return (
    <main
      className={`relative w-full bg-[#1A130D] ${
        phase === 'intro' ? 'min-h-screen' : 'h-screen overflow-hidden'
      }`}
    >
      {/* Branded Velvet & Champagne-Gold Loading Veil while opening assets buffer */}
      <LoadingScreen
        visible={showLoader}
        statusText={
          phase === 'showroom'
            ? 'Entering Maison Velora'
            : 'Preparing Maison Velora'
        }
      />

      {/* Lazy-Loaded Real-Time 3D Perfume Showroom */}
      {mountShowroom && (
        <Suspense fallback={null}>
          <ShowroomCanvas />
        </Suspense>
      )}

      {/* Scroll-Triggered Clip 1 Cinematic Introduction */}
      <IntroSequence />

      {/* Interactive Showroom UI Overlays (lazy-loaded, mounted upon showroom entry) */}
      {phase === 'showroom' && (
        <Suspense fallback={null}>
          <ShowroomHUD />
          {!selectedPerfumeId && <DirectionalControls />}
          {selectedPerfumeId && <ProductDetailsModal />}
          {isCatalogOpen && <CatalogModal />}
        </Suspense>
      )}

      {/* Lazy-Loaded Shopping Bag Drawer & Toast (mounted on demand) */}
      {(isCartOpen || hasCartToast) && (
        <Suspense fallback={null}>
          {isCartOpen && <ShoppingCartDrawer />}
          {hasCartToast && <CartToast />}
        </Suspense>
      )}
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

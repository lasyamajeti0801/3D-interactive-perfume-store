import { create } from 'zustand';

// Matches the centered entrance vista inside the glass doors as Clip 1 concludes
export const ENTRANCE_START_POSE = {
  position: [0, 1.65, 9.55],
  yaw: 0, // facing -Z (central marble island & rear VELORA branding wall)
  pitch: -0.02,
};

// Resting centered entrance vista inside the showroom
export const DEFAULT_PLAYER_POSE = {
  position: [0, 1.65, 8.6],
  yaw: 0, // facing -Z (central marble island & rear VELORA branding wall)
  pitch: -0.02,
};

export const useShowroomStore = create((set, get) => ({
  // Phase: 'intro' | 'showroom'
  phase: 'intro',
  introAssetsReady: false,
  isIntroPlaying: false,
  introTransitioning: false,
  showroomReady: false,

  // Active selected perfume ID (null when walking in showroom)
  selectedPerfumeId: null,
  hoveredPerfumeId: null,
  isCatalogOpen: false,
  activeCollectionFilter: 'all',

  // Saved camera pose so returning from 360° viewer restores exact position & direction
  playerPose: { ...DEFAULT_PLAYER_POSE },
  savedPoseBeforeProduct: null,

  // Live directional movement input state shared across keyboard + 4 on-screen arrow buttons
  moveInput: {
    forward: false,
    backward: false,
    left: false,
    right: false,
  },

  // Optional teleport request (from Collection quick-nav pills)
  teleportTarget: null,

  setPhase: (phase) => set({ phase }),
  setIntroAssetsReady: (introAssetsReady) => set({ introAssetsReady }),
  setIsIntroPlaying: (isIntroPlaying) => set({ isIntroPlaying }),
  setIntroTransitioning: (introTransitioning) => set({ introTransitioning }),
  setShowroomReady: (showroomReady) => set({ showroomReady }),

  skipIntro: () =>
    set({
      phase: 'showroom',
      introAssetsReady: true,
      isIntroPlaying: false,
      introTransitioning: false,
      playerPose: { ...DEFAULT_PLAYER_POSE },
    }),

  completeIntro: () =>
    set({
      phase: 'showroom',
      introAssetsReady: true,
      isIntroPlaying: false,
      introTransitioning: false,
      playerPose: { ...DEFAULT_PLAYER_POSE },
    }),

  replayIntro: () =>
    set({
      phase: 'intro',
      isIntroPlaying: false,
      introTransitioning: false,
      selectedPerfumeId: null,
      isCatalogOpen: false,
      playerPose: { ...DEFAULT_PLAYER_POSE },
    }),

  setHoveredPerfumeId: (hoveredPerfumeId) => set({ hoveredPerfumeId }),

  selectPerfume: (perfumeId) => {
    const currentPose = get().playerPose;
    set({
      selectedPerfumeId: perfumeId,
      hoveredPerfumeId: null,
      isCatalogOpen: false,
      savedPoseBeforeProduct: {
        position: [...currentPose.position],
        yaw: currentPose.yaw,
        pitch: currentPose.pitch,
      },
    });
  },

  closeProductViewer: () => {
    const saved = get().savedPoseBeforeProduct;
    set({
      selectedPerfumeId: null,
      playerPose: saved ? { ...saved } : get().playerPose,
      savedPoseBeforeProduct: null,
    });
  },

  setCatalogOpen: (isCatalogOpen, collectionFilter) =>
    set((state) => ({
      isCatalogOpen,
      activeCollectionFilter:
        collectionFilter !== undefined
          ? collectionFilter
          : isCatalogOpen
          ? state.activeCollectionFilter
          : 'all',
    })),

  openCollection: (collectionFilter = 'all') =>
    set({
      isCatalogOpen: true,
      activeCollectionFilter: collectionFilter,
    }),

  setActiveCollectionFilter: (activeCollectionFilter) =>
    set({ activeCollectionFilter }),

  setPlayerPose: (pose) => set({ playerPose: pose }),

  setMoveDirection: (dir, active) =>
    set((state) => {
      if (state.moveInput[dir] === active) return state;
      return {
        moveInput: {
          ...state.moveInput,
          [dir]: active,
        },
      };
    }),

  clearMoveInputs: () =>
    set({
      moveInput: {
        forward: false,
        backward: false,
        left: false,
        right: false,
      },
    }),

  requestTeleport: (pose) => set({ teleportTarget: { ...pose, id: Date.now() } }),
  clearTeleport: () => set({ teleportTarget: null }),
}));

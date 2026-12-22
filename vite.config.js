import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    chunkSizeWarningLimit: 1500,
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (dep) =>
            !dep.includes('three-') &&
            !dep.includes('ShowroomCanvas') &&
            !dep.includes('PerfumeBottleModel') &&
            !dep.includes('CatalogModal') &&
            !dep.includes('ProductDetails') &&
            !dep.includes('ShoppingCart')
        ),
    },
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'zustand', 'gsap'],
        },
      },
    },
  },
});

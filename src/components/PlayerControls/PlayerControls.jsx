import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_PLAYER_POSE,
  ENTRANCE_START_POSE,
  useShowroomStore,
} from '../../store/showroomStore';
import { resolveShowroomCollision } from '../../utils/collision';

const EYE_HEIGHT = 1.65;
const MOVE_SPEED = 3.6; // m/s natural boutique walking pace
const LOOK_SENSITIVITY = 0.0038;
const PITCH_LIMIT = 0.58;
const ENTRANCE_GLIDE_DURATION = 1.35;

/**
 * First-person showroom navigation controller.
 * Combines keyboard Arrow keys (+ WASD), on-screen 4-way diamond controls,
 * smooth mouse/touch drag look-around, collision sliding, pose restoration,
 * and a seamless entrance glide from the doorway into the showroom interior.
 */
export function PlayerControls() {
  const { camera, gl } = useThree();

  const phase = useShowroomStore((s) => s.phase);
  const introTransitioning = useShowroomStore((s) => s.introTransitioning);
  const selectedPerfumeId = useShowroomStore((s) => s.selectedPerfumeId);
  const isCatalogOpen = useShowroomStore((s) => s.isCatalogOpen);
  const playerPose = useShowroomStore((s) => s.playerPose);
  const teleportTarget = useShowroomStore((s) => s.teleportTarget);
  const clearTeleport = useShowroomStore((s) => s.clearTeleport);
  const setPlayerPose = useShowroomStore((s) => s.setPlayerPose);
  const setMoveDirection = useShowroomStore((s) => s.setMoveDirection);
  const clearMoveInputs = useShowroomStore((s) => s.clearMoveInputs);

  // Live mutable navigation state to avoid React re-renders per frame
  const posRef = useRef(new THREE.Vector3(...playerPose.position));
  const velRef = useRef(new THREE.Vector2(0, 0));
  const yawRef = useRef(playerPose.yaw);
  const pitchRef = useRef(playerPose.pitch);
  const targetYawRef = useRef(playerPose.yaw);
  const targetPitchRef = useRef(playerPose.pitch);

  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const lastSyncTimeRef = useRef(0);
  const prevSelectedRef = useRef(selectedPerfumeId);
  const prevPhaseRef = useRef(phase);
  const prevTransitioningRef = useRef(introTransitioning);
  const entranceGlideRef = useRef({ active: false, elapsed: 0 });

  const isActive =
    phase === 'showroom' && !selectedPerfumeId && !isCatalogOpen;

  // Start the continuous forward entrance glide as Clip 1 begins its cross-dissolve
  useEffect(() => {
    if (!prevTransitioningRef.current && introTransitioning) {
      posRef.current.set(...ENTRANCE_START_POSE.position);
      yawRef.current = ENTRANCE_START_POSE.yaw;
      pitchRef.current = ENTRANCE_START_POSE.pitch;
      targetYawRef.current = ENTRANCE_START_POSE.yaw;
      targetPitchRef.current = ENTRANCE_START_POSE.pitch;
      velRef.current.set(0, 0);
      entranceGlideRef.current = { active: true, elapsed: 0 };
    }
    prevTransitioningRef.current = introTransitioning;
  }, [introTransitioning]);

  // Match Clip 1's centered entrance view when skipping or completing intro without active glide
  useEffect(() => {
    if (prevPhaseRef.current === 'intro' && phase === 'showroom') {
      if (!entranceGlideRef.current.active) {
        const saved = useShowroomStore.getState().playerPose;
        posRef.current.set(...saved.position);
        yawRef.current = saved.yaw;
        pitchRef.current = saved.pitch;
        targetYawRef.current = saved.yaw;
        targetPitchRef.current = saved.pitch;
        velRef.current.set(0, 0);
      }
    } else if (phase === 'intro' && !introTransitioning) {
      entranceGlideRef.current.active = false;
    }
    prevPhaseRef.current = phase;
  }, [phase, introTransitioning]);

  // Restore exact camera position and direction when closing the 360° product viewer
  useEffect(() => {
    if (prevSelectedRef.current !== null && selectedPerfumeId === null) {
      const saved = useShowroomStore.getState().playerPose;
      posRef.current.set(...saved.position);
      yawRef.current = saved.yaw;
      pitchRef.current = saved.pitch;
      targetYawRef.current = saved.yaw;
      targetPitchRef.current = saved.pitch;
      velRef.current.set(0, 0);
    }
    prevSelectedRef.current = selectedPerfumeId;
  }, [selectedPerfumeId]);

  // Handle collection quick-navigation teleport requests
  useEffect(() => {
    if (!teleportTarget) return;
    entranceGlideRef.current.active = false;
    const [cx, cz] = resolveShowroomCollision(
      teleportTarget.position[0],
      teleportTarget.position[2]
    );
    posRef.current.set(cx, EYE_HEIGHT, cz);
    yawRef.current = teleportTarget.yaw;
    pitchRef.current = teleportTarget.pitch ?? -0.02;
    targetYawRef.current = teleportTarget.yaw;
    targetPitchRef.current = teleportTarget.pitch ?? -0.02;
    velRef.current.set(0, 0);
    setPlayerPose({
      position: [cx, EYE_HEIGHT, cz],
      yaw: yawRef.current,
      pitch: pitchRef.current,
    });
    clearTeleport();
  }, [teleportTarget, clearTeleport, setPlayerPose]);

  // Keyboard Arrow (+ WASD) movement listeners
  useEffect(() => {
    const mapKeyToDir = (code) => {
      switch (code) {
        case 'ArrowUp':
        case 'KeyW':
          return 'forward';
        case 'ArrowDown':
        case 'KeyS':
          return 'backward';
        case 'ArrowLeft':
        case 'KeyA':
          return 'left';
        case 'ArrowRight':
        case 'KeyD':
          return 'right';
        default:
          return null;
      }
    };

    const onKeyDown = (e) => {
      if (!useShowroomStore.getState().selectedPerfumeId && useShowroomStore.getState().phase === 'showroom') {
        const dir = mapKeyToDir(e.code);
        if (dir) {
          e.preventDefault();
          setMoveDirection(dir, true);
        }
      }
    };

    const onKeyUp = (e) => {
      const dir = mapKeyToDir(e.code);
      if (dir) {
        setMoveDirection(dir, false);
      }
    };

    const onBlur = () => {
      clearMoveInputs();
      isDraggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [setMoveDirection, clearMoveInputs]);

  // Mouse & touch drag look-around on canvas element
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      if (!isActive) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') {
        return;
      }
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (!isDraggingRef.current || !isActive) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      targetYawRef.current += dx * LOOK_SENSITIVITY;
      targetPitchRef.current = Math.max(
        -PITCH_LIMIT,
        Math.min(PITCH_LIMIT, targetPitchRef.current + dy * LOOK_SENSITIVITY)
      );
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, isActive]);

  // Frame loop: smooth entrance glide + acceleration/deceleration + collision + camera sync
  useFrame((state, rawDelta) => {
    if (phase !== 'showroom' && !introTransitioning) return;
    const delta = Math.min(rawDelta, 0.05);

    // Smoothly interpolate camera rotation
    const rotAlpha = 1 - Math.exp(-16 * delta);
    yawRef.current += (targetYawRef.current - yawRef.current) * rotAlpha;
    pitchRef.current += (targetPitchRef.current - pitchRef.current) * rotAlpha;

    if (entranceGlideRef.current.active) {
      const { moveInput } = useShowroomStore.getState();
      const userInteracting =
        isActive &&
        (isDraggingRef.current ||
          moveInput.forward ||
          moveInput.backward ||
          moveInput.left ||
          moveInput.right);

      if (userInteracting) {
        entranceGlideRef.current.active = false;
      } else {
        entranceGlideRef.current.elapsed += delta;
        const progress = Math.min(
          1,
          entranceGlideRef.current.elapsed / ENTRANCE_GLIDE_DURATION
        );
        // Smooth cubic ease-out deceleration into the central boutique vista
        const eased = 1 - Math.pow(1 - progress, 3);
        const startZ = ENTRANCE_START_POSE.position[2];
        const endZ = DEFAULT_PLAYER_POSE.position[2];
        posRef.current.set(
          DEFAULT_PLAYER_POSE.position[0],
          EYE_HEIGHT,
          startZ + (endZ - startZ) * eased
        );

        if (progress >= 1) {
          entranceGlideRef.current.active = false;
          setPlayerPose({ ...DEFAULT_PLAYER_POSE });
        }
      }
    }

    if (isActive && !entranceGlideRef.current.active) {
      const { moveInput } = useShowroomStore.getState();
      const forwardAmt =
        (moveInput.forward ? 1 : 0) - (moveInput.backward ? 1 : 0);
      const strafeAmt =
        (moveInput.right ? 1 : 0) - (moveInput.left ? 1 : 0);

      let targetVx = 0;
      let targetVz = 0;

      if (forwardAmt !== 0 || strafeAmt !== 0) {
        // Camera forward in XZ plane: (-sin(yaw), -cos(yaw))
        const sinY = Math.sin(yawRef.current);
        const cosY = Math.cos(yawRef.current);

        const fx = -sinY;
        const fz = -cosY;
        const rx = cosY;
        const rz = -sinY;

        let dirX = fx * forwardAmt + rx * strafeAmt;
        let dirZ = fz * forwardAmt + rz * strafeAmt;
        const len = Math.hypot(dirX, dirZ) || 1;
        dirX /= len;
        dirZ /= len;

        targetVx = dirX * MOVE_SPEED;
        targetVz = dirZ * MOVE_SPEED;
      }

      const accel =
        targetVx !== 0 || targetVz !== 0
          ? 1 - Math.exp(-9 * delta)
          : 1 - Math.exp(-11 * delta);

      velRef.current.x += (targetVx - velRef.current.x) * accel;
      velRef.current.y += (targetVz - velRef.current.y) * accel;

      if (Math.hypot(velRef.current.x, velRef.current.y) > 0.002) {
        const nextX = posRef.current.x + velRef.current.x * delta;
        const nextZ = posRef.current.z + velRef.current.y * delta;
        const [resolvedX, resolvedZ] = resolveShowroomCollision(nextX, nextZ);
        posRef.current.set(resolvedX, EYE_HEIGHT, resolvedZ);
      }
    }

    // Apply pose to Three.js camera using YXZ Euler order (FPS standard)
    camera.position.copy(posRef.current);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;

    // Periodically persist latest pose in Zustand so selecting a bottle captures exact view
    const elapsed = state.clock.elapsedTime;
    if (isActive && elapsed - lastSyncTimeRef.current > 0.12) {
      lastSyncTimeRef.current = elapsed;
      setPlayerPose({
        position: [posRef.current.x, EYE_HEIGHT, posRef.current.z],
        yaw: yawRef.current,
        pitch: pitchRef.current,
      });
    }
  });

  return null;
}

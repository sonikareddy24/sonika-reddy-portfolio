import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

type AnimPhase = 'idle' | 'expanding' | 'holding' | 'contracting';

const HeroNeuralCore: React.FC = () => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const overlayMountRef = useRef<HTMLDivElement | null>(null);

  const { reduceMotion, theme } = useTheme();
  const [pulseCount, setPulseCount] = useState(0);
  const [overlayActive, setOverlayActive] = useState(false);

  const animRef = useRef<{
    phase: AnimPhase;
    phaseStart: number;
    currentT: number; // 0 = resting in hero slot, 1 = full-page expanded
    startT: number;
  }>({
    phase: 'idle',
    phaseStart: 0,
    currentT: 0,
    startT: 0,
  });

  const isLowPower =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2;

  // Resting inline sphere in Hero slot
  useEffect(() => {
    if (reduceMotion || isLowPower) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const accentHex =
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C6FF3D';
    const color = new THREE.Color(accentHex);

    const icoGeo = new THREE.IcosahedronGeometry(1.32, 1);
    const wireGeo = new THREE.WireframeGeometry(icoGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
    });
    const wireframe = new THREE.LineSegments(wireGeo, wireMat);
    scene.add(wireframe);

    const innerGeo = new THREE.IcosahedronGeometry(0.62, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerCore);

    let targetRotX = 0;
    let targetRotY = 0;
    let isVisible = true;

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = nx * 0.9;
      targetRotX = ny * 0.6;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible || document.hidden || animRef.current.phase !== 'idle') return;

      wireframe.rotation.y += (targetRotY - wireframe.rotation.y) * 0.05 + 0.004;
      wireframe.rotation.x += (targetRotX - wireframe.rotation.x) * 0.05 + 0.002;
      innerCore.rotation.y -= 0.008;
      innerCore.rotation.x += 0.005;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      icoGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reduceMotion, isLowPower, theme]);

  // Full-page expansion overlay sphere
  useEffect(() => {
    if (!overlayActive || reduceMotion || isLowPower) return;
    const container = overlayMountRef.current;
    if (!container) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, vw / vh, 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh);
    container.appendChild(renderer.domElement);

    const accentHex =
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#C6FF3D';
    const color = new THREE.Color(accentHex);

    const icoGeo = new THREE.IcosahedronGeometry(1, 2);
    const wireGeo = new THREE.WireframeGeometry(icoGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
    });
    const wireframe = new THREE.LineSegments(wireGeo, wireMat);
    scene.add(wireframe);

    const innerGeo = new THREE.IcosahedronGeometry(0.48, 1);
    const innerMat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerCore);

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      renderer.setSize(vw, vh);
    };
    window.addEventListener('resize', onResize);

    const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const EXPAND_DUR = 680;
    const HOLD_DUR = 460;
    const CONTRACT_DUR = 720;

    let rafId = 0;

    const animate = (now: number) => {
      const st = animRef.current;

      if (st.phase === 'expanding') {
        const p = Math.min(1, (now - st.phaseStart) / EXPAND_DUR);
        st.currentT = st.startT + (1 - st.startT) * easeOutExpo(p);
        if (p >= 1) {
          st.phase = 'holding';
          st.phaseStart = now;
          st.currentT = 1;
        }
      } else if (st.phase === 'holding') {
        const elapsed = now - st.phaseStart;
        st.currentT = 1 + Math.sin(elapsed * 0.008) * 0.025;
        if (elapsed >= HOLD_DUR) {
          st.phase = 'contracting';
          st.phaseStart = now;
          st.startT = st.currentT;
        }
      } else if (st.phase === 'contracting') {
        const p = Math.min(1, (now - st.phaseStart) / CONTRACT_DUR);
        st.currentT = st.startT * (1 - easeInOutCubic(p));
        if (p >= 1) {
          st.phase = 'idle';
          st.currentT = 0;
          setOverlayActive(false);
          return;
        }
      }

      // Map button's current screen rect into 3D world space at z=0
      const worldH = 2 * camera.position.z * Math.tan((45 * Math.PI) / 360);
      const worldW = worldH * (vw / vh);

      const rect = buttonRef.current?.getBoundingClientRect();
      const btnCx = rect ? rect.left + rect.width / 2 : vw * 0.8;
      const btnCy = rect ? rect.top + rect.height / 2 : vh * 0.45;
      const btnWorldX = (btnCx / vw - 0.5) * worldW;
      const btnWorldY = (0.5 - btnCy / vh) * worldH;

      const restScale = rect ? ((rect.width * 0.25) / vh) * worldH : 1.0;
      const fullScale = Math.max(worldW, worldH) * 0.52;

      const t = st.currentT;
      const posX = btnWorldX * (1 - Math.min(1, t));
      const posY = btnWorldY * (1 - Math.min(1, t));
      const scale = restScale + (fullScale - restScale) * t;

      wireframe.position.set(posX, posY, 0);
      innerCore.position.set(posX, posY, 0);
      wireframe.scale.setScalar(scale);
      innerCore.scale.setScalar(scale);

      wireframe.rotation.y += 0.014;
      wireframe.rotation.x += 0.007;
      innerCore.rotation.y -= 0.02;
      innerCore.rotation.x += 0.01;

      wireMat.opacity = 0.65 + Math.min(1, t) * 0.25;
      innerMat.opacity = 0.35 + Math.min(1, t) * 0.25;

      // Subtle backdrop tint during full-page expansion
      container.style.backgroundColor = `rgba(0, 0, 0, ${(Math.min(1, t) * 0.45).toFixed(3)})`;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      icoGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [overlayActive, reduceMotion, isLowPower, theme]);

  const handleClick = () => {
    const st = animRef.current;
    st.startT = st.currentT;
    st.phase = 'expanding';
    st.phaseStart = performance.now();
    setOverlayActive(true);
    setPulseCount((c) => c + 1);
  };

  if (reduceMotion || isLowPower) {
    return (
      <div
        className="w-56 h-56 md:w-72 md:h-72 border border-[var(--border-strong)] flex items-center justify-center relative"
        aria-label="Geometric sphere emblem"
      >
        <div className="w-28 h-28 border border-[var(--accent)] rotate-45 flex items-center justify-center">
          <div className="w-12 h-12 border border-[var(--accent)] -rotate-45" />
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        data-cursor="object"
        data-cursor-label="EXPAND SPHERE"
        aria-label={`Interactive 3D geometric sphere. Expanded ${pulseCount} times.`}
        className={`relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--accent)] transition-opacity duration-150 ${
          overlayActive ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div ref={mountRef} className="w-full h-full" />
        <span className="sr-only">Click to expand geometric sphere across the full page</span>
      </button>

      {overlayActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={overlayMountRef}
            aria-hidden="true"
            className="fixed inset-0 z-[55] pointer-events-none"
          />,
          document.body
        )}
    </>
  );
};

export default HeroNeuralCore;

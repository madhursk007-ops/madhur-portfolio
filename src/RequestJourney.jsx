import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './request-journey.css';

gsap.registerPlugin(ScrollTrigger);

function makeTextTargets(count) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 300;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '900 116px Arial, sans-serif';
  context.fillText('MADHUR', 600, 92);
  context.font = '900 104px Arial, sans-serif';
  context.fillText('KHADABADI', 600, 218);

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const points = [];
  for (let y = 0; y < canvas.height; y += 4) {
    for (let x = 0; x < canvas.width; x += 4) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 100) {
        points.push([
          ((x / canvas.width) - 0.5) * 11.8,
          (0.5 - y / canvas.height) * 3.05,
          (Math.random() - 0.5) * 0.12
        ]);
      }
    }
  }
  return Array.from({ length: count }, (_, index) => points[Math.floor(index * points.length / count)]);
}

function ParticleField({ phase, travel, pointer, reduced, count }) {
  const { size: viewport } = useThree();
  const xScale = Math.min(1, Math.max(0.42, (viewport.width / viewport.height) / 1.6));
  const particles = useRef(null);
  const halo = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particleGeometry = useMemo(() => new THREE.SphereGeometry(1, 6, 6), []);
  const particleMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: '#eafaff' }), []);
  const targets = useMemo(() => makeTextTargets(count), [count]);
  const burst = useMemo(() => Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const vertical = Math.random() * 2 - 1;
    const radius = 3.2 + Math.random() * 5.2;
    const planar = Math.sqrt(1 - vertical * vertical);
    return [Math.cos(angle) * planar * radius, vertical * radius * 0.7, (Math.random() - 0.5) * 3];
  }), [count]);

  useFrame(({ clock }) => {
    if (!particles.current) return;
    const time = clock.getElapsedTime();
    const p = phase.current.value;
    const journey = travel.current.value;
    const halfHeight = 12 * Math.tan((45 * Math.PI / 180) / 2);
    const pointerX = pointer.current.x * halfHeight * (viewport.width / viewport.height);
    const pointerY = pointer.current.y * halfHeight;
    for (let i = 0; i < count; i++) {
      let x = 0, y = 0, z = 0, size = 0.018;
      if (p < 1) {
        if (p < 0.16) {
          const pulse = 0.55 + Math.sin(time * (reduced ? 0 : 5.4)) * 0.18;
          size = i < 16 ? 0.012 * pulse : 0.0001;
        } else if (p < 0.56) {
          const t = Math.min(1, (p - 0.16) / 0.4);
          const eased = t * t * (3 - 2 * t);
          x = burst[i][0] * eased * xScale;
          y = burst[i][1] * eased;
          z = burst[i][2] * eased;
          size = 0.012 + Math.sin(t * Math.PI) * 0.018;
        } else {
          const t = Math.min(1, (p - 0.56) / 0.44);
          const eased = t * t * (3 - 2 * t);
          x = (burst[i][0] * (1 - eased) + targets[i][0] * eased) * xScale;
          y = burst[i][1] * (1 - eased) + targets[i][1] * eased;
          z = burst[i][2] * (1 - eased) + targets[i][2] * eased;
          size = 0.012 + eased * 0.006;
        }
      } else if (p < 1.36) {
        // Let a short trail peel away from the assembled name instead of
        // replacing the whole word with a dot in a single frame.
        const t = Math.min(1, Math.max(0, (p - 1) / 0.36));
        const eased = t * t * (3 - 2 * t);
        if (i < 22) {
          const startX = 2.45 * xScale;
          const startY = -0.12;
          const startZ = i === 0 ? 0.12 : -0.02 * i;
          const startSize = i === 0 ? 0.095 : 0.045 * (1 - i / 23);
          x = targets[i][0] + (startX - targets[i][0]) * eased;
          y = targets[i][1] + (startY - targets[i][1]) * eased;
          z = targets[i][2] + (startZ - targets[i][2]) * eased;
          size = 0.018 + (startSize - 0.018) * eased;
        } else {
          x = targets[i][0];
          y = targets[i][1];
          z = targets[i][2];
          size = 0.018 * (1 - eased);
        }
      } else if (i < 22) {
        const t = journey;
        const dotX = (2.45 + t * 3.25) * xScale;
        const dotY = -0.12 + Math.sin(t * Math.PI) * 0.65;
        const lag = i === 0 ? 0 : i * 0.035;
        const tailT = Math.max(0, t - lag);
        x = (2.45 + tailT * 3.25) * xScale;
        y = -0.12 + Math.sin(tailT * Math.PI) * 0.65;
        z = i === 0 ? 0.12 : -0.02 * i;
        size = i === 0 ? 0.095 + (reduced ? 0 : Math.min(0.035, Math.abs(Math.sin(time * 7)) * 0.018)) : 0.045 * (1 - i / 23);
        if (i === 0) { x = dotX; y = dotY; }
      } else {
        x = targets[i][0];
        y = targets[i][1];
        z = targets[i][2];
        size = 0.0001;
      }
      if (pointer.current.active) {
        const dx = x - pointerX;
        const dy = y - pointerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - distance / 1.8) * 0.14;
        x += dx * influence;
        y += dy * influence;
      }
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      particles.current.setMatrixAt(i, dummy.matrix);
    }
    particles.current.instanceMatrix.needsUpdate = true;
    if (halo.current) {
      const t = journey;
      halo.current.position.set((2.45 + t * 3.25) * xScale, -0.12 + Math.sin(t * Math.PI) * 0.65, 0);
      const visible = p >= 1 ? 1 : 0;
      const pulse = reduced ? 1 : 1 + Math.sin(time * 4.2) * 0.07;
      halo.current.scale.setScalar(visible * 0.31 * pulse);
    }
  });

  return (
    <>
      <instancedMesh ref={particles} args={[particleGeometry, particleMaterial, count]} />
      <mesh ref={halo}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#35dfff" transparent opacity={0.2} depthWrite={false} />
      </mesh>
      <mesh position={[5.72 * xScale, 0.53, -0.3]} rotation={[0.35, 0.55, 0]}>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshBasicMaterial color="#37dfff" wireframe transparent opacity={0.34} />
      </mesh>
      <mesh position={[5.72 * xScale, 0.53, -0.3]}>
        <torusGeometry args={[0.78, 0.009, 6, 72]} />
        <meshBasicMaterial color="#37dfff" transparent opacity={0.55} />
      </mesh>
    </>
  );
}

function JourneyScene({ phase, travel, pointer, reduced, count }) {
  useFrame(({ camera }) => {
    const followX = travel.current.value * 1.6;
    camera.position.x += (followX - camera.position.x) * 0.045;
    camera.lookAt(followX, 0, 0);
  });
  return (
    <>
      <ParticleField phase={phase} travel={travel} pointer={pointer} reduced={reduced} count={count} />
    </>
  );
}

export default function RequestJourney() {
  const root = useRef(null);
  const phase = useRef({ value: 0 });
  const travel = useRef({ value: 0 });
  const pointer = useRef({ x: 0, y: 0, active: false });
  const introTimeline = useRef(null);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [count, setCount] = useState(1000);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const trackPointer = event => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (event.clientY / window.innerHeight) * 2;
      pointer.current.active = true;
    };
    window.addEventListener('pointermove', trackPointer, { passive: true });
    const smallQuery = window.matchMedia('(max-width: 700px)');
    const syncPreferences = () => {
      setReduced(motionQuery.matches);
      setCount(smallQuery.matches ? 420 : 1000);
    };
    syncPreferences();
    motionQuery.addEventListener?.('change', syncPreferences);
    smallQuery.addEventListener?.('change', syncPreferences);

    if (motionQuery.matches) {
      phase.current.value = 1;
      setReady(true);
    } else {
      introTimeline.current = gsap.timeline({
        onComplete: () => setReady(true)
      })
        .to(phase.current, { value: 0.16, duration: 0.8, ease: 'sine.inOut' })
        .to(phase.current, { value: 0.56, duration: 0.9, ease: 'power2.out' })
        .to(phase.current, { value: 1, duration: 1.25, ease: 'power3.inOut' })
        .to(phase.current, { value: 1.36, duration: 0.8, ease: 'power2.inOut' });
    }

    return () => {
      introTimeline.current?.kill();
      ScrollTrigger.getAll().forEach(trigger => {
        if (trigger.vars.id === 'request-hero-travel') trigger.kill();
      });
      window.removeEventListener('pointermove', trackPointer);
      motionQuery.removeEventListener?.('change', syncPreferences);
      smallQuery.removeEventListener?.('change', syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (!ready || reduced) return undefined;
    const trigger = ScrollTrigger.create({
      id: 'request-hero-travel',
      trigger: '#home',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.1,
      onUpdate: self => { travel.current.value = self.progress; }
    });
    return () => trigger.kill();
  }, [ready, reduced]);

  const skip = () => {
    introTimeline.current?.kill();
    phase.current.value = 1;
    setReady(true);
  };

  return (
    <div ref={root} className={`request-journey ${ready ? 'is-ready' : 'is-loading'}`}>
      {!webglFailed ? (
        <Canvas
          dpr={[1, 1.45]}
          camera={{ position: [0, 0, 12], fov: 45 }}
          gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
          fallback={<div className="journey-fallback"><span /></div>}
          onCreated={({ gl }) => {
            if (!gl) setWebglFailed(true);
          }}
        >
          <JourneyScene phase={phase} travel={travel} pointer={pointer} reduced={reduced} count={count} />
        </Canvas>
      ) : (
        <div className="journey-fallback"><span /></div>
      )}
      <div className="journey-hud journey-hud-top"><span>MK / DIGITAL SPACE</span><span><i /> SYSTEM ONLINE</span></div>
      <div className="journey-hud journey-hud-bottom"><span>01 — ENGINEERING</span><span>ROTATE / EXPLORE</span></div>
      <span className="journey-index">BACKEND / SYSTEMS</span>
      <div className="request-loading">
        <span className="heartbeat-pixel" />
        <button type="button" onClick={skip} aria-label="Skip loading animation">SKIP ANIMATION</button>
      </div>
      <div className="journey-noise" />
    </div>
  );
}

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './CinematicArrival.css';

export default function CinematicArrival() {
  const mount = useRef(null);
  const section = useRef(null);
  const name = useRef(null);

  useEffect(() => {
    const host = mount.current;
    const root = section.current;
    if (!host || !root) return undefined;

    let renderer, scene, camera, raf, resizeObserver;
    let disposed = false;
    let beam, beamLight, fogPoints, shipGroup;
    const ships = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, pressed: false };
    const clock = new THREE.Clock();

    try {
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x080706);
      scene.fog = new THREE.FogExp2(0x100d09, 0.027);
      camera = new THREE.PerspectiveCamera(48, 1, 0.1, 180);
      camera.position.set(0, 5.4, 28);
      camera.lookAt(0, 7.5, -18);

      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: window.devicePixelRatio < 2,
        powerPreference: 'low-power'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0x88796a, 0x100d09, 1.05));
      const amber = new THREE.PointLight(0xffa94d, 75, 58, 1.8);
      amber.position.set(0, 17, -9);
      scene.add(amber);
      const fill = new THREE.DirectionalLight(0xc5b19a, 1.05);
      fill.position.set(-12, 18, 14);
      scene.add(fill);

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(150, 150),
        new THREE.MeshStandardMaterial({ color: 0x100e0b, roughness: 0.96, metalness: 0.18 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.12;
      scene.add(ground);

      // A compact, low-poly skyline: repeated box geometry, varied heights and warm window strips.
      const buildingMat = new THREE.MeshStandardMaterial({ color: 0x3a2b20, roughness: 0.82, metalness: 0.28 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x211810, roughness: 0.9, metalness: 0.12 });
      const windowMat = new THREE.MeshBasicMaterial({ color: 0xb66d36, transparent: true, opacity: 0.72 });
      const skyline = new THREE.Group();
      scene.add(skyline);
      for (let side = 0; side < 2; side++) {
        for (let i = 0; i < 27; i++) {
          const z = -50 + i * 1.6;
          const x = (side ? 1 : -1) * (2.5 + (i % 5) * 0.78);
          const h = 3.5 + ((i * 17) % 11) * 1.12;
          const w = 1.2 + (i % 3) * 0.42;
          const d = 1.25 + (i % 4) * 0.3;
          const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), i % 4 ? buildingMat : darkMat);
          block.position.set(x, h / 2 - 0.05, z);
          skyline.add(block);
          if (i % 2 === 0) {
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, h * 0.72, 0.045), windowMat);
            strip.position.set(x + (side ? -w / 2 - 0.025 : w / 2 + 0.025), h * 0.48, z + d / 2 + 0.03);
            skyline.add(strip);
          }
          if (i % 6 === 0) {
            const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.7, 5), darkMat);
            antenna.position.set(x, h + 0.8, z);
            skyline.add(antenna);
          }
        }
      }

      // Central distant tower anchors the beam and creates the first focal point.
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.1, 19, 3.8), darkMat);
      tower.position.set(0, 9.4, -42);
      scene.add(tower);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 2.1), buildingMat);
      crown.position.set(0, 19.7, -42);
      scene.add(crown);

      beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 3.1, 23, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffb45d, transparent: true, opacity: 0.105, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.set(0, 12.8, -36);
      scene.add(beam);
      const beamCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.42, 22.8, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffd19a, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
      );
      beamCore.position.copy(beam.position);
      scene.add(beamCore);
      beamLight = new THREE.PointLight(0xffa34d, 18, 38, 2);
      beamLight.position.set(0, 13, -35);
      scene.add(beamLight);

      // Fog is a small point cloud, not a texture or backdrop image.
      const fogGeometry = new THREE.BufferGeometry();
      const fogCount = 260;
      const fogPositions = new Float32Array(fogCount * 3);
      const fogSizes = new Float32Array(fogCount);
      for (let i = 0; i < fogCount; i++) {
        fogPositions[i * 3] = (Math.random() - 0.5) * 34;
        fogPositions[i * 3 + 1] = 0.3 + Math.random() * 8;
        fogPositions[i * 3 + 2] = -50 + Math.random() * 45;
        fogSizes[i] = 0.8 + Math.random() * 2.4;
      }
      fogGeometry.setAttribute('position', new THREE.BufferAttribute(fogPositions, 3));
      fogGeometry.setAttribute('aSize', new THREE.BufferAttribute(fogSizes, 1));
      fogPoints = new THREE.Points(fogGeometry, new THREE.PointsMaterial({
        color: 0x9b8270, size: 1.35, transparent: true, opacity: 0.105,
        depthWrite: false, sizeAttenuation: true
      }));
      scene.add(fogPoints);

      // Three simple silhouettes read as flying craft without expensive models.
      shipGroup = new THREE.Group();
      scene.add(shipGroup);
      const shipMat = new THREE.MeshStandardMaterial({ color: 0x3a3026, metalness: 0.7, roughness: 0.4 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xffb76a });
      for (let i = 0; i < 4; i++) {
        const ship = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.8, 5), shipMat);
        body.rotation.z = -Math.PI / 2;
        ship.add(body);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.07, 2.1), shipMat);
        ship.add(wing);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), glowMat);
        lamp.position.x = 0.76;
        ship.add(lamp);
        ship.position.set((i % 2 ? 1 : -1) * (2.4 + i * 0.55), 7 + (i % 3) * 2.2, -22 - i * 7);
        ship.userData = { baseX: ship.position.x, baseY: ship.position.y, phase: i * 1.7, speed: 0.34 + i * 0.055 };
        shipGroup.add(ship);
        ships.push(ship);
      }

      const onPointer = (event) => {
        const rect = host.getBoundingClientRect();
        pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 0.42;
        pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 0.24;
      };
      const onDown = () => { pointer.pressed = true; };
      const onUp = () => { pointer.pressed = false; };
      host.addEventListener('pointermove', onPointer, { passive: true });
      host.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });

      const resize = () => {
        if (!renderer || disposed) return;
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      const updateScroll = () => {
        const rect = root.getBoundingClientRect();
        const progress = THREE.MathUtils.clamp(-rect.top / Math.max(root.offsetHeight - innerHeight, 1), 0, 1);
        camera.position.z = 28 - progress * 9.5;
        camera.position.y = 5.4 + progress * 2.2;
        camera.lookAt(0, 7.5 + progress * 1.2, -18 - progress * 8);
      };
      window.addEventListener('scroll', updateScroll, { passive: true });
      updateScroll();

      const animate = () => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        pointer.x += (pointer.tx - pointer.x) * 0.045;
        pointer.y += (pointer.ty - pointer.y) * 0.045;
        camera.rotation.z = pointer.x * 0.055;
        camera.rotation.x += ((-pointer.y * 0.035) - camera.rotation.x) * 0.025;
        if (beam) beam.material.opacity = reduced ? 0.095 : 0.085 + (Math.sin(t * 1.25) + 1) * 0.018;
        if (beamLight) beamLight.intensity = reduced ? 14 : 14 + (Math.sin(t * 1.25) + 1) * 3.2;
        if (fogPoints && !reduced) fogPoints.position.x = Math.sin(t * 0.055) * 1.25;
        ships.forEach((ship) => {
          const u = ship.userData;
          ship.position.x = u.baseX + (reduced ? 0 : Math.sin(t * u.speed + u.phase) * 1.35);
          ship.position.y = u.baseY + (reduced ? 0 : Math.sin(t * 0.7 + u.phase) * 0.36);
          ship.rotation.z = reduced ? 0 : Math.sin(t * 0.4 + u.phase) * 0.035;
        });
        if (name.current) {
          name.current.style.setProperty('--tilt-x', `${pointer.y * -8}deg`);
          name.current.style.setProperty('--tilt-y', `${pointer.x * 11}deg`);
          name.current.classList.toggle('is-pressed', pointer.pressed);
        }
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        resizeObserver?.disconnect();
        host.removeEventListener('pointermove', onPointer);
        host.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('scroll', updateScroll);
        scene.traverse((object) => {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) object.material.forEach((m) => m.dispose());
          else object.material?.dispose();
        });
        renderer?.dispose();
        renderer?.domElement.remove();
      };
    } catch (error) {
      console.error('Arrival 3D scene failed to initialize:', error);
      renderer?.dispose();
      renderer?.domElement.remove();
    }
  }, []);

  return (
    <section id="home" className="arrival" ref={section}>
      <div className="arrival-world" ref={mount} aria-hidden="true" />
      <div className="arrival-vignette" aria-hidden="true" />
      <div className="arrival-topline"><span>MK / DIGITAL SPACE</span><span className="arrival-live"><i /> SYSTEM ONLINE</span></div>
      <div className="arrival-content">
        <p className="arrival-eyebrow"><span>SOFTWARE ENGINEER / INDIA</span><span>INFORMATION SCIENCE & ENGINEERING</span></p>
        <h1 className="arrival-name" ref={name} aria-label="MADHUR KHADABADI">
          <span className="arrival-name-line">MADHUR</span>
          <span className="arrival-name-line arrival-name-second">KHADABADI<span className="arrival-period">.</span></span>
        </h1>
        <p className="arrival-intro">I turn complex problems into <em>working software.</em><br/>Backend systems, full-stack products and practical AI.</p>
        <div className="arrival-actions">
          <a className="arrival-primary" href="#work">EXPLORE MY WORK <span>↘</span></a>
          <a className="arrival-resume" href={import.meta.env.BASE_URL + 'CV.html'} target="_blank" rel="noreferrer">VIEW RESUME ↗</a>
        </div>
        <div className="arrival-meta"><span>BASED IN KARNATAKA, INDIA</span><span>OPEN TO RELOCATION</span></div>
      </div>
      <div className="arrival-bottom"><span>SCROLL TO ENTER THE CITY</span><span>SCROLL / DISCOVER / CONNECT ↓</span></div>
      <button className="arrival-skip" type="button" onClick={() => document.querySelector('#about')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })}>SKIP INTRO <span>↘</span></button>
    </section>
  );
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

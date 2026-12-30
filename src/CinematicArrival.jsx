import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './CinematicArrival.css';

export default function CinematicArrival() {
  const mount = useRef(null);
  const section = useRef(null);
  const name = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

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
      scene.background = null;
      scene.fog = new THREE.FogExp2(0x7a3218, 0.014);
      camera = new THREE.PerspectiveCamera(48, 1, 0.1, 180);
      camera.position.set(0, 5.4, 28);
      camera.lookAt(0, 7.5, -18);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.devicePixelRatio < 2,
        powerPreference: 'low-power'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.42;
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xffd2a1, 0x241008, 1.65));
      const amber = new THREE.PointLight(0xff8b36, 145, 82, 1.45);
      amber.position.set(0, 20, -12);
      scene.add(amber);
      const rimLight = new THREE.DirectionalLight(0xffb15c, 3.1);
      rimLight.position.set(-18, 24, 18);
      scene.add(rimLight);
      const warmFill = new THREE.DirectionalLight(0xffd1a0, 1.6);
      warmFill.position.set(14, 12, 12);
      scene.add(warmFill);

      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(150, 150),
        new THREE.MeshStandardMaterial({ color: 0x100e0b, roughness: 0.96, metalness: 0.18 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.12;
      scene.add(ground);

      // A compact, low-poly skyline: repeated box geometry, varied heights and warm window strips.
      const buildingMat = new THREE.MeshStandardMaterial({ color: 0x654027, roughness: 0.78, metalness: 0.22, emissive: 0x351507, emissiveIntensity: 0.38 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x382116, roughness: 0.86, metalness: 0.16, emissive: 0x1b0903, emissiveIntensity: 0.3 });
      const windowMat = new THREE.MeshBasicMaterial({ color: 0xffa45a, transparent: true, opacity: 0.92 });
      const windowMatrices = [];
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
          const rows = Math.max(2, Math.floor(h / 1.25));
          const cols = Math.max(1, Math.floor(w / 0.48));
          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
              if ((row + col + i) % 4 !== 0) {
                const wx = x - w / 2 + (col + 0.5) * (w / cols);
                const wy = 0.62 + row * (h - 1.05) / rows;
                windowMatrices.push(new THREE.Matrix4().makeTranslation(wx, wy, z + d / 2 + 0.045));
              }
            }
          }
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

      const windowInstances = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.13, 0.24, 0.035),
        new THREE.MeshStandardMaterial({ color: 0xffbf76, emissive: 0xff7b25, emissiveIntensity: 2.2, roughness: 0.4 }),
        windowMatrices.length
      );
      windowMatrices.forEach((matrix, index) => windowInstances.setMatrixAt(index, matrix));
      windowInstances.instanceMatrix.needsUpdate = true;
      skyline.add(windowInstances);

      // A tall spiked tower is the skyline's central silhouette and beam source.
      const tower = new THREE.Mesh(new THREE.BoxGeometry(5.2, 24, 4.6), darkMat);
      tower.position.set(0, 11.9, -42);
      scene.add(tower);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.5, 3.8, 5), buildingMat);
      crown.position.set(0, 25.4, -42);
      scene.add(crown);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.32, 9, 8), new THREE.MeshStandardMaterial({ color: 0xffa64c, emissive: 0xff6a1a, emissiveIntensity: 2.1, metalness: 0.55 }));
      spire.position.set(0, 31.5, -42);
      scene.add(spire);
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.34, 3.2, 5), buildingMat);
        spike.position.set(Math.cos(angle) * 1.75, 27.5, -42 + Math.sin(angle) * 1.65);
        spike.rotation.z = Math.cos(angle) * -0.18;
        spike.rotation.x = Math.sin(angle) * 0.18;
        scene.add(spike);
      }
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe3b2 }));
      beacon.position.set(0, 36.8, -42);
      scene.add(beacon);
      const beaconGlow = new THREE.PointLight(0xffa34a, 120, 58, 1.3);
      beaconGlow.position.copy(beacon.position);
      scene.add(beaconGlow);

      beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 4.1, 30, 28, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xff9a3d, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      beam.position.set(0, 12.8, -36);
      scene.add(beam);
      const beamCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.62, 29.5, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      beamCore.position.copy(beam.position);
      scene.add(beamCore);
      beamLight = new THREE.PointLight(0xffa34d, 52, 58, 1.5);
      beamLight.position.set(0, 18, -35);
      scene.add(beamLight);

      // A tapered, emissive road pulls the eye from the foreground into the skyline.
      const roadShape = new THREE.Shape();
      roadShape.moveTo(-7.5, -10);
      roadShape.lineTo(7.5, -10);
      roadShape.lineTo(1.15, 50);
      roadShape.lineTo(-1.15, 50);
      roadShape.closePath();
      const road = new THREE.Mesh(new THREE.ShapeGeometry(roadShape), new THREE.MeshStandardMaterial({ color: 0x24140d, emissive: 0x6b260d, emissiveIntensity: 0.55, roughness: 0.8, side: THREE.DoubleSide }));
      road.rotation.x = -Math.PI / 2;
      road.position.y = 0.035;
      scene.add(road);
      const roadGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 60), new THREE.MeshBasicMaterial({ color: 0xffa34d, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending }));
      roadGlow.position.set(0, 0.075, -20);
      scene.add(roadGlow);
      for (const edge of [-1, 1]) {
        const guide = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 60), new THREE.MeshBasicMaterial({ color: 0xff6f2d, transparent: true, opacity: 0.7 }));
        guide.position.set(edge * 1.12, 0.06, -20);
        scene.add(guide);
      }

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
        color: 0xff9a57, size: 2.1, transparent: true, opacity: 0.24,
        depthWrite: false, sizeAttenuation: true
      }));
      scene.add(fogPoints);

      // Three simple silhouettes read as flying craft without expensive models.
      shipGroup = new THREE.Group();
      scene.add(shipGroup);
      const shipMat = new THREE.MeshStandardMaterial({ color: 0x3a2518, emissive: 0x5a250b, emissiveIntensity: 0.7, metalness: 0.65, roughness: 0.34 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd29b });
      for (let i = 0; i < 4; i++) {
        const ship = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.8, 5), shipMat);
        body.rotation.z = -Math.PI / 2;
        ship.add(body);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.1, 2.8), shipMat);
        ship.add(wing);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), glowMat);
        lamp.position.x = 1.15;
        ship.add(lamp);
        const portLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), glowMat);
        portLamp.position.x = -1.05;
        ship.add(portLamp);
        ship.scale.setScalar(1.45);
        ship.position.set(-7 + i * 4.65, 18 + (i % 2) * 2.4, -11 - i * 1.5);
        ship.userData = { baseX: ship.position.x, baseY: ship.position.y, phase: i * 1.7, speed: 1.6 + i * 0.22 };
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
          ship.position.x = reduced ? u.baseX : ((u.baseX + t * u.speed + 8) % 16) - 8;
          ship.position.y = u.baseY + (reduced ? 0 : Math.sin(t * 0.7 + u.phase) * 0.48);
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
      <button className="arrival-menu-toggle" type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      <nav className={menuOpen ? 'arrival-menu is-open' : 'arrival-menu'} aria-label="Main menu">
        <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
        <a href="#work" onClick={() => setMenuOpen(false)}>WORK</a>
        <a href="#experience" onClick={() => setMenuOpen(false)}>EXPERIENCE</a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>CONTACT</a>
      </nav>
      <div className="arrival-content">
        <p className="arrival-eyebrow"><span>SOFTWARE ENGINEER / INDIA</span><span>INFORMATION SCIENCE & ENGINEERING</span></p>
        <h1 className="arrival-name" ref={name} aria-label="MADHUR KHADABADI">
          <span className="arrival-name-line">MADHUR</span>
          <span className="arrival-name-line arrival-name-second">KHADABADI<span className="arrival-period">.</span></span>
        </h1>
        <div className="arrival-glass">
          <p className="arrival-intro">I turn complex problems into <em>working software.</em><br/>Backend systems, full-stack products and practical AI.</p>
          <div className="arrival-actions">
            <a className="arrival-primary" href="#work">EXPLORE MY WORK <span>↘</span></a>
            <a className="arrival-resume" href={import.meta.env.BASE_URL + 'CV.html'} target="_blank" rel="noreferrer">VIEW RESUME ↗</a>
          </div>
          <div className="arrival-meta"><span>BASED IN KARNATAKA, INDIA</span><span>OPEN TO RELOCATION</span></div>
        </div>
      </div>
      <div className="arrival-bottom"><span>SCROLL TO ENTER THE CITY</span><span>SCROLL / DISCOVER / CONNECT ↓</span></div>
      <button className="arrival-skip" type="button" onClick={() => document.querySelector('#about')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })}>SKIP INTRO <span>↘</span></button>
    </section>
  );
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

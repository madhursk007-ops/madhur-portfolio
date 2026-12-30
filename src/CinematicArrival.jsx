import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import './CinematicArrival.css';

export default function CinematicArrival() {
  const mount = useRef(null);
  const section = useRef(null);
  const name = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [floorLevel, setFloorLevel] = useState('LEVEL 00');

  useEffect(() => {
    const host = mount.current;
    const root = section.current;
    if (!host || !root) return undefined;

    let renderer, scene, camera, raf, resizeObserver, envTexture;
    let disposed = false;
    let beam, beamLight, cloudField;
    let scrollTarget = 0, liftProgress = 0;
    const cloudLayers = [];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 760px)').matches;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, pressed: false };
    const clock = new THREE.Clock();

    try {
      scene = new THREE.Scene();
      scene.background = null;
      scene.fog = new THREE.FogExp2(0x26313b, 0.0105);
      camera = new THREE.PerspectiveCamera(48, 1, 0.1, 180);
      camera.position.set(0, 5.4, 28);
      camera.lookAt(0, 7.5, -18);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile && window.devicePixelRatio < 2,
        powerPreference: 'low-power'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.25));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.42;
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);
      const envWidth=128,envHeight=64,envData=new Uint8Array(envWidth*envHeight*3);
      for(let y=0;y<envHeight;y++){const horizon=1-Math.abs(y/envHeight-.5)*2;for(let x=0;x<envWidth;x++){const i=(y*envWidth+x)*3;envData[i]=Math.round(30+horizon*90);envData[i+1]=Math.round(18+horizon*58);envData[i+2]=Math.round(22+horizon*34)}}
      envTexture=new THREE.DataTexture(envData,envWidth,envHeight,THREE.RGBFormat);envTexture.mapping=THREE.EquirectangularReflectionMapping;envTexture.colorSpace=THREE.SRGBColorSpace;envTexture.needsUpdate=true;scene.environment=envTexture;

      scene.add(new THREE.HemisphereLight(0xa9bacb, 0x11161c, 1.15));
      const amber = new THREE.PointLight(0xffa34d, 72, 70, 1.45);
      amber.position.set(0, 20, -12);
      scene.add(amber);
      const rimLight = new THREE.DirectionalLight(0x91a5b8, 1.8);
      rimLight.position.set(-18, 24, 18);
      scene.add(rimLight);
      const warmFill = new THREE.DirectionalLight(0x8296a8, 0.85);
      warmFill.position.set(14, 12, 12);
      scene.add(warmFill);

      const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x171c22,roughness:.48,metalness:.34}));
      ground.rotation.x=-Math.PI/2; ground.position.y=-.12; scene.add(ground);
      // Real CC0 GLB buildings from Quaternius Downtown City MegaKit.
      const manager = new THREE.LoadingManager();
      manager.onProgress = (_url, loaded, total) => setLoadProgress(Math.round(loaded / Math.max(total,1) * 100));
      const loader = new GLTFLoader(manager);
      const modelUrls = [
        'https://raw.githubusercontent.com/anshaneja5/skyline-run/main/public/assets/models/b_small.glb',
        'https://raw.githubusercontent.com/anshaneja5/skyline-run/main/public/assets/models/b_medium.glb',
        'https://raw.githubusercontent.com/anshaneja5/skyline-run/main/public/assets/models/b_large.glb'
      ];
      const skyline = new THREE.Group(); scene.add(skyline);
      Promise.all(modelUrls.map(url => new Promise(resolve => loader.load(url,g=>resolve(g.scene),undefined,e=>{console.warn('GLB failed',url,e);resolve(null)})))).then(models=>{
        if(disposed)return;
        const valid=models.filter(Boolean);
        if(!valid.length){setLoadProgress(100);return;}
        const central=valid[2].clone(true);
        central.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
        const centralBounds=new THREE.Box3().setFromObject(central),centralSize=new THREE.Vector3();centralBounds.getSize(centralSize);
        central.scale.setScalar(25/Math.max(centralSize.y,.001));
        const centralScaled=new THREE.Box3().setFromObject(central);central.position.set(0,-centralScaled.min.y,-42);skyline.add(central);
        window.__arrivalModelsLoaded=true;window.__arrivalModelCount=valid.length;
        for(let i=0;i<(isMobile?18:30);i++){
          const side=i%2?1:-1, model=valid[i%valid.length].clone(true);
          model.traverse(o=>{if(!o.isMesh)return;o.castShadow=false;o.receiveShadow=false;const upgradeMaterial=(m)=>{if(!m||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)return m;const materialName=(m.name||o.name||'').toLowerCase();const Material=isMobile?THREE.MeshStandardMaterial:THREE.MeshPhysicalMaterial;const physical=new Material({color:m.color?.clone().multiplyScalar(.34)||new THREE.Color(0x303840),map:m.map||null,alphaMap:m.alphaMap||null,aoMap:m.aoMap||null,aoMapIntensity:m.aoMapIntensity??1,emissive:m.emissive?.clone()||new THREE.Color(0),emissiveMap:m.emissiveMap||null,roughness:m.roughness??.8,roughnessMap:m.roughnessMap||null,metalness:m.metalness??0,metalnessMap:m.metalnessMap||null,normalMap:m.normalMap||null,normalScale:m.normalScale?.clone(),transparent:m.transparent??false,opacity:m.opacity??1,side:m.side,vertexColors:m.vertexColors,wireframe:m.wireframe});if(!isMobile){physical.clearcoat=.72;physical.clearcoatRoughness=.18}physical.envMapIntensity=isMobile?1:1.25;physical.metalness=Math.max(m.metalness||0,.28);physical.roughness=Math.max(m.roughness??.8,.58);if(materialName.includes('glass')||materialName.includes('window')){physical.color.set(0x7a6857);physical.roughness=.2;physical.emissive=new THREE.Color(0xffa13b);physical.emissiveIntensity=1.35;if(isMobile){physical.transparent=true;physical.opacity=.92}else{physical.transmission=.22;physical.ior=1.46;physical.thickness=.12}}return physical};o.material=Array.isArray(o.material)?o.material.map(upgradeMaterial):upgradeMaterial(o.material);if(!Array.isArray(o.material)&&o.material&&'metalness'in o.material){o.material.metalness=Math.max(o.material.metalness||0,.38);o.material.roughness=Math.min(o.material.roughness??.8,.42);o.material.envMapIntensity=1.2}if(Array.isArray(o.material))o.material.forEach(m=>{if(m)m.needsUpdate=true});else if(o.material)o.material.needsUpdate=true});
          const bounds=new THREE.Box3().setFromObject(model),size=new THREE.Vector3();bounds.getSize(size);
          model.scale.setScalar((8+(i%3)*3)/Math.max(size.y,.001));
          const scaled=new THREE.Box3().setFromObject(model);
          model.position.set(side*(7.5+(i%4)*3.2),-scaled.min.y,-12-i*2.2);
          model.rotation.y=(i%3)*.37+(side>0?Math.PI:0); skyline.add(model);
        }
        setLoadProgress(100);
      });
      // A tall spiked crown rises above the imported central GLB tower.
      const spikeMat = new THREE.MeshStandardMaterial({ color: 0x6b4029, roughness: 0.34, metalness: 0.72, emissive: 0x4a1d08, emissiveIntensity: 0.75 });
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.32, 9, 8), new THREE.MeshStandardMaterial({ color: 0xffa64c, emissive: 0xff6a1a, emissiveIntensity: 2.1, metalness: 0.55 }));
      spire.position.set(0, 31.5, -42);
      scene.add(spire);
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.34, 3.2, 5), spikeMat);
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

      // Volumetric-looking cloud banks: stacked irregular lobes at multiple lift heights.
      cloudField = new THREE.Group(); scene.add(cloudField);
      const cloudShader = () => new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color(0x8998a8) }, uOpacity: { value: 0.42 } },
        vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float uTime;uniform vec3 uTint;uniform float uOpacity;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);}void main(){vec2 p=vUv*6.+vec2(uTime*.012,uTime*.004);float d=n(p)*.55+n(p*2.1)*.3+n(p*4.2)*.15;float edge=1.-smoothstep(.18,.66,length((vUv-.5)*vec2(1.,1.2)));float a=smoothstep(.28,.72,d)*edge*uOpacity;if(a<.012)discard;gl_FragColor=vec4(uTint*(.78+d*.34),a);}`
      });
      const cloudGeometry = new THREE.SphereGeometry(1, 28, 18);
      const cloudHeights = [7, 15, 23, 31, 39, 46];
      cloudHeights.slice(0, isMobile ? 4 : 6).forEach((height, i) => {
        const bank = new THREE.Group();
        const tint = i % 2 ? 0x8293a5 : 0xa0adbb;
        for (let puffIndex = 0; puffIndex < 5; puffIndex++) {
          const puff = new THREE.Mesh(cloudGeometry, cloudShader());
          puff.material.uniforms.uTint.value.set(tint);
          puff.material.uniforms.uOpacity.value = reduced ? .28 : .5;
          puff.scale.set(11 + (puffIndex % 3) * 4, 2.8 + (puffIndex % 2) * 1.7, 7 + (puffIndex % 2) * 3);
          puff.position.set((puffIndex - 2) * 8.2, Math.sin(puffIndex * 2.1) * 1.3, (puffIndex % 2 ? 1 : -1) * 4);
          bank.add(puff);
        }
        bank.position.set(i % 2 ? 2 : -3, height, -4 - (i % 3) * 8);
        bank.userData.baseX = bank.position.x;
        cloudField.add(bank);
        cloudLayers.push(bank);
      });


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

      const updateScroll=()=>{const rect=root.getBoundingClientRect();scrollTarget=THREE.MathUtils.clamp(-rect.top/Math.max(root.offsetHeight-innerHeight,1),0,1)};
      window.addEventListener('scroll',updateScroll,{passive:true});updateScroll();

      const animate = () => {
        if (disposed) return;
        raf = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        pointer.x+=(pointer.tx-pointer.x)*.045;pointer.y+=(pointer.ty-pointer.y)*.045;
        liftProgress+=(scrollTarget-liftProgress)*(reduced?.14:.055);const lift=liftProgress*liftProgress*(3-2*liftProgress);root.style.setProperty('--lift-progress',lift.toFixed(3));window.__arrivalLiftProgress=lift;
        camera.position.set(pointer.x*.2,3.8+lift*48,27-lift*5);camera.lookAt(0,5.8+lift*46,-20-lift*7);camera.rotation.z=pointer.x*.035;
        setFloorLevel('LEVEL '+String(Math.round(lift*12)).padStart(2,'0'));
        if(beam)beam.material.opacity=reduced?.095:.085+(Math.sin(t*1.25)+1)*.018;
        if(beamLight)beamLight.intensity=reduced?14:14+(Math.sin(t*1.25)+1)*3.2;
        if(cloudField){cloudLayers.forEach((bank,i)=>{bank.position.x=bank.userData.baseX+(!reduced?Math.sin(t*.045+i)*1.8:0);bank.children.forEach(p=>p.material.uniforms.uTime.value=reduced?0:t)})}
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
        envTexture?.dispose();
        renderer?.dispose();
        renderer?.domElement.remove();
      };
    } catch (error) {
      window.__arrivalInitError = error?.stack || error?.message || String(error);
      console.error('Arrival 3D scene failed to initialize:', error);
      envTexture?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    }
  }, []);

  return (
    <section id="home" className="arrival" ref={section}>
      <div className="arrival-stage">
      <div className="arrival-world" ref={mount} aria-hidden="true" />
      <div className="arrival-elevator-frame" aria-hidden="true"><span className="elevator-rail elevator-rail-left"/><span className="elevator-rail elevator-rail-right"/><span className="elevator-floor">{floorLevel}</span><span className="elevator-glass-shine"/></div>
      {loadProgress < 100 && <div className="arrival-loading" role="status" aria-live="polite"><span>LOADING CITY</span><span>{loadProgress}%</span><i><b style={{width:`${loadProgress}%`}}/></i></div>}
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
      </div>
    </section>
  );
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

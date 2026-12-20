import React, { useEffect, useRef } from 'react';

const SOURCE_WIDTH = 480;
const SOURCE_HEIGHT = 560;

export default function ParticlePortrait() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const svg = host?.querySelector('.avatar-character');
    if (!canvas || !host || !svg) return undefined;

    const context = canvas.getContext('2d', { alpha: true });
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = SOURCE_WIDTH;
    sampleCanvas.height = SOURCE_HEIGHT;
    const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const image = new Image();
    let particles = [];
    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let pointer = { x: -1000, y: -1000 };
    let startedAt = 0;
    let disposed = false;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      if (context) context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const onPointerMove = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * SOURCE_WIDTH;
      pointer.y = ((event.clientY - bounds.top) / bounds.height) * SOURCE_HEIGHT;
    };
    const onPointerLeave = () => { pointer = { x: -1000, y: -1000 }; };

    const render = (timestamp) => {
      if (disposed || !context) return;
      if (!startedAt) startedAt = timestamp;
      const progress = reducedMotion ? 1 : Math.min(1, (timestamp - startedAt) / 2100);
      const eased = 1 - Math.pow(1 - progress, 3);
      context.clearRect(0, 0, width, height);
      const scaleX = width / SOURCE_WIDTH;
      const scaleY = height / SOURCE_HEIGHT;
      const pointerRadius = 78;
      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i];
        const drift = 1 - eased;
        let x = particle.x + particle.scatterX * drift;
        let y = particle.y + particle.scatterY * drift;
        if (!reducedMotion) {
          x += Math.sin(timestamp * 0.00055 + particle.phase) * 1.35;
          y += Math.cos(timestamp * 0.00048 + particle.phase) * 1.15;
        }
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < pointerRadius && distance > 0.01) {
          const force = (1 - distance / pointerRadius) * 13;
          x += (dx / distance) * force;
          y += (dy / distance) * force;
        }
        const alpha = Math.min(1, eased * particle.opacity);
        context.globalAlpha = alpha;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(x * scaleX, y * scaleY, particle.size * (0.65 + eased * 0.35), 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(render);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    image.onload = () => {
      if (disposed || !sampleContext) return;
      sampleContext.clearRect(0, 0, SOURCE_WIDTH, SOURCE_HEIGHT);
      sampleContext.drawImage(image, 0, 0, SOURCE_WIDTH, SOURCE_HEIGHT);
      const pixels = sampleContext.getImageData(0, 0, SOURCE_WIDTH, SOURCE_HEIGHT).data;
      const step = window.innerWidth < 700 ? 6 : 4;
      particles = [];
      for (let y = 0; y < SOURCE_HEIGHT; y += step) {
        for (let x = 0; x < SOURCE_WIDTH; x += step) {
          const index = (y * SOURCE_WIDTH + x) * 4;
          const alpha = pixels[index + 3];
          if (alpha < 90) continue;
          const brightness = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
          const palette = brightness > 175
            ? ['#fff0df', '#f6c49f', '#f5e7df']
            : ['#e8d9d8', '#d6b4a8', '#c9bce5'];
          particles.push({
            x, y,
            scatterX: (Math.random() - 0.5) * 150,
            scatterY: (Math.random() - 0.5) * 170,
            phase: Math.random() * Math.PI * 2,
            size: 0.65 + Math.random() * 1.05,
            opacity: 0.55 + Math.random() * 0.45,
            color: palette[Math.floor(Math.random() * palette.length)]
          });
        }
      }
      host.classList.add('particles-ready');
      startedAt = 0;
      if (reducedMotion) render(1);
      else animationFrame = window.requestAnimationFrame(render);
    };

    const svgSnapshot = svg.cloneNode(true);
    svgSnapshot.setAttribute('width', String(SOURCE_WIDTH));
    svgSnapshot.setAttribute('height', String(SOURCE_HEIGHT));
    const serialized = new XMLSerializer().serializeToString(svgSnapshot);
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      host.classList.remove('particles-ready');
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}

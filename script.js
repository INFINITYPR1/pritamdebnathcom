(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  
    // DOM Elements
    const progressBar = document.querySelector(".scroll-progress-bar");
    const heroStage = document.getElementById("heroStage");
    const heroContent = document.getElementById("heroContent");
    const canvasStage = document.getElementById("canvasStage");
    const canvas = document.getElementById("sequenceCanvas");
    const ctx = canvas.getContext("2d");
    const frameHud = document.getElementById("frameHud");
    const callouts = Array.from(document.querySelectorAll(".callout"));
  
    const TOTAL_FRAMES = 120;
  
    // Smoothed state (lerped toward target scroll progress)
    const state = {
      heroTarget: 0,
      heroCurrent: 0,
      canvasTarget: 0,
      canvasCurrent: 0,
      isCanvasVisible: true,
      lastRenderedFrame: -1,
    };
  
    // Helper: Clamp value between 0 and 1
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
  
    // Helper: Linear interpolation
    const lerp = (start, end, factor) => start + (end - start) * factor;
  
    // Compute normalized scroll progress [0..1] inside a sticky section
    function getStageProgress(stageEl) {
      const rect = stageEl.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) return 0;
      return clamp01(-rect.top / scrollableDistance);
    }
  
    // Handle high-DPI (Retina) canvas sizing
    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.lastRenderedFrame = -1; // Force redraw on resize
    }
  
    // Render a specific frame (0 to TOTAL_FRAMES - 1)
    // NOTE: To use real images later, preload Image() objects into an array
    // and replace this drawing logic with: ctx.drawImage(images[frameIndex], ...)
    function renderSequenceFrame(frameIndex) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const t = frameIndex / (TOTAL_FRAMES - 1); // 0.0 -> 1.0
  
      ctx.clearRect(0, 0, w, h);
  
      // Subtle radial ambient glow behind the object
      const glowRadius = Math.min(w, h) * (0.28 + t * 0.14);
      const radial = ctx.createRadialGradient(cx, cy, 10, cx, cy, glowRadius);
      radial.addColorStop(0, `rgba(41, 151, 255, ${0.18 + t * 0.14})`);
      radial.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, w, h);
  
      // Exploded-view gyroscopic rings (simulating hardware layers separating on scroll)
      const layers = 7;
      const baseRadius = Math.min(w, h) * 0.17;
      const rotationY = t * Math.PI * 2.5;
      const explodeSpread = Math.sin(t * Math.PI) * (Math.min(w, h) * 0.18);
  
      ctx.save();
      ctx.translate(cx, cy);
  
      for (let i = 0; i < layers; i++) {
        const normLayer = (i / (layers - 1)) - 0.5; // -0.5 to +0.5
        const yOffset = normLayer * explodeSpread;
        const layerScale = 1 - Math.abs(normLayer) * 0.35 + Math.sin(t * Math.PI) * 0.12;
        const rx = baseRadius * layerScale;
        const ry = rx * (0.36 + 0.24 * Math.abs(Math.cos(rotationY + i * 0.35)));
  
        ctx.save();
        ctx.translate(0, yOffset);
        ctx.rotate(Math.sin(t * Math.PI * 2 + i * 0.4) * 0.18);
  
        // Ring stroke
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i === 3
          ? "rgba(100, 210, 255, 0.95)"
          : `rgba(245, 245, 247, ${0.22 + (1 - Math.abs(normLayer)) * 0.45})`;
        ctx.lineWidth = i === 3 ? 2.2 : 1.25;
        ctx.stroke();
  
        // Orbiting precision nodes on each ring
        const nodes = 6;
        for (let n = 0; n < nodes; n++) {
          const angle = rotationY + (n / nodes) * Math.PI * 2 + i * 0.5;
          const nx = Math.cos(angle) * rx;
          const ny = Math.sin(angle) * ry;
  
          ctx.beginPath();
          ctx.arc(nx, ny, i === 3 ? 3.2 : 2, 0, Math.PI * 2);
          ctx.fillStyle = i === 3 ? "#2997ff" : "#f5f5f7";
          ctx.fill();
        }
  
        ctx.restore();
      }
  
      ctx.restore();
  
      // Update HUD readout
      const displayFrame = String(frameIndex + 1).padStart(3, "0");
      frameHud.textContent = `FRAME ${displayFrame} / ${TOTAL_FRAMES}`;
    }
  
    // Update floating callout cards based on current scroll progress
    function updateCallouts(progress) {
      if (prefersReducedMotion) return;
  
      for (const el of callouts) {
        const start = parseFloat(el.dataset.start);
        const end = parseFloat(el.dataset.end);
        const fadeZone = 0.06;
  
        let opacity = 0;
        if (progress >= start && progress <= end) {
          if (progress < start + fadeZone) {
            opacity = (progress - start) / fadeZone;
          } else if (progress > end - fadeZone) {
            opacity = (end - progress) / fadeZone;
          } else {
            opacity = 1;
          }
        }
  
        const translateY = (1 - opacity) * 20;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`;
      }
    }
  
    // Main animation loop
    function tick() {
      // Global top progress bar
      const docScrollable = document.documentElement.scrollHeight - window.innerHeight;
      const globalProgress = docScrollable > 0 ? clamp01(window.scrollY / docScrollable) : 0;
      progressBar.style.transform = `scaleX(${globalProgress.toFixed(4)})`;
  
      // Stage 1: Hero scale + fade out
      state.heroTarget = getStageProgress(heroStage);
      state.heroCurrent = prefersReducedMotion
        ? state.heroTarget
        : lerp(state.heroCurrent, state.heroTarget, 0.12);
  
      if (!prefersReducedMotion) {
        const scale = 1 + state.heroCurrent * 0.22;
        const opacity = 1 - clamp01(state.heroCurrent * 1.45);
        const translateY = -state.heroCurrent * 60;
        heroContent.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        heroContent.style.opacity = opacity.toFixed(3);
      }
  
      // Stage 2: Scrubbed Canvas Sequence (only compute when visible)
      if (state.isCanvasVisible) {
        state.canvasTarget = getStageProgress(canvasStage);
        state.canvasCurrent = prefersReducedMotion
          ? 0.5 // Static mid-explosion frame if reduced motion is enabled
          : lerp(state.canvasCurrent, state.canvasTarget, 0.12);
  
        const targetFrame = Math.min(
          TOTAL_FRAMES - 1,
          Math.floor(state.canvasCurrent * TOTAL_FRAMES)
        );
  
        if (targetFrame !== state.lastRenderedFrame) {
          renderSequenceFrame(targetFrame);
          state.lastRenderedFrame = targetFrame;
        }
  
        updateCallouts(state.canvasCurrent);
      }
  
      requestAnimationFrame(tick);
    }
  
    // Suspend canvas updates when scrolled far past the section
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          state.isCanvasVisible = entry.isIntersecting;
        });
      },
      { rootMargin: "200px 0px" }
    );
  
    observer.observe(canvasStage);
    window.addEventListener("resize", resizeCanvas, { passive: true });
  
    // Initialize
    resizeCanvas();
    renderSequenceFrame(prefersReducedMotion ? 60 : 0);
    requestAnimationFrame(tick);
  })();
(() => {
  "use strict";

  /**
   * 60-FPS Photorealistic Scroll-Scrubbed Cinema Engine (Apple AirPods-Style)
   * - Preloads optimized local WebP frames with real progress reporting to preloader
   * - Cover-fit high-DPI canvas rendering (crisp on 390px portrait mobile & 1440px+ desktop)
   * - Smooth damped frame interpolation synced directly to scroll position
   * - Synchronizes editorial HUD chapters & telemetry readout
   */

  const canvas = document.getElementById("harborCanvas");
  const stage = document.getElementById("harborStage");
  if (!canvas || !stage) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const TOTAL_FRAMES = Number(stage.dataset.frameCount || 90);
  const FRAMES_BASE = stage.dataset.framesBase || "./assets/frames/frame_";

  const pctReadout = document.getElementById("hudSplinePct");
  const phaseReadout = document.getElementById("hudPhase");
  const panels = document.querySelectorAll(".stage-panel");
  const chapterBtns = document.querySelectorAll(".hud-chapter-btn");

  const phaseNames = [
    "01 // HAFEN-TERMINAL",
    "02 // EXPORTVERPACKUNG",
    "03 // STAUEREI & SCHWERGUT",
    "04 // LADUNGSSICHERUNG"
  ];

  const pad3 = (n) => String(n).padStart(3, "0");
  const frames = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let lastDrawnIdx = -1;
  let canvasW = 0;
  let canvasH = 0;

  // High-DPI responsive canvas sizing
  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvasW = Math.max(1, Math.round(rect.width * dpr));
    canvasH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }
    lastDrawnIdx = -1; // force redraw
  };

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Draw image with crisp CSS object-fit: cover math
  const drawCover = (img) => {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const cw = canvasW;
    const ch = canvasH;

    const imgRatio = iw / ih;
    const canvasRatio = cw / ch;

    let drawW, drawH, offsetX, offsetY;
    if (canvasRatio > imgRatio) {
      drawW = cw;
      drawH = cw / imgRatio;
      offsetX = 0;
      offsetY = (ch - drawH) * 0.5;
    } else {
      drawH = ch;
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
      offsetY = 0;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  };

  // Find nearest already-loaded frame so canvas is never blank even during progressive load
  const getBestFrame = (idx) => {
    if (frames[idx] && frames[idx].complete && frames[idx].naturalWidth > 0) return frames[idx];
    for (let d = 1; d < TOTAL_FRAMES; d++) {
      if (idx - d >= 0 && frames[idx - d]?.complete && frames[idx - d].naturalWidth > 0) return frames[idx - d];
      if (idx + d < TOTAL_FRAMES && frames[idx + d]?.complete && frames[idx + d].naturalWidth > 0) return frames[idx + d];
    }
    return null;
  };

  // Preload frames & emit real loading progress to preloader
  let readySignaled = false;
  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      loadedCount++;
      const ratio = loadedCount / TOTAL_FRAMES;
      window.dispatchEvent(new CustomEvent("harbor:progress", { detail: { ratio } }));

      if (i === 0 && lastDrawnIdx === -1) {
        drawCover(img);
        lastDrawnIdx = 0;
      }

      // Release preloader once first ~35% of frames are ready (instant feeling, rest streams in)
      if (!readySignaled && (loadedCount >= Math.min(28, TOTAL_FRAMES) || loadedCount === TOTAL_FRAMES)) {
        readySignaled = true;
        window.dispatchEvent(new CustomEvent("harbor3d:ready"));
      }
    };
    img.onerror = () => {
      loadedCount++;
      if (!readySignaled && loadedCount >= TOTAL_FRAMES) {
        readySignaled = true;
        window.dispatchEvent(new CustomEvent("harbor3d:ready"));
      }
    };
    img.src = `${FRAMES_BASE}${pad3(i + 1)}.webp`;
    frames[i] = img;
  }

  // Scroll tracking
  let targetProgress = 0;
  let smoothProgress = 0;
  let activeChapter = -1;

  const updateScroll = () => {
    const rect = stage.getBoundingClientRect();
    const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
    targetProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
  };

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Chapter buttons
  const chapterStops = [0.0, 0.34, 0.64, 0.92];
  chapterBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const top = stage.offsetTop + scrollable * chapterStops[idx];
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  // Render loop
  const render = () => {
    requestAnimationFrame(render);

    smoothProgress += (targetProgress - smoothProgress) * 0.14;
    if (Math.abs(targetProgress - smoothProgress) < 0.0004) {
      smoothProgress = targetProgress;
    }

    const frameIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(smoothProgress * (TOTAL_FRAMES - 1))));
    if (frameIdx !== lastDrawnIdx) {
      const best = getBestFrame(frameIdx);
      if (best) {
        drawCover(best);
        lastDrawnIdx = frameIdx;
      }
    }

    // Chapter sync
    let ch = 0;
    if (smoothProgress >= 0.76) ch = 3;
    else if (smoothProgress >= 0.48) ch = 2;
    else if (smoothProgress >= 0.2) ch = 1;

    if (ch !== activeChapter) {
      activeChapter = ch;
      panels.forEach((p, i) => p.classList.toggle("is-active", i === ch));
      chapterBtns.forEach((b, i) => b.classList.toggle("is-active", i === ch));
      if (phaseReadout) phaseReadout.textContent = phaseNames[ch];
    }

    if (pctReadout) {
      pctReadout.textContent = `${pad3(frameIdx + 1)} / ${pad3(TOTAL_FRAMES)}`;
    }
  };

  render();
})();

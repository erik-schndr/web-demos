(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isMobile = () => window.innerWidth <= 900;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* =========================================================================
     1. BEAT 1 — DIMENSIONAL MULTI-PLANE HERO (Scroll + Subtle Pointer Depth)
     ========================================================================= */
  const hero = document.getElementById("heroDepth");
  let mxTarget = 0;
  let myTarget = 0;
  let mxCur = 0;
  let myCur = 0;

  if (hero && finePointer && !reducedMotion) {
    hero.addEventListener(
      "pointermove",
      (e) => {
        const rect = hero.getBoundingClientRect();
        mxTarget = clamp(((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2, -1, 1);
        myTarget = clamp(((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2, -1, 1);
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", () => {
      mxTarget = 0;
      myTarget = 0;
    });
  }

  /* =========================================================================
     2. BEAT 2 — LIVE COLLAPSING SPLIT STAGE
     ========================================================================= */
  const splitStage = document.getElementById("splitStage");

  /* =========================================================================
     3. BEAT 3 — AUTHORED SILENCE REVEAL
     ========================================================================= */
  const beatPause = document.getElementById("beatPause");
  if (beatPause) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              beatPause.classList.add("is-visible");
              io.disconnect();
            }
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
      );
      io.observe(beatPause);
    } else {
      beatPause.classList.add("is-visible");
    }
  }

  /* =========================================================================
     4. BEAT 4 — ENGINEERED PEAK: 2K SCRUB FLYTHROUGH + SELF-DRAWING BLUEPRINT
     - Silent background preloading (0ms LCP penalty on Beat 1!)
     - Continuous visible-life frame mapping + dwell curve (never freezes on entry/exit!)
     - Lerped playhead (0.16)
     - Signature move: stroke-dashoffset cargo blueprint + 0m->420m quay trace
     ========================================================================= */
  const peakStage = document.getElementById("harborPeak");
  const canvas = document.getElementById("harborPeakCanvas");
  const peakBeats = document.querySelectorAll(".peak-beat");
  const quayStations = document.querySelectorAll(".quay-station");
  const meterOut = document.getElementById("quayMeters");
  const frameOut = document.getElementById("quayFrame");
  const bpPaths = document.querySelectorAll(".bp-draw");

  // Prepare SVG stroke lengths for self-drawing blueprint
  const bpLengths = [];
  bpPaths.forEach((path) => {
    const len = typeof path.getTotalLength === "function" ? path.getTotalLength() : 120;
    bpLengths.push(len);
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
  });

  let ctx = null;
  let TOTAL_FRAMES = 73;
  let FRAMES_BASE = "./assets/frames/frame_";
  let frames = [];
  let canvasW = 0;
  let canvasH = 0;
  let lastDrawnIdx = -1;

  if (peakStage && canvas) {
    ctx = canvas.getContext("2d", { alpha: false });
    TOTAL_FRAMES = Number(peakStage.dataset.frameCount || 73);
    FRAMES_BASE = peakStage.dataset.framesBase || "./assets/frames/frame_";
    frames = new Array(TOTAL_FRAMES);

    const pad3 = (n) => String(n).padStart(3, "0");

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvasW = Math.max(1, Math.round(rect.width * dpr));
      canvasH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== canvasW || canvas.height !== canvasH) {
        canvas.width = canvasW;
        canvas.height = canvasH;
      }
      lastDrawnIdx = -1;
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const drawCover = (img) => {
      if (!ctx || !img || !img.complete || img.naturalWidth === 0) return;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const imgRatio = iw / ih;
      const canvasRatio = canvasW / canvasH;
      let drawW, drawH, ox, oy;
      if (canvasRatio > imgRatio) {
        drawW = canvasW;
        drawH = canvasW / imgRatio;
        ox = 0;
        oy = (canvasH - drawH) * 0.5;
      } else {
        drawH = canvasH;
        drawW = canvasH * imgRatio;
        ox = (canvasW - drawW) * 0.5;
        oy = 0;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, ox, oy, drawW, drawH);
    };

    const getBestFrame = (idx) => {
      if (frames[idx] && frames[idx].complete && frames[idx].naturalWidth > 0) return frames[idx];
      for (let d = 1; d < TOTAL_FRAMES; d++) {
        if (idx - d >= 0 && frames[idx - d]?.complete && frames[idx - d].naturalWidth > 0) return frames[idx - d];
        if (idx + d < TOTAL_FRAMES && frames[idx + d]?.complete && frames[idx + d].naturalWidth > 0) return frames[idx + d];
      }
      return null;
    };

    // Silent background preload: frame 1 immediately, then stream remaining 72 frames cleanly
    const loadFrame = (i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (i === 0 && lastDrawnIdx === -1) {
          drawCover(img);
          lastDrawnIdx = 0;
        }
      };
      img.src = `${FRAMES_BASE}${pad3(i + 1)}.webp`;
      frames[i] = img;
    };

    loadFrame(0);
    const startRest = () => {
      for (let i = 1; i < TOTAL_FRAMES; i++) loadFrame(i);
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(startRest, { timeout: 600 });
    } else {
      setTimeout(startRest, 180);
    }

    // Store helper on stage for render loop
    peakStage._drawFrame = (idx) => {
      if (idx === lastDrawnIdx) return;
      const best = getBestFrame(idx);
      if (best) {
        drawCover(best);
        lastDrawnIdx = idx;
      }
    };

    // Clickable quay trace stations jump smoothly to their corresponding peak scroll offset
    const stationStops = [0.12, 0.5, 0.86];
    quayStations.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const scrollable = Math.max(1, peakStage.offsetHeight - window.innerHeight);
        const top = peakStage.offsetTop + scrollable * stationStops[idx];
        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  }

  /* =========================================================================
     5. BEAT 5 — HORIZONTAL PAN FOLIO RAIL (Measured Overflow, Zero Dead Scroll)
     ========================================================================= */
  const folioPan = document.getElementById("folioPan");
  const folioTrack = document.getElementById("folioTrack");
  let panOverflow = 0;

  const measurePan = () => {
    if (!folioPan || !folioTrack) return;
    if (isMobile()) {
      panOverflow = 0;
      return;
    }
    panOverflow = Math.max(0, folioTrack.scrollWidth - window.innerWidth);
    // Keep scroll span proportional to actual measured overflow so scroll never feels dead
    const desiredH = Math.max(window.innerHeight * 1.8, window.innerHeight + panOverflow * 1.15);
    folioPan.style.height = `${Math.round(desiredH)}px`;
  };

  window.addEventListener("resize", measurePan);
  window.addEventListener("load", measurePan);
  measurePan();

  /* =========================================================================
     6. BEAT 6 — MAGNETIC PRIMARY CTA (Desktop Fine Pointer Only)
     ========================================================================= */
  const magnetBtn = document.querySelector("[data-magnet]");
  if (magnetBtn && finePointer && !reducedMotion) {
    const strength = Number(magnetBtn.dataset.magnet || 0.22);
    magnetBtn.addEventListener("pointermove", (e) => {
      const r = magnetBtn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * strength;
      const dy = (e.clientY - (r.top + r.height / 2)) * strength;
      magnetBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    magnetBtn.addEventListener("pointerleave", () => {
      magnetBtn.style.transform = "";
    });
  }

  /* =========================================================================
     7. MASTHEAD CONTRAST SWITCH (Dark over Hero / Pause / Peak / Close, Paper over Split / Pan)
     ========================================================================= */
  const masthead = document.getElementById("masthead");
  const lightSections = [splitStage, folioPan].filter(Boolean);

  /* =========================================================================
     8. UNIFIED 60-FPS SCROLL & PLAYHEAD RAF LOOP
     ========================================================================= */
  let peakTargetClip = 0;
  let peakSmoothClip = 0;
  let activePeakBeat = -1;

  // Gentle dwell remapping (faster on slide-in/out edges, settles inside the pin)
  const applyDwell = (t, d = 0.36) => {
    const c = clamp(t, 0, 1);
    return clamp(c + (d / (2 * Math.PI)) * Math.sin(2 * Math.PI * c) * -1, 0, 1);
  };

  const tick = () => {
    requestAnimationFrame(tick);
    const vh = window.innerHeight || 900;

    // 1. Hero dimensional planes + lerped pointer
    if (hero && !isMobile() && !reducedMotion) {
      mxCur = lerp(mxCur, mxTarget, 0.09);
      myCur = lerp(myCur, myTarget, 0.09);
      const r = hero.getBoundingClientRect();
      const span = Math.max(1, hero.offsetHeight - vh);
      const hp = clamp(-r.top / span, 0, 1);
      hero.style.setProperty("--hero-p", hp.toFixed(4));
      hero.style.setProperty("--mx", mxCur.toFixed(4));
      hero.style.setProperty("--my", myCur.toFixed(4));
    }

    // 2. Collapsing Split Stage (50% -> 0% risk layer collapses to reveal engineered standard)
    if (splitStage && !isMobile()) {
      const r = splitStage.getBoundingClientRect();
      const span = Math.max(1, splitStage.offsetHeight - vh);
      const sp = clamp(-r.top / span, 0, 1);
      // Smooth hold at 50% for first 18% of pin so visitor reads both sides, then sweeps cleanly to 0%
      const sweep = clamp((sp - 0.16) / 0.66, 0, 1);
      const easedSweep = 1 - Math.pow(1 - sweep, 3);
      const splitX = 50 * (1 - easedSweep);
      const divOp = clamp(splitX / 10, 0, 1);
      splitStage.style.setProperty("--split-p", sp.toFixed(4));
      splitStage.style.setProperty("--split-x", `${splitX.toFixed(2)}%`);
      splitStage.style.setProperty("--split-div-op", divOp.toFixed(3));
    }

    // 3. Engineered Peak (Continuous visible-life frame scrub + dwell + self-drawing SVG blueprint)
    if (peakStage) {
      const r = peakStage.getBoundingClientRect();
      const pinSpan = Math.max(1, peakStage.offsetHeight - vh);
      const pinP = clamp(-r.top / pinSpan, 0, 1);

      // Visible-life mapping: frames move smoothly from entry through exit (zero frozen first/last frame)
      const visTotal = peakStage.offsetHeight + vh;
      const visRaw = clamp((vh - r.top) / Math.max(1, visTotal), 0, 1);
      peakTargetClip = applyDwell(visRaw, 0.34);

      peakSmoothClip = lerp(peakSmoothClip, peakTargetClip, reducedMotion ? 1 : 0.16);
      if (Math.abs(peakTargetClip - peakSmoothClip) < 0.0004) peakSmoothClip = peakTargetClip;

      const frameIdx = clamp(Math.round(peakSmoothClip * (TOTAL_FRAMES - 1)), 0, TOTAL_FRAMES - 1);
      if (peakStage._drawFrame) peakStage._drawFrame(frameIdx);

      // Drive self-drawing SVG blueprint & quay ruler off pinned progress
      peakStage.style.setProperty("--peak-p", pinP.toFixed(4));

      // Draw SVG blueprint paths progressively across 0 -> 0.88 of pin
      const drawP = clamp(pinP / 0.88, 0.06, 1);
      for (let i = 0; i < bpPaths.length; i++) {
        const len = bpLengths[i];
        bpPaths[i].style.strokeDashoffset = `${(len * (1 - drawP)).toFixed(1)}`;
      }

      if (meterOut) {
        meterOut.textContent = `${String(Math.round(pinP * 420)).padStart(3, "0")} m`;
      }
      if (frameOut) {
        frameOut.textContent = `${String(frameIdx + 1).padStart(2, "0")} / ${TOTAL_FRAMES}`;
      }

      // Sync 3 narrative beats & stamped quay stations
      const beatIdx = pinP >= 0.66 ? 2 : pinP >= 0.33 ? 1 : 0;
      if (beatIdx !== activePeakBeat) {
        activePeakBeat = beatIdx;
        peakBeats.forEach((b, i) => b.classList.toggle("is-active", i === beatIdx));
      }
      quayStations.forEach((s, i) => {
        s.classList.toggle("is-stamped", i <= beatIdx);
        s.classList.toggle("is-current-mobile", i === beatIdx);
      });
    }

    // 4. Horizontal Pan Folio Rail
    if (folioPan && folioTrack && !isMobile() && panOverflow > 0) {
      const r = folioPan.getBoundingClientRect();
      const span = Math.max(1, folioPan.offsetHeight - vh);
      const pp = clamp(-r.top / span, 0, 1);
      folioPan.style.setProperty("--pan-x", `${(pp * panOverflow).toFixed(1)}px`);
    }

    // 5. Masthead automatic light/dark polarity check
    if (masthead) {
      let overLight = false;
      for (let i = 0; i < lightSections.length; i++) {
        const r = lightSections[i].getBoundingClientRect();
        if (r.top <= 56 && r.bottom >= 56) {
          overLight = true;
          break;
        }
      }
      masthead.classList.toggle("masthead--dark", !overLight);
    }
  };

  requestAnimationFrame(tick);
})();

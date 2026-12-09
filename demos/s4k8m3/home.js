(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isMobile = () => window.innerWidth <= 900;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* =========================================================================
     1. SIGNATURE MOVE — LIVE TIME-OF-DAY LAKE LIGHT REGRADER
     Shifts lighting, photos, ground tones, and room-window reflection together
     ========================================================================= */
  const timeButtons = document.querySelectorAll(".daylight-btn[data-time]");
  const timeLabel = document.getElementById("daylightStatus");
  const timeLabels = {
    morning: "06:30 Morgenlicht über dem See",
    noon: "13:00 Klares Sommerlicht am Ufer",
    evening: "20:15 Ruhiges Abendgold am Wasser"
  };

  const setTimeOfDay = (mode) => {
    if (!timeLabels[mode]) return;
    document.documentElement.dataset.time = mode;
    timeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.time === mode));
    });
    if (timeLabel) timeLabel.textContent = timeLabels[mode];
  };

  timeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setTimeOfDay(btn.dataset.time));
  });
  setTimeOfDay("morning");

  /* =========================================================================
     2. BEAT 1 — DIMENSIONAL 3-PLANE MORNING PIER HERO (Scroll + Pointer Depth)
     ========================================================================= */
  const lakeHero = document.getElementById("lakeHero");
  let mxT = 0;
  let myT = 0;
  let mxC = 0;
  let myC = 0;

  if (lakeHero && finePointer && !reducedMotion) {
    lakeHero.addEventListener(
      "pointermove",
      (e) => {
        const r = lakeHero.getBoundingClientRect();
        mxT = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2, -1, 1);
        myT = clamp(((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2, -1, 1);
      },
      { passive: true }
    );
    lakeHero.addEventListener("pointerleave", () => {
      mxT = 0;
      myT = 0;
    });
  }

  /* =========================================================================
     3. BEAT 3 — ENGINEERED PEAK: ARCHITECTURAL ROOM-WINDOW PULL-BACK
     ========================================================================= */
  const windowPeak = document.getElementById("windowPeak");
  const windowBeats = document.querySelectorAll(".window-beat");
  const windowZoomOut = document.getElementById("windowStageLabel");
  let activeWinBeat = -1;
  let smoothWinP = 0;

  /* =========================================================================
     4. BEAT 4 — CHAPTERED FOLIO LEDGER PREVIEW PLATE
     ========================================================================= */
  const ledgerRows = document.querySelectorAll(".ledger-row[data-preview]");
  const previewImgs = document.querySelectorAll(".ledger-preview__img[data-preview-id]");
  const previewCaption = document.getElementById("ledgerPreviewCaption");

  const activateLedger = (id, caption) => {
    ledgerRows.forEach((row) => row.classList.toggle("is-active", row.dataset.preview === id));
    previewImgs.forEach((img) => img.classList.toggle("is-active", img.dataset.previewId === id));
    if (previewCaption && caption) previewCaption.textContent = caption;
  };

  ledgerRows.forEach((row) => {
    const id = row.dataset.preview;
    const cap = row.dataset.caption;
    row.addEventListener("mouseenter", () => activateLedger(id, cap));
    row.addEventListener("focus", () => activateLedger(id, cap));
  });

  /* =========================================================================
     5. UNIFIED 60-FPS SCROLL & DEPTH LOOP
     ========================================================================= */
  const tick = () => {
    requestAnimationFrame(tick);
    const vh = window.innerHeight || 900;

    if (lakeHero && !isMobile() && !reducedMotion) {
      mxC = lerp(mxC, mxT, 0.08);
      myC = lerp(myC, myT, 0.08);
      const r = lakeHero.getBoundingClientRect();
      const span = Math.max(1, lakeHero.offsetHeight - vh);
      const hp = clamp(-r.top / span, 0, 1);
      lakeHero.style.setProperty("--hero-p", hp.toFixed(4));
      lakeHero.style.setProperty("--mx", mxC.toFixed(4));
      lakeHero.style.setProperty("--my", myC.toFixed(4));
    }

    if (windowPeak) {
      const r = windowPeak.getBoundingClientRect();
      const span = Math.max(1, windowPeak.offsetHeight - vh);
      const rawP = clamp(-r.top / span, 0, 1);
      // Smooth cubic settle so the room pulls back gracefully and holds its composed frame
      const targetP = clamp(rawP / 0.86, 0, 1);
      const easedTarget = 1 - Math.pow(1 - targetP, 2.2);
      smoothWinP = lerp(smoothWinP, easedTarget, reducedMotion ? 1 : 0.14);
      if (Math.abs(easedTarget - smoothWinP) < 0.0005) smoothWinP = easedTarget;

      windowPeak.style.setProperty("--win-p", smoothWinP.toFixed(4));

      const beatIdx = rawP >= 0.48 ? 1 : 0;
      if (beatIdx !== activeWinBeat) {
        activeWinBeat = beatIdx;
        windowBeats.forEach((b, i) => b.classList.toggle("is-active", i === beatIdx));
        if (windowZoomOut) {
          windowZoomOut.textContent =
            beatIdx === 0 ? "Seeblick-Fenster · Symbolbild" : "Direkt beim Gastgeber · Symbolbild";
        }
      }
    }
  };

  requestAnimationFrame(tick);
})();

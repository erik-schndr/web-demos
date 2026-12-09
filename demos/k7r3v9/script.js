(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* =========================================================================
     1. COMMON UI: DEMO STRIP, MOBILE MENU, FOOTER DISCLOSURE, PAGE CURTAIN
     ========================================================================= */
  const demoStrip = document.getElementById("demoStrip");
  const closeDemoStrip = document.getElementById("closeDemoStrip");
  if (demoStrip && closeDemoStrip) {
    if (sessionStorage.getItem("k7r3v9_strip_closed") === "1") {
      demoStrip.classList.add("is-hidden");
    }
    closeDemoStrip.addEventListener("click", () => {
      demoStrip.classList.add("is-hidden");
      sessionStorage.setItem("k7r3v9_strip_closed", "1");
    });
  }

  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
      menuToggle.textContent = open ? "Menü" : "Schließen";
    });
  }

  const footerInfoBtn = document.getElementById("footerInfoBtn");
  const footerDisclosure = document.getElementById("footerDisclosure");
  if (footerInfoBtn && footerDisclosure) {
    footerInfoBtn.addEventListener("click", () => {
      footerDisclosure.hidden = !footerDisclosure.hidden;
    });
  }

  const curtain = document.getElementById("pageCurtain");
  if (curtain && !reducedMotion) {
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) return;
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add("is-entering");
        setTimeout(() => { window.location.href = href; }, 240);
      });
    });
    window.addEventListener("pageshow", () => curtain.classList.remove("is-entering"));
  }

  const scrollLine = document.getElementById("scrollLine");
  const updateScrollLine = () => {
    if (!scrollLine) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (h > 0) scrollLine.style.width = `${clamp((window.scrollY / h) * 100, 0, 100)}%`;
  };
  window.addEventListener("scroll", updateScrollLine, { passive: true });
  updateScrollLine();

  /* =========================================================================
     2. HERO SHOWROOM PLATE SUBTLE POINTER DEPTH (DESKTOP ONLY)
     ========================================================================= */
  const heroPlate = document.getElementById("showroomPlate");
  if (heroPlate && finePointer && !reducedMotion) {
    heroPlate.addEventListener("pointermove", (e) => {
      const r = heroPlate.getBoundingClientRect();
      const mx = clamp(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2, -1, 1);
      const my = clamp(((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2, -1, 1);
      heroPlate.style.setProperty("--mx", mx.toFixed(3));
      heroPlate.style.setProperty("--my", my.toFixed(3));
    }, { passive: true });
    heroPlate.addEventListener("pointerleave", () => {
      heroPlate.style.setProperty("--mx", "0");
      heroPlate.style.setProperty("--my", "0");
    });
  }

  /* =========================================================================
     3. FILTERABLE VEHICLE & CLASSIC CATALOG (index.html & fahrzeuge.html)
     ========================================================================= */
  const filterTabs = document.querySelectorAll(".filter-tab[data-filter]");
  const catalogRows = document.querySelectorAll(".catalog-row[data-category]");
  if (filterTabs.length && catalogRows.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const val = tab.dataset.filter;
        filterTabs.forEach((t) => {
          t.classList.toggle("is-active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });
        catalogRows.forEach((row) => {
          row.hidden = val !== "alle" && row.dataset.category !== val;
        });
      });
    });
  }

  /* =========================================================================
     4. ENGINEERED PEAK — 1080p SCROLL-SCRUBBED WORKSHOP BAY WALKTHROUGH
     - Silent background frame preload (0ms LCP hit on hero!)
     - Continuous visible-life mapping + dwell + 0.16 lerped playhead
     ========================================================================= */
  const peakStage = document.getElementById("workshopPeak");
  const canvas = document.getElementById("workshopCanvas");
  if (peakStage && canvas) {
    const ctx = canvas.getContext("2d", { alpha: false });
    const TOTAL = Number(peakStage.dataset.frameCount || 72);
    const BASE = peakStage.dataset.framesBase || "./assets/frames/frame_";
    const beats = document.querySelectorAll(".peak-beat");
    const stations = document.querySelectorAll(".bay-station");
    const frameOut = document.getElementById("bayFrameOut");
    const pad3 = (n) => String(n).padStart(3, "0");

    const frames = new Array(TOTAL);
    let cw = 0;
    let ch = 0;
    let lastIdx = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      cw = Math.max(1, Math.round(r.width * dpr));
      ch = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      lastIdx = -1;
    };
    window.addEventListener("resize", resize);
    resize();

    const drawCover = (img) => {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let dw, dh, ox, oy;
      if (cr > ir) {
        dw = cw; dh = cw / ir; ox = 0; oy = (ch - dh) * 0.5;
      } else {
        dh = ch; dw = ch * ir; ox = (cw - dw) * 0.5; oy = 0;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, ox, oy, dw, dh);
    };

    const getBest = (idx) => {
      if (frames[idx]?.complete && frames[idx].naturalWidth > 0) return frames[idx];
      for (let d = 1; d < TOTAL; d++) {
        if (idx - d >= 0 && frames[idx - d]?.complete && frames[idx - d].naturalWidth > 0) return frames[idx - d];
        if (idx + d < TOTAL && frames[idx + d]?.complete && frames[idx + d].naturalWidth > 0) return frames[idx + d];
      }
      return null;
    };

    const loadFrame = (i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (i === 0 && lastIdx === -1) { drawCover(img); lastIdx = 0; }
      };
      img.src = `${BASE}${pad3(i + 1)}.webp`;
      frames[i] = img;
    };

    loadFrame(0);
    const loadRest = () => { for (let i = 1; i < TOTAL; i++) loadFrame(i); };
    if ("requestIdleCallback" in window) window.requestIdleCallback(loadRest, { timeout: 500 });
    else setTimeout(loadRest, 150);

    const stops = [0.1, 0.5, 0.88];
    stations.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const span = Math.max(1, peakStage.offsetHeight - window.innerHeight);
        window.scrollTo({ top: peakStage.offsetTop + span * stops[idx], behavior: "smooth" });
      });
    });

    let smoothClip = 0;
    let activeBeat = -1;
    const applyDwell = (t, d = 0.34) => clamp(t - (d / (2 * Math.PI)) * Math.sin(2 * Math.PI * t), 0, 1);

    const tick = () => {
      requestAnimationFrame(tick);
      const vh = window.innerHeight || 900;
      const r = peakStage.getBoundingClientRect();
      const pinSpan = Math.max(1, peakStage.offsetHeight - vh);
      const pinP = clamp(-r.top / pinSpan, 0, 1);

      const visTotal = peakStage.offsetHeight + vh;
      const visRaw = clamp((vh - r.top) / Math.max(1, visTotal), 0, 1);
      const targetClip = applyDwell(visRaw, 0.34);

      smoothClip = lerp(smoothClip, targetClip, reducedMotion ? 1 : 0.16);
      if (Math.abs(targetClip - smoothClip) < 0.0004) smoothClip = targetClip;

      const idx = clamp(Math.round(smoothClip * (TOTAL - 1)), 0, TOTAL - 1);
      if (idx !== lastIdx) {
        const best = getBest(idx);
        if (best) { drawCover(best); lastIdx = idx; }
      }

      peakStage.style.setProperty("--peak-p", pinP.toFixed(4));
      if (frameOut) frameOut.textContent = `${String(idx + 1).padStart(2, "0")} / ${TOTAL}`;

      const bIdx = pinP >= 0.66 ? 2 : pinP >= 0.33 ? 1 : 0;
      if (bIdx !== activeBeat) {
        activeBeat = bIdx;
        beats.forEach((b, i) => b.classList.toggle("is-active", i === bIdx));
      }
      stations.forEach((s, i) => {
        s.classList.toggle("is-active", i <= bIdx);
        s.classList.toggle("is-current-mobile", i === bIdx);
      });
    };
    requestAnimationFrame(tick);
  }

  /* =========================================================================
     5. SIGNATURE MOVE — INTERACTIVE WERKSTATT-TAKT SERVICE-KONFIGURATOR
     ========================================================================= */
  const taktButtons = document.querySelectorAll(".takt-item[data-service]");
  const taktTime = document.getElementById("taktTimeOut");
  const taktList = document.getElementById("taktSelectedList");
  const taktLink = document.getElementById("taktHandoffLink");

  if (taktButtons.length && taktTime && taktList && taktLink) {
    const updateTakt = () => {
      let mins = 0;
      const picked = [];
      taktButtons.forEach((btn) => {
        if (btn.getAttribute("aria-pressed") === "true") {
          mins += Number(btn.dataset.mins || 0);
          picked.push(btn.dataset.service);
        }
      });

      if (picked.length === 0) {
        taktTime.textContent = "Nach Auswahl";
        taktList.innerHTML = "<li>Wählen Sie links eine oder mehrere Arbeiten aus.</li>";
        taktLink.href = "./termin.html?thema=Werkstatttermin";
      } else {
        const hrs = mins / 60;
        taktTime.textContent = mins < 90 ? `ca. ${mins} Min.` : `ca. ${hrs.toFixed(1).replace(".", ",")} Std.`;
        taktList.innerHTML = picked.map((s) => `<li>${s}</li>`).join("");
        const q = encodeURIComponent(picked.join(", "));
        taktLink.href = `./termin.html?thema=Werkstatttermin&umfang=${q}`;
      }
    };

    taktButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = btn.getAttribute("aria-pressed") === "true";
        btn.setAttribute("aria-pressed", String(!cur));
        updateTakt();
      });
    });
    updateTakt();
  }

  /* =========================================================================
     6. DSGVO 2-KLICK-KARTE (ueber-uns.html)
     ========================================================================= */
  const loadMapBtn = document.getElementById("loadMapBtn");
  const mapTarget = document.getElementById("mapLoadedBox");
  if (loadMapBtn && mapTarget) {
    loadMapBtn.addEventListener("click", () => {
      mapTarget.hidden = false;
      loadMapBtn.disabled = true;
      loadMapBtn.textContent = "Karten-Platzhalter aktiviert";
    });
  }

  /* =========================================================================
     7. 3-SCHRITT-TERMIN- & ANFRAGE-ASSISTENT (termin.html)
     ========================================================================= */
  const wizard = document.getElementById("bookingWizard");
  if (wizard) {
    const panels = wizard.querySelectorAll(".wizard-panel");
    const stepTags = wizard.querySelectorAll(".wizard-step");
    const choiceBtns = wizard.querySelectorAll(".choice-btn");
    const topicInput = document.getElementById("wizTopic");
    const notesInput = document.getElementById("wizNotes");
    const confirmBox = document.getElementById("wizConfirm");
    let step = 0;

    // Pre-fill from URL params (Werkstatt-Takt or Vehicle Catalog handoff!)
    const params = new URLSearchParams(window.location.search);
    const pThema = params.get("thema");
    const pUmfang = params.get("umfang");
    if (pThema && topicInput) {
      topicInput.value = pThema;
      choiceBtns.forEach((b) => b.classList.toggle("is-selected", b.dataset.choice === pThema));
    }
    if (pUmfang && notesInput) {
      notesInput.value = `Gewählter Leistungsumfang: ${pUmfang}`;
    }

    const showStep = (idx) => {
      step = clamp(idx, 0, panels.length - 1);
      panels.forEach((p, i) => { p.hidden = i !== step; });
      stepTags.forEach((t, i) => t.classList.toggle("is-active", i === step));
    };

    choiceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        choiceBtns.forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        if (topicInput) topicInput.value = btn.dataset.choice || "Werkstatttermin";
      });
    });

    wizard.querySelectorAll("[data-next]").forEach((b) => b.addEventListener("click", () => showStep(step + 1)));
    wizard.querySelectorAll("[data-prev]").forEach((b) => b.addEventListener("click", () => showStep(step - 1)));

    wizard.addEventListener("submit", (e) => {
      e.preventDefault();
      if (confirmBox) {
        const topic = topicInput ? topicInput.value : "Werkstatttermin";
        const name = (document.getElementById("wizName")?.value || "Gast").trim();
        confirmBox.hidden = false;
        confirmBox.innerHTML = `<strong>Demo-Anfrage erfasst (${topic})</strong><p style="margin:0.5rem 0 0;">Vielen Dank, ${name}. In der fertigen Website wird diese Anfrage direkt per E-Mail an Ihr Autohaus übermittelt. In dieser Vorschau werden keine Daten gespeichert oder versendet.</p>`;
      }
    });
  }
})();

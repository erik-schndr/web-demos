(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => window.innerWidth <= 920;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* =========================================================================
     1. COMMON UI: DEMO STRIP, MOBILE MENU, FOOTER DISCLOSURE, PAGE CURTAIN
     ========================================================================= */
  const demoStrip = document.getElementById("demoStrip");
  const closeDemoStrip = document.getElementById("closeDemoStrip");
  if (demoStrip && closeDemoStrip) {
    if (sessionStorage.getItem("m9v2x6_strip_closed") === "1") demoStrip.classList.add("is-hidden");
    closeDemoStrip.addEventListener("click", () => {
      demoStrip.classList.add("is-hidden");
      sessionStorage.setItem("m9v2x6_strip_closed", "1");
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
     2. SIGNATURE MOVE — LIVE 3-ZONE SVG INDUSTRIAL FACILITY SCHEMATIC
     ========================================================================= */
  const plantZones = document.querySelectorAll(".plant-zone[data-zone]");
  const plantTabs = document.querySelectorAll(".plant-tab[data-zone]");
  const plantReadout = document.getElementById("plantReadoutText");
  const plantZoneCode = document.getElementById("plantZoneCode");
  const zoneSpecs = {
    elektro: {
      code: "ZONE A · ENERGIE & STEUERUNG",
      text: "Schaltschrank-Prüfung, Elektromontage, Antriebstechnik und Störungsbehebung im laufenden Betrieb."
    },
    montage: {
      code: "ZONE B · MASCHINEN & LOGISTIK",
      text: "Maschinen-De- und Remontage, Fördertechnik, Schlosserarbeiten und planmäßige Wartungsintervalle."
    },
    gebaeude: {
      code: "ZONE C · GEBÄUDETECHNIK",
      text: "Technisches Gebäudemanagement, Medienleitungen, Hallentechnik und umweltverträgliche Betriebsstoffe."
    }
  };

  const setPlantZone = (zone) => {
    if (!zoneSpecs[zone]) return;
    plantZones.forEach((z) => z.classList.toggle("is-active", z.dataset.zone === zone));
    plantTabs.forEach((t) => {
      t.classList.toggle("is-active", t.dataset.zone === zone);
      t.setAttribute("aria-pressed", String(t.dataset.zone === zone));
    });
    if (plantReadout) plantReadout.textContent = zoneSpecs[zone].text;
    if (plantZoneCode) plantZoneCode.textContent = zoneSpecs[zone].code;
  };

  plantZones.forEach((z) => {
    z.addEventListener("click", () => setPlantZone(z.dataset.zone));
    z.addEventListener("mouseenter", () => setPlantZone(z.dataset.zone));
  });
  plantTabs.forEach((t) => t.addEventListener("click", () => setPlantZone(t.dataset.zone)));

  /* =========================================================================
     3. ENGINEERED PEAK — 4-DOMAIN CLIP-PATH DOCUMENTARY STAGE
     ========================================================================= */
  const peak = document.getElementById("facilityPeak");
  const stepBtns = document.querySelectorAll(".facility-step-btn[data-stage]");
  const panels = document.querySelectorAll(".facility-panel[data-stage]");
  const slides = document.querySelectorAll(".facility-slide[data-stage]");

  if (peak && panels.length && slides.length) {
    let activeStage = 0;

    const applyStage = (idx) => {
      activeStage = clamp(idx, 0, panels.length - 1);
      stepBtns.forEach((b, i) => b.classList.toggle("is-active", i === activeStage));
      panels.forEach((p, i) => p.classList.toggle("is-active", i === activeStage));
      slides.forEach((s, i) => s.classList.toggle("is-revealed", i <= activeStage));
    };

    stepBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        if (isMobile()) {
          applyStage(idx);
        } else {
          const span = Math.max(1, peak.offsetHeight - window.innerHeight);
          const stop = (idx + 0.12) / panels.length;
          window.scrollTo({ top: peak.offsetTop + span * stop, behavior: "smooth" });
        }
      });
    });

    const onScrollPeak = () => {
      if (isMobile()) return;
      const r = peak.getBoundingClientRect();
      const span = Math.max(1, peak.offsetHeight - window.innerHeight);
      const p = clamp(-r.top / span, 0, 0.999);
      const idx = Math.floor(p * panels.length);
      if (idx !== activeStage) applyStage(idx);
    };

    window.addEventListener("scroll", onScrollPeak, { passive: true });
    applyStage(0);
  }

  /* =========================================================================
     4. 60-SECOND SKILLED-TRADES QUICK-APPLY (index.html & karriere.html)
     ========================================================================= */
  const quickForm = document.getElementById("quickApplyForm");
  if (quickForm) {
    const pills = quickForm.querySelectorAll(".role-pill");
    const roleInput = document.getElementById("qaRole");
    const confirmBox = document.getElementById("qaConfirm");

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => p.classList.remove("is-selected"));
        pill.classList.add("is-selected");
        if (roleInput) roleInput.value = pill.textContent.trim();
      });
    });

    quickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!confirmBox) return;
      const role = roleInput ? roleInput.value : "Fachkraft";
      const name = (document.getElementById("qaName")?.value || "Bewerber").trim();
      confirmBox.hidden = false;
      confirmBox.innerHTML = `<strong>Demo-Kurzbewerbung erfasst (${role})</strong><br>Danke, ${name}. In der fertigen Website landet diese Kurzanfrage ohne Lebenslauf direkt bei Ihrer Personalansprechpartnerin. Hier werden keine Daten gespeichert.`;
    });
  }

  /* =========================================================================
     5. DSGVO 2-KLICK-KARTE (ueber-uns.html)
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
     6. 3-SCHRITT-B2B-EINSATZANFRAGE (kontakt.html)
     ========================================================================= */
  const wizard = document.getElementById("b2bWizard");
  if (wizard) {
    const wPanels = wizard.querySelectorAll(".wizard-panel");
    const wSteps = wizard.querySelectorAll(".wizard-step");
    const wChoices = wizard.querySelectorAll(".choice-btn");
    const topicInput = document.getElementById("wizTopic");
    const confirmBox = document.getElementById("wizConfirm");
    let step = 0;

    const showStep = (idx) => {
      step = clamp(idx, 0, wPanels.length - 1);
      wPanels.forEach((p, i) => { p.hidden = i !== step; });
      wSteps.forEach((s, i) => s.classList.toggle("is-active", i === step));
    };

    wChoices.forEach((btn) => {
      btn.addEventListener("click", () => {
        wChoices.forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        if (topicInput) topicInput.value = btn.dataset.choice || "Wartung & Service";
      });
    });

    wizard.querySelectorAll("[data-next]").forEach((b) => b.addEventListener("click", () => showStep(step + 1)));
    wizard.querySelectorAll("[data-prev]").forEach((b) => b.addEventListener("click", () => showStep(step - 1)));

    wizard.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!confirmBox) return;
      const topic = topicInput ? topicInput.value : "Wartung & Service";
      const company = (document.getElementById("wizCompany")?.value || "Ihr Betrieb").trim();
      confirmBox.hidden = false;
      confirmBox.innerHTML = `<strong>Demo-Einsatzanfrage erfasst (${topic})</strong><br>Vielen Dank für Ihre Test-Anfrage (${company}). In der Live-Website wird diese Anfrage direkt an Ihr Service-Team zugestellt.`;
    });
  }
})();

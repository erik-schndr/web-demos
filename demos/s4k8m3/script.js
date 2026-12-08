(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Preloader (nur Startseite, 1x pro Session)
  const preloader = document.getElementById("preloader");
  if (preloader) {
    const fill = document.getElementById("preloaderFill");
    const pct = document.getElementById("preloaderPct");
    if (reducedMotion || sessionStorage.getItem("s4k8m3_loaded") === "1") {
      preloader.classList.add("is-done");
    } else {
      let val = 0;
      const timer = setInterval(() => {
        val = Math.min(100, val + 17);
        if (fill) fill.style.width = `${val}%`;
        if (pct) pct.textContent = `${String(val).padStart(3, "0")}%`;
        if (val >= 100) {
          clearInterval(timer);
          sessionStorage.setItem("s4k8m3_loaded", "1");
          setTimeout(() => preloader.classList.add("is-done"), 200);
        }
      }, 45);
    }
  }

  // 2. Smooth Multi-Page Transition Curtain
  const curtain = document.getElementById("pageCurtain");
  if (curtain && !reducedMotion) {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) return;
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add("is-entering");
        setTimeout(() => { window.location.href = href; }, 340);
      });
    });
    window.addEventListener("pageshow", () => curtain.classList.remove("is-entering"));
  }

  // 3. Scroll Progress + Masthead Theme Switch + 0-EUR Scroll Aperture Choreography
  const scrollLine = document.getElementById("scrollLine");
  const masthead = document.getElementById("masthead");
  const lakeStage = document.getElementById("lakeStage");
  const apertureFrame = document.getElementById("apertureFrame");
  const lakeImg = document.getElementById("lakeImg");
  const roomImg = document.getElementById("roomImg");
  const hudPhase = document.getElementById("hudPhase");
  const hudPct = document.getElementById("hudSplinePct");
  const chapters = document.querySelectorAll(".lake-chapter");
  const dotBtns = document.querySelectorAll(".hud-dot-btn");

  const phaseLabels = [
    "01 // MORGENLICHT AM SEE",
    "02 // ZIMMER MIT SEEBLICK",
    "03 // DIREKT BUCHEN"
  ];

  let targetP = 0;
  let smoothP = 0;
  let activeCh = -1;

  const updateScrollTargets = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollLine && h > 0) {
      scrollLine.style.width = `${Math.min(100, Math.max(0, (y / h) * 100))}%`;
    }
    if (lakeStage) {
      const rect = lakeStage.getBoundingClientRect();
      const scrollable = Math.max(1, lakeStage.offsetHeight - window.innerHeight);
      targetP = Math.min(1, Math.max(0, -rect.top / scrollable));
      if (masthead) {
        masthead.classList.toggle("masthead--over-hero", rect.bottom > 80);
      }
    }
  };

  window.addEventListener("scroll", updateScrollTargets, { passive: true });
  updateScrollTargets();

  if (lakeStage && apertureFrame) {
    const stops = [0.0, 0.5, 0.92];
    dotBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        const scrollable = Math.max(1, lakeStage.offsetHeight - window.innerHeight);
        window.scrollTo({ top: lakeStage.offsetTop + scrollable * stops[i], behavior: "smooth" });
      });
    });

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const renderAperture = () => {
      requestAnimationFrame(renderAperture);
      smoothP += (targetP - smoothP) * 0.12;
      if (Math.abs(targetP - smoothP) < 0.0004) smoothP = targetP;

      // Expand architectural window aperture cleanly to 100% full-bleed between 0 -> 0.42
      const openRatio = clamp01(smoothP / 0.42);
      const isWide = window.innerWidth >= 720;
      const topI = (isWide ? 11 : 10) * (1 - openRatio);
      const sideI = (isWide ? 14 : 7) * (1 - openRatio);
      const botI = (isWide ? 14 : 18) * (1 - openRatio);
      apertureFrame.style.clipPath = `inset(${topI.toFixed(2)}% ${sideI.toFixed(2)}% ${botI.toFixed(2)}% ${sideI.toFixed(2)}%)`;

      // Smooth cinematic Ken Burns zoom + cross-dissolve from lakeside pier -> panoramic room view
      if (lakeImg) {
        const s1 = 1.04 + smoothP * 0.14;
        lakeImg.style.transform = `scale(${s1.toFixed(4)})`;
      }
      if (roomImg) {
        const fade = clamp01((smoothP - 0.32) / 0.34);
        const s2 = 1.12 - fade * 0.08 + smoothP * 0.05;
        roomImg.style.opacity = fade.toFixed(3);
        roomImg.style.transform = `scale(${s2.toFixed(4)})`;
      }

      // Sync chapters
      let ch = 0;
      if (smoothP >= 0.72) ch = 2;
      else if (smoothP >= 0.35) ch = 1;

      if (ch !== activeCh) {
        activeCh = ch;
        chapters.forEach((c, idx) => c.classList.toggle("is-active", idx === ch));
        dotBtns.forEach((b, idx) => b.classList.toggle("is-active", idx === ch));
        if (hudPhase) hudPhase.textContent = phaseLabels[ch];
      }
      if (hudPct) {
        hudPct.textContent = `${String(Math.round(smoothP * 100)).padStart(3, "0")}%`;
      }
    };
    renderAperture();
  }

  // 4. GSAP ScrollTrigger Reveals
  if (window.gsap && !reducedMotion) {
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll(".gsap-reveal").forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: window.ScrollTrigger ? { trigger: el, start: "top 88%", once: true } : undefined
        }
      );
    });
  }

  // 5. Demo Strip & Mobile Menu
  const demoStrip = document.getElementById("demoStrip");
  const closeDemoStrip = document.getElementById("closeDemoStrip");
  if (closeDemoStrip && demoStrip) {
    closeDemoStrip.addEventListener("click", () => { demoStrip.hidden = true; });
  }

  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const open = !mobileMenu.hidden;
      mobileMenu.hidden = open;
      menuToggle.setAttribute("aria-expanded", String(!open));
      menuToggle.textContent = open ? "MENÜ +" : "SCHLIESSEN ×";
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "MENÜ +";
      });
    });
  }

  // 6. Zimmer-Kategorien Switcher (zimmer.html)
  const roomData = {
    seeblick: {
      kicker: "KATEGORIE 01 // PANORAMA",
      title: "Doppelzimmer mit direktem Seeblick",
      desc: "Helle, ruhige Doppelzimmer mit freiem Blick über das Wasser und das grüne Uferpanorama – ideal für erholsame Tage zu zweit.",
      size: "ca. 24 – 28 m² (Beispielangabe)",
      view: "Direkter Seeblick & Morgensonne",
      equip: "Doppelbett, Dusche/WC, TV, kostenloses WLAN, Sitzgelegenheit",
      access: "Bequem über den Hausaufzug erreichbar",
      price: "Richtpreis-Platzhalter: ab [XX] € / Nacht inkl. Frühstück"
    },
    komfort: {
      kicker: "KATEGORIE 02 // RUHE & NATUR",
      title: "Doppelzimmer zur Land- & Gartenseite",
      desc: "Gemütlich eingerichtete Doppelzimmer in ruhiger Lage – perfekt für Radreisende, Kurzurlauber und Geschäftsreisende.",
      size: "ca. 20 – 24 m² (Beispielangabe)",
      view: "Ruhige Park- & Gartenseite",
      equip: "Doppelbett, Dusche/WC, TV, kostenloses WLAN, Schreibtisch",
      access: "Aufzug im Haus, kostenfreie Parkplätze am Haus",
      price: "Richtpreis-Platzhalter: ab [XX] € / Nacht inkl. Frühstück"
    },
    einzel: {
      kicker: "KATEGORIE 03 // ALLEINREISENDE",
      title: "Einzelzimmer am See",
      desc: "Durchdacht geschnittene Einzelzimmer mit angenehmer Atmosphäre für Alleinreisende, Radfahrer und berufliche Aufenthalte.",
      size: "ca. 16 – 19 m² (Beispielangabe)",
      view: "Teilweise Seeblick oder ruhige Gartenlage",
      equip: "Komfort-Einzelbett, Dusche/WC, TV, WLAN, Arbeitsplatz",
      access: "Direkter Zugang zum Frühstücksraum & Seeufer",
      price: "Richtpreis-Platzhalter: ab [XX] € / Nacht inkl. Frühstück"
    },
    barrierearm: {
      kicker: "KATEGORIE 04 // KOMFORT",
      title: "Barrierearmes Zimmer",
      desc: "Großzügige Bewegungsflächen, schwellenfreier Zugang und Erreichbarkeit über den Aufzug für einen entspannten Aufenthalt ohne Hindernisse.",
      size: "ca. 26 – 30 m² (Beispielangabe)",
      view: "Ebenerdig / Aufzug-Anbindung",
      equip: "Geräumiges Bad, breite Türen, Dusche/WC, TV, WLAN",
      access: "Stufenfrei erreichbar, Parkplatz in Eingangsnähe",
      price: "Richtpreis-Platzhalter: auf direkte Anfrage"
    }
  };

  const roomTabs = document.querySelectorAll(".tab-btn[data-room]");
  if (roomTabs.length) {
    roomTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = roomData[btn.dataset.room];
        if (!d) return;
        roomTabs.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        document.getElementById("rKicker").textContent = d.kicker;
        document.getElementById("rTitle").textContent = d.title;
        document.getElementById("rDesc").textContent = d.desc;
        document.getElementById("rSize").textContent = d.size;
        document.getElementById("rView").textContent = d.view;
        document.getElementById("rEquip").textContent = d.equip;
        document.getElementById("rAccess").textContent = d.access;
        document.getElementById("rPrice").textContent = d.price;
      });
    });
  }

  // 7. 3-Schritt Direktbuchungs-Anfrage (anfrage.html)
  const form = document.getElementById("bookingWizard");
  const confirmBox = document.getElementById("bookingConfirm");
  const confirmText = document.getElementById("bookingConfirmText");
  const resetBtn = document.getElementById("bookingReset");

  if (form) {
    let step = 1;
    const panes = form.querySelectorAll(".booking-pane");
    const pills = document.querySelectorAll("[data-step-pill]");

    const goStep = (next) => {
      step = next;
      if (confirmBox) confirmBox.hidden = true;
      panes.forEach((p) => p.classList.toggle("is-active", Number(p.dataset.pane) === step));
      pills.forEach((pl) => pl.classList.toggle("is-active", Number(pl.dataset.stepPill) === step));
    };

    form.querySelectorAll("[data-next]").forEach((b) => b.addEventListener("click", () => goStep(Math.min(3, step + 1))));
    form.querySelectorAll("[data-prev]").forEach((b) => b.addEventListener("click", () => goStep(Math.max(1, step - 1))));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const room = fd.get("room") || "Seeblick-Doppelzimmer";
      const guests = fd.get("guests") || "2 Personen";
      panes.forEach((p) => p.classList.remove("is-active"));
      if (confirmBox && confirmText) {
        confirmText.textContent = `Demo-Anfrage für „${room}“ (${guests}) erfolgreich getestet. In Ihrer fertigen Website geht diese Direktbuchungs-Anfrage ohne Portalgebühren direkt in Ihr Postfach.`;
        confirmBox.hidden = false;
      }
      form.reset();
    });

    if (resetBtn) resetBtn.addEventListener("click", () => goStep(1));
  }

  // 8. 2-Klick-Karte & Footer-Disclosure
  const mapBtn = document.getElementById("mapToggleBtn");
  const mapFb = document.getElementById("mapFeedback");
  if (mapBtn && mapFb) {
    mapBtn.addEventListener("click", () => { mapFb.hidden = !mapFb.hidden; });
  }

  const infoBtn = document.getElementById("footerInfoBtn");
  const infoBox = document.getElementById("footerDisclosure");
  if (infoBtn && infoBox) {
    infoBtn.addEventListener("click", () => { infoBox.hidden = !infoBox.hidden; });
  }
})();

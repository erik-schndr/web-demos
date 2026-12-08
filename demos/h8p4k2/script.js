(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================
  // 1. CINEMATIC PRELOADER (auf Startseite mit 3D-Szene)
  // =========================================================
  const preloader = document.getElementById("preloader");
  if (preloader) {
    const fill = document.getElementById("preloaderFill");
    const pct = document.getElementById("preloaderPct");
    let progress = 0;
    let sceneReady = false;

    window.addEventListener("harbor3d:ready", () => {
      sceneReady = true;
    });

    const finishPreloader = () => {
      if (fill) fill.style.width = "100%";
      if (pct) pct.textContent = "100%";
      setTimeout(() => {
        preloader.classList.add("is-done");
      }, 220);
    };

    if (reducedMotion || sessionStorage.getItem("h8p4k2_loaded") === "1") {
      preloader.classList.add("is-done");
    } else {
      const tick = setInterval(() => {
        progress = Math.min(sceneReady ? 100 : 88, progress + (sceneReady ? 18 : 11));
        if (fill) fill.style.width = `${progress}%`;
        if (pct) pct.textContent = `${String(progress).padStart(3, "0")}%`;
        if (progress >= 100) {
          clearInterval(tick);
          sessionStorage.setItem("h8p4k2_loaded", "1");
          finishPreloader();
        }
      }, 45);

      // Sicherheits-Timeout (falls WebGL deaktiviert)
      setTimeout(() => {
        clearInterval(tick);
        sessionStorage.setItem("h8p4k2_loaded", "1");
        finishPreloader();
      }, 1600);
    }
  }

  // =========================================================
  // 2. SMOOTH MULTI-PAGE CURTAIN TRANSITIONS
  // =========================================================
  const curtain = document.getElementById("pageCurtain");
  if (curtain && !reducedMotion) {
    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("http") ||
        link.target === "_blank"
      ) {
        return;
      }
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add("is-entering");
        setTimeout(() => {
          window.location.href = href;
        }, 340);
      });
    });

    // Browser Back/Forward Cache Reset
    window.addEventListener("pageshow", () => {
      curtain.classList.remove("is-entering");
    });
  }

  // =========================================================
  // 3. SCROLL PROGRESS & MASTHEAD THEME SWITCH (3D STAGE)
  // =========================================================
  const scrollLine = document.getElementById("scrollLine");
  const masthead = document.getElementById("masthead");
  const harborStage = document.getElementById("harborStage");

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollLine && h > 0) {
      scrollLine.style.width = `${Math.min(100, Math.max(0, (y / h) * 100))}%`;
    }
    if (masthead && harborStage) {
      const rect = harborStage.getBoundingClientRect();
      const inDark3D = rect.bottom > 80;
      masthead.classList.toggle("masthead--dark", inDark3D);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // =========================================================
  // 4. GSAP + SCROLLTRIGGER REVEALS & COUNTERS
  // =========================================================
  if (window.gsap && !reducedMotion) {
    if (window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    document.querySelectorAll(".gsap-reveal").forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: "power3.out",
          scrollTrigger: window.ScrollTrigger
            ? { trigger: el, start: "top 88%", once: true }
            : undefined
        }
      );
    });

    // Animierte Zahlen-Counter
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = Number(el.dataset.countTo);
      const suffix = el.dataset.suffix || "";
      const obj = { val: 0 };
      window.gsap.to(obj, {
        val: target,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: window.ScrollTrigger
          ? { trigger: el, start: "top 90%", once: true }
          : undefined,
        onUpdate: () => {
          el.textContent = `${Math.round(obj.val)}${suffix}`;
        }
      });
    });
  }

  // =========================================================
  // 5. DEMO-STREIFEN & MOBILES MENÜ
  // =========================================================
  const demoStrip = document.getElementById("demoStrip");
  const closeDemoStrip = document.getElementById("closeDemoStrip");
  if (closeDemoStrip && demoStrip) {
    closeDemoStrip.addEventListener("click", () => {
      demoStrip.hidden = true;
    });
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

    mobileMenu.querySelectorAll(".mobile-link").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "MENÜ +";
      });
    });
  }

  // =========================================================
  // 6. INTERAKTIVER LEISTUNGS-INDEX (geschaeftsfelder.html)
  // =========================================================
  const serviceMedia = {
    packaging: {
      img: "./assets/service-packaging.jpg",
      alt: "Symbolbild Seemäßige Exportverpackung",
      left: "ABB. 01 — SEEMÄSSIGE VERPACKUNG (SYMBOLBILD)",
      right: "ISPM 15"
    },
    stevedoring: {
      img: "./assets/service-stevedoring.jpg",
      alt: "Symbolbild Stauerei und Schwergutumschlag",
      left: "ABB. 02 — STAUEREI & PROJEKTUMSCHLAG (SYMBOLBILD)",
      right: "SCHWERGUT"
    },
    lashing: {
      img: "./assets/service-lashing.jpg",
      alt: "Symbolbild Ladungssicherung und Laschen",
      left: "ABB. 03 — LADUNGSSICHERUNG & LASCHEN (SYMBOLBILD)",
      right: "SEAFASTENING"
    },
    offshore: {
      img: "./assets/hero-port.jpg",
      alt: "Symbolbild Hafenterminal Offshore",
      left: "ABB. 04 — OFFSHORE & SONDERPROJEKTE (SYMBOLBILD)",
      right: "24/7 EINSATZ"
    }
  };

  const previewImg = document.getElementById("previewImg");
  const previewCaption = document.getElementById("previewCaption");
  const indexRows = document.querySelectorAll(".index-row");

  const updatePreview = (key) => {
    const item = serviceMedia[key];
    if (!item || !previewImg || !previewCaption) return;
    if (previewImg.getAttribute("src") !== item.img) {
      previewImg.style.opacity = "0.2";
      setTimeout(() => {
        previewImg.src = item.img;
        previewImg.alt = item.alt;
        previewImg.style.opacity = "1";
      }, 90);
    }
    previewCaption.innerHTML = `<span>${item.left}</span><span>${item.right}</span>`;
  };

  indexRows.forEach((row) => {
    const trigger = row.querySelector(".index-row__trigger");
    const panel = row.querySelector(".index-row__panel");
    const icon = row.querySelector(".index-row__icon");
    const key = row.dataset.service;

    row.addEventListener("mouseenter", () => updatePreview(key));

    if (trigger && panel) {
      trigger.addEventListener("click", () => {
        const alreadyOpen = row.classList.contains("is-open");
        indexRows.forEach((r) => {
          r.classList.remove("is-open");
          r.querySelector(".index-row__trigger")?.setAttribute("aria-expanded", "false");
          const p = r.querySelector(".index-row__panel");
          if (p) p.hidden = true;
          const ic = r.querySelector(".index-row__icon");
          if (ic) ic.textContent = "+";
        });
        if (!alreadyOpen) {
          row.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
          panel.hidden = false;
          if (icon) icon.textContent = "−";
          updatePreview(key);
        }
      });
    }
  });

  // =========================================================
  // 7. TECHNISCHE MATRIX (geschaeftsfelder.html)
  // =========================================================
  const matrixData = {
    offshore: {
      code: "DATENBLATT // 01-OFFSHORE",
      title: "Bettung & Seafastening für Offshore-Großkomponenten",
      desc: "Für starkwandige Fundamente, Übergangsstücke und Windkraft-Baugruppen entstehen maßgenaue Holz- und Stahl-Lagerschalen inklusive seefester Verzurrung direkt am Verladeterminal.",
      ships: "Errichterschiffe, Schwerlastpontons, Projektfrachter",
      tasks: "Lagerschalenbau (Holz/Stahl), Seafastening, Schweißarbeiten",
      area: "Häfen der Ostseeküste & Projektstandorte überregional",
      doc: "Abnahmeprotokoll, Materialnachweis & Fotodokumentation"
    },
    schwergut: {
      code: "DATENBLATT // 02-SCHWERGUT",
      title: "Präziser Umschlag für Motoren, Werftteile & Anlagen",
      desc: "Bei empfindlicher Projektladung zählen exakte Lastverteilung, geprüfte Anschlagmittel und klare Abstimmung zwischen Kranführer, Schiffsleitung und Stauerei.",
      ships: "Schwergutschiffe, Küstenmotorschiffe (Kümo), Pontons",
      tasks: "Stauplanung, Kranbegleitung, Sonderverzurrung",
      area: "Seehäfen, Werften & Industriekais",
      doc: "Stauplan-Prüfung & Sicherungsnachweis"
    },
    container: {
      code: "DATENBLATT // 03-CONTAINER",
      title: "Termingerechte Containerstauung & Stückgut-Sicherung",
      desc: "Sichere Beladung von Standard-, Open-Top- und Flat-Rack-Containern mit fachgerechter Verkeilung, Staupolstern und Korrosionsschutz für den Überseeversand.",
      ships: "Feederschiffe, Containerschiffe & kombinierter Landverkehr",
      tasks: "Container-Stuffing, Verkeilung, Ladungssicherung",
      area: "Containerterminals & Logistikflächen",
      doc: "CTU-Code gerechte Dokumentation"
    },
    export: {
      code: "DATENBLATT // 04-EXPORT",
      title: "Seemäßige Verpackung für weltweiten Maschinenbau-Export",
      desc: "Individuell konstruierte Seekisten, Verschläge und VCI-Schutzsysteme bewahren empfindliche Industriegüter zuverlässig vor Feuchtigkeit und mechanischer Belastung.",
      ships: "See-, Luft- & Schwerlast-Straßentransport weltweit",
      tasks: "Kistenfertigung, VCI-/Alufolie, Trockenmittel, Markierung",
      area: "In eigener Verpackungshalle oder mobil vor Ort",
      doc: "ISPM-15 Kennzeichnung & Packprotokoll"
    }
  };

  const filterBtns = document.querySelectorAll(".filter-btn[data-matrix]");
  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = matrixData[btn.dataset.matrix];
        if (!item) return;
        filterBtns.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");

        document.getElementById("mCode").textContent = item.code;
        document.getElementById("mTitle").textContent = item.title;
        document.getElementById("mDesc").textContent = item.desc;
        document.getElementById("mShips").textContent = item.ships;
        document.getElementById("mTasks").textContent = item.tasks;
        document.getElementById("mArea").textContent = item.area;
        document.getElementById("mDoc").textContent = item.doc;
      });
    });
  }

  // =========================================================
  // 8. MIETTECHNIK FILTER (miettechnik.html)
  // =========================================================
  const fleetBtns = document.querySelectorAll(".filter-btn[data-fleet]");
  const fleetCards = document.querySelectorAll("[data-fleet-cat]");
  if (fleetBtns.length && fleetCards.length) {
    fleetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.fleet;
        fleetBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        fleetCards.forEach((card) => {
          const match = cat === "alle" || card.dataset.fleetCat === cat;
          card.hidden = !match;
        });
      });
    });
  }

  // =========================================================
  // 9. JOB-BOARD & 60-SEKUNDEN-BEWERBUNG (karriere.html)
  // =========================================================
  const jobRows = document.querySelectorAll(".job-row");
  const selectedRoleText = document.getElementById("selectedRoleText");
  let selectedRole = "Hafenarbeiter / Quereinsteiger (m/w/d)";

  jobRows.forEach((row) => {
    row.addEventListener("click", () => {
      jobRows.forEach((r) => {
        r.classList.remove("is-selected");
        r.setAttribute("aria-checked", "false");
      });
      row.classList.add("is-selected");
      row.setAttribute("aria-checked", "true");
      selectedRole = row.dataset.role || selectedRole;
      if (selectedRoleText) selectedRoleText.textContent = selectedRole;
    });
  });

  const careerForm = document.getElementById("careerForm");
  const careerStatus = document.getElementById("careerStatus");
  if (careerForm && careerStatus) {
    careerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      careerStatus.textContent = `✓ Demo-Test erfolgreich („${selectedRole}“). In der Live-Website landet diese Kurzbewerbung direkt im Postfach Ihrer Personalabteilung.`;
      careerStatus.classList.add("is-done");
      careerForm.reset();
    });
  }

  // =========================================================
  // 10. 3-SCHRITT PROJEKTANFRAGE (kontakt.html)
  // =========================================================
  const wizard = document.getElementById("projectWizard");
  const wizardConfirm = document.getElementById("wizardConfirm");
  const wizardConfirmText = document.getElementById("wizardConfirmText");
  const wizardReset = document.getElementById("wizardReset");

  if (wizard) {
    let step = 1;
    const panes = wizard.querySelectorAll(".sheet__pane");
    const tabs = document.querySelectorAll("[data-step-tab]");

    const setStep = (next) => {
      step = next;
      if (wizardConfirm) wizardConfirm.hidden = true;
      panes.forEach((p) => p.classList.toggle("is-active", Number(p.dataset.pane) === step));
      tabs.forEach((t) => t.classList.toggle("is-active", Number(t.dataset.stepTab) === step));
    };

    wizard.querySelectorAll("[data-next]").forEach((btn) => {
      btn.addEventListener("click", () => setStep(Math.min(3, step + 1)));
    });
    wizard.querySelectorAll("[data-prev]").forEach((btn) => {
      btn.addEventListener("click", () => setStep(Math.max(1, step - 1)));
    });

    wizard.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(wizard);
      const service = fd.get("service") || "Projekt";
      const location = fd.get("location") || "Ostseehafen";
      panes.forEach((p) => p.classList.remove("is-active"));
      if (wizardConfirm && wizardConfirmText) {
        wizardConfirmText.textContent = `Gewählt: ${service} (${location}). In der fertigen Website erhalten Sie diese vorqualifizierte B2B-Anfrage strukturiert per E-Mail – DSGVO-konform und ohne Umwege.`;
        wizardConfirm.hidden = false;
      }
      wizard.reset();
    });

    if (wizardReset) {
      wizardReset.addEventListener("click", () => setStep(1));
    }
  }

  // =========================================================
  // 11. 2-KLICK-KARTE & FOOTER-HINWEISE
  // =========================================================
  const mapToggleBtn = document.getElementById("mapToggleBtn");
  const mapFeedback = document.getElementById("mapFeedback");
  if (mapToggleBtn && mapFeedback) {
    mapToggleBtn.addEventListener("click", () => {
      mapFeedback.hidden = !mapFeedback.hidden;
    });
  }

  const footerInfoBtn = document.getElementById("footerInfoBtn");
  const footerDisclosure = document.getElementById("footerDisclosure");
  if (footerInfoBtn && footerDisclosure) {
    footerInfoBtn.addEventListener("click", () => {
      footerDisclosure.hidden = !footerDisclosure.hidden;
    });
  }
})();

(() => {
  "use strict";

  // 1. Scroll-Fortschrittslinie & subtiler Frame-Parallax
  const scrollLine = document.getElementById("scrollLine");
  const heroParallax = document.getElementById("heroParallax");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollLine && h > 0) {
      scrollLine.style.width = `${Math.min(100, Math.max(0, (y / h) * 100))}%`;
    }
    if (heroParallax && !reducedMotion && y < window.innerHeight * 1.4) {
      const shift = y * 0.08;
      heroParallax.style.transform = `translate3d(0, ${shift}px, 0) scale(1.06)`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Demo-Streifen schließen
  const demoStrip = document.getElementById("demoStrip");
  const closeDemoStrip = document.getElementById("closeDemoStrip");
  if (closeDemoStrip && demoStrip) {
    closeDemoStrip.addEventListener("click", () => {
      demoStrip.hidden = true;
    });
  }

  // 3. Mobiles Menü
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

  // 4. Interaktiver Leistungs-Index (Sticky Preview + Accordion)
  const serviceMedia = {
    packaging: {
      img: "./assets/service-packaging.jpg",
      alt: "Symbolbild Seemäßige Verpackung",
      left: "ABB. 02 — SEEMÄSSIGE VERPACKUNG (SYMBOLBILD)",
      right: "ISPM 15"
    },
    stevedoring: {
      img: "./assets/service-stevedoring.jpg",
      alt: "Symbolbild Stauerei und Schwergutumschlag",
      left: "ABB. 03 — STAUEREI & PROJEKTUMSCHLAG (SYMBOLBILD)",
      right: "SCHWERGUT"
    },
    lashing: {
      img: "./assets/service-lashing.jpg",
      alt: "Symbolbild Ladungssicherung und Laschen",
      left: "ABB. 04 — LADUNGSSICHERUNG & LASCHEN (SYMBOLBILD)",
      right: "SEAFASTENING"
    },
    rental: {
      img: null,
      left: "ABB. 05 — MIETTECHNIK & EQUIPMENT",
      right: "PLATZHALTER"
    }
  };

  const previewImg = document.getElementById("previewImg");
  const previewSchematic = document.getElementById("previewSchematic");
  const previewCaption = document.getElementById("previewCaption");
  const indexRows = document.querySelectorAll(".index-row");

  const updatePreview = (key) => {
    const item = serviceMedia[key];
    if (!item || !previewCaption) return;
    if (item.img && previewImg && previewSchematic) {
      previewSchematic.hidden = true;
      previewImg.hidden = false;
      if (previewImg.getAttribute("src") !== item.img) {
        previewImg.style.opacity = "0.25";
        setTimeout(() => {
          previewImg.src = item.img;
          previewImg.alt = item.alt;
          previewImg.style.opacity = "1";
        }, 90);
      }
    } else if (previewImg && previewSchematic) {
      previewImg.hidden = true;
      previewSchematic.hidden = false;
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

  // 5. Technische Spezifikations-Matrix (Einsatzspektrum)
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

  const filterBtns = document.querySelectorAll(".filter-btn");
  const mCode = document.getElementById("mCode");
  const mTitle = document.getElementById("mTitle");
  const mDesc = document.getElementById("mDesc");
  const mShips = document.getElementById("mShips");
  const mTasks = document.getElementById("mTasks");
  const mArea = document.getElementById("mArea");
  const mDoc = document.getElementById("mDoc");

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

      mCode.textContent = item.code;
      mTitle.textContent = item.title;
      mDesc.textContent = item.desc;
      mShips.textContent = item.ships;
      mTasks.textContent = item.tasks;
      mArea.textContent = item.area;
      mDoc.textContent = item.doc;
    });
  });

  // 6. Typografisches Job-Board & Kurzbewerbung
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
      careerStatus.textContent = `✓ Demo-Test erfolgreich („${selectedRole}“). In der Live-Website landet diese Anfrage direkt in Ihrem Postfach.`;
      careerStatus.classList.add("is-done");
      careerForm.reset();
    });
  }

  // 7. 3-Schritt Projektanfrage-Blatt (Inline-Bestätigung)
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
        wizardConfirmText.textContent = `Gewählter Bereich: ${service} (${location}). In der fertigen Website erhalten Sie diese vorqualifizierte Anfrage strukturiert per E-Mail – DSGVO-konform und ohne Umwege.`;
        wizardConfirm.hidden = false;
      }
      wizard.reset();
    });

    if (wizardReset) {
      wizardReset.addEventListener("click", () => setStep(1));
    }
  }

  // 8. 2-Klick-Karte & Footer-Hinweis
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

(() => {
  "use strict";

  // 1. Scroll-Fortschrittsbalken & dezenter Hero-Parallax
  const scrollProgress = document.getElementById("scrollProgress");
  const heroImg = document.getElementById("heroImg");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateScrollEffects = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const progress = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = `${progress}%`;
    }
    if (heroImg && !prefersReducedMotion && scrollTop < window.innerHeight) {
      const translateY = scrollTop * 0.16;
      const scale = 1.06 + scrollTop * 0.00012;
      heroImg.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
    }
  };

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // 2. Scroll-Reveal per IntersectionObserver
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Demo-Banner schließen
  const demoBanner = document.getElementById("demoBanner");
  const closeDemoBanner = document.getElementById("closeDemoBanner");
  if (closeDemoBanner && demoBanner) {
    closeDemoBanner.addEventListener("click", () => {
      demoBanner.hidden = true;
    });
  }

  // 4. Mobiles Menü
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileDrawer.querySelectorAll(".drawer-link").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 5. Interaktives Einsatzspektrum (Tabs)
  const specData = {
    offshore: {
      badge: "OFFSHORE-LOGISTIK",
      title: "Großkomponenten sicher gebettet & seefest gelascht",
      desc: "Ob Großrohre, Fundamente oder Windkraft-Komponenten: Passgenaue Holz- und Stahlbettungen sowie zertifiziertes Seafastening sorgen für maximale Sicherheit auf hoher See.",
      ships: "Errichterschiffe, Pontons & Schwerlastschiffe",
      tasks: "Bettungsbau, Seafastening & Schweißarbeiten",
      area: "Ostseehäfen & Projektstandorte bundesweit",
      doc: "Abnahmeprotokoll & Fotodokumentation"
    },
    schwergut: {
      badge: "SCHWERGUT & PROJEKTLADUNG",
      title: "Präziser Umschlag für Motoren, Anlagen & Großteile",
      desc: "Bei empfindlichen und überdimensionalen Einzelgewichten zählt jeder Millimeter. Erfahrene Stauerei-Teams koordinieren Hebepunkte, Lastverteilung und Sicherung.",
      ships: "Schwergutschiffe, Kümos & Werft-Pontons",
      tasks: "Stauplanung, Kranbegleitung & Sonderlaschung",
      area: "Seehäfen, Werften & Industrieterminals",
      doc: "Stau- & Sicherungsnachweis"
    },
    container: {
      badge: "STÜCKGUT & CONTAINER",
      title: "Termingerechte Containerstauung & Stückgut-Abwicklung",
      desc: "Effiziente Beladung von Standard-, Open-Top- und Flat-Rack-Containern – inklusive fachgerechter Verkeilung, Staupolstern und Korrosionsschutz.",
      ships: "Feederschiffe, Containerschiffe & LKW-Vorlauf",
      tasks: "Container-Stuffing, Verkeilung & Sicherung",
      area: "Containerterminals & Logistikflächen",
      doc: "CTU-Code gerechte Ladungssicherung"
    },
    export: {
      badge: "EXPORTVERPACKUNG",
      title: "Weltweiter Schutz nach internationalem ISPM-15-Standard",
      desc: "Maßgeschneiderte Seekisten, Verschläge und VCI-/Folien-Schutzsysteme sorgen dafür, dass Maschinen und Industriegüter weltweit schadenfrei ankommen.",
      ships: "See-, Luft- & Landtransport weltweit",
      tasks: "Kistenbau, VCI-Schutz, Trockenmittel & Markierung",
      area: "In der Verpackungshalle oder direkt vor Ort",
      doc: "ISPM-15 Kennzeichnung & Packliste"
    }
  };

  const specTabs = document.querySelectorAll(".spec-tab");
  const specBadge = document.getElementById("specBadge");
  const specTitle = document.getElementById("specTitle");
  const specDesc = document.getElementById("specDesc");
  const specShips = document.getElementById("specShips");
  const specTasks = document.getElementById("specTasks");
  const specArea = document.getElementById("specArea");
  const specDoc = document.getElementById("specDoc");

  specTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.spec;
      const item = specData[key];
      if (!item) return;

      specTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      specBadge.textContent = item.badge;
      specTitle.textContent = item.title;
      specDesc.textContent = item.desc;
      specShips.textContent = item.ships;
      specTasks.textContent = item.tasks;
      specArea.textContent = item.area;
      specDoc.textContent = item.doc;
    });
  });

  // 6. Demo-Modal Helper
  const demoModal = document.getElementById("demoModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const confirmModalBtn = document.getElementById("confirmModalBtn");

  const openModal = (title, body) => {
    if (!demoModal) return;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    demoModal.hidden = false;
  };

  const closeModal = () => {
    if (demoModal) demoModal.hidden = true;
  };

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (confirmModalBtn) confirmModalBtn.addEventListener("click", closeModal);
  if (demoModal) {
    demoModal.addEventListener("click", (e) => {
      if (e.target === demoModal) closeModal();
    });
  }

  // 7. 60-Sekunden-Kurzbewerbung (Demo)
  const careerForm = document.getElementById("careerForm");
  if (careerForm) {
    careerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(careerForm);
      const role = data.get("role") || "Hafen-Team";
      openModal(
        "Kurzbewerbung (Demo-Vorschau)",
        `So einfach melden sich Bewerber für „${role}“ vom Smartphone aus. In der fertigen Website geht diese Anfrage direkt DSGVO-konform an Ihre Wunsch-E-Mail-Adresse.`
      );
      careerForm.reset();
    });
  }

  // 8. 3-Schritt-Projektanfrage (Demo)
  const wizard = document.getElementById("projectWizard");
  if (wizard) {
    let currentStep = 1;
    const panes = wizard.querySelectorAll(".wizard-pane");
    const indicators = document.querySelectorAll("[data-step-indicator]");

    const showStep = (step) => {
      currentStep = step;
      panes.forEach((p) => p.classList.toggle("is-active", Number(p.dataset.step) === step));
      indicators.forEach((ind) => ind.classList.toggle("is-active", Number(ind.dataset.stepIndicator) === step));
    };

    wizard.querySelectorAll("[data-wizard-next]").forEach((btn) => {
      btn.addEventListener("click", () => showStep(Math.min(3, currentStep + 1)));
    });
    wizard.querySelectorAll("[data-wizard-prev]").forEach((btn) => {
      btn.addEventListener("click", () => showStep(Math.max(1, currentStep - 1)));
    });

    wizard.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(wizard);
      const service = data.get("service") || "Projekt";
      const location = data.get("location") || "Ostseehafen";
      openModal(
        "Projektanfrage (Demo-Vorschau)",
        `Gewählt: ${service} (${location}). In Ihrer Live-Website landet diese vorqualifizierte Anfrage direkt in Ihrem Postfach – inklusive sauberer Übersicht aller Projektdaten.`
      );
      wizard.reset();
      showStep(1);
    });
  }

  // 9. Karten-Demo & Entwurf-Hinweise
  const mapDemoBtn = document.getElementById("mapDemoBtn");
  if (mapDemoBtn) {
    mapDemoBtn.addEventListener("click", () => {
      openModal(
        "DSGVO-konforme 2-Klick-Karte",
        "Erst nach diesem Klick wird eine interaktive Karte (z. B. OpenStreetMap oder Google Maps) geladen – so entstehen beim Seitenaufruf keine unerlaubten Datenübertragungen."
      );
    });
  }

  const demoInfoTrigger = document.getElementById("demoInfoTrigger");
  if (demoInfoTrigger) {
    demoInfoTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(
        "Hinweis zu diesem Design-Entwurf",
        "Dies ist ein unverbindlicher, nicht öffentlich indexierter Design-Entwurf von Erik Schneider. Alle gezeigten Texte, Kennzahlen und Fotos sind allgemeine Platzhalter bzw. Symbolbilder. Interesse an der Umsetzung für Ihren Betrieb? Melden Sie sich einfach über die Kontaktdaten auf Ihrer Postkarte."
      );
    });
  }
})();

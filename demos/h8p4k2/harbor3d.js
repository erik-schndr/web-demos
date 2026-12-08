import * as THREE from "./assets/vendor/three.module.min.js";

/**
 * 3D Baltic Heavy-Cargo Port Scroll Experience (60 FPS Mobile + Desktop)
 * - Procedural Twilight Baltic Harbor (Water ripples, Quay, Gantry Crane, Cargo Vessel)
 * - Scroll-driven CatmullRomCurve3 Camera Spline (4 Chapters)
 * - Dynamic 3D Animations tied to Scroll:
 *     Chapter 2 (0.22–0.50): ISPM-15 Export Crate explodes open revealing illuminated turbine core
 *     Chapter 3 (0.50–0.78): Port Gantry Crane trolley glides out & lowers Offshore Monopile into hold
 *     Chapter 4 (0.78–1.00): Glowing Signal-Vermilion Seafastening Lashing Vectors lock across cargo
 * - Mobile Portrait FOV Adaptation (Ardmere-style: 64° portrait vs 44° landscape) + capped PixelRatio
 */

const canvas = document.getElementById("harborCanvas");
const stage = document.getElementById("harborStage");

if (canvas && stage) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  } catch (err) {
    console.warn("WebGL unavailable, showing static fallback.", err);
  }

  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071019);
    scene.fog = new THREE.FogExp2(0x071019, 0.0155);

    const isPortrait = () => window.innerHeight > window.innerWidth;
    const camera = new THREE.PerspectiveCamera(
      isPortrait() ? 64 : 44,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );

    // ==================== LIGHTING ====================
    const hemiLight = new THREE.HemisphereLight(0x6e9bc4, 0x0b141e, 0.85);
    scene.add(hemiLight);

    const moonDir = new THREE.DirectionalLight(0xaad2ff, 1.35);
    moonDir.position.set(-28, 42, 24);
    scene.add(moonDir);

    const warmFlood1 = new THREE.PointLight(0xff9c42, 42, 34, 1.4);
    warmFlood1.position.set(-6, 13, 8);
    scene.add(warmFlood1);

    const warmFlood2 = new THREE.PointLight(0xff8e38, 38, 34, 1.4);
    warmFlood2.position.set(14, 15, -4);
    scene.add(warmFlood2);

    const craneSpot = new THREE.PointLight(0xf05a28, 36, 30, 1.5);
    craneSpot.position.set(6, 18, -6);
    scene.add(craneSpot);

    // ==================== MATERIALS ====================
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x1e2833, roughness: 0.88, metalness: 0.08 });
    const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x121921, roughness: 0.45, metalness: 0.72 });
    const matHull = new THREE.MeshStandardMaterial({ color: 0x16222e, roughness: 0.42, metalness: 0.55 });
    const matVermilion = new THREE.MeshStandardMaterial({ color: 0xd94318, roughness: 0.38, metalness: 0.35 });
    const matVermilionGlow = new THREE.MeshStandardMaterial({
      color: 0xf05a28,
      emissive: 0xf05a28,
      emissiveIntensity: 1.4,
      roughness: 0.25
    });
    const matTimber = new THREE.MeshStandardMaterial({ color: 0x9b7448, roughness: 0.78, metalness: 0.05 });
    const matTimberDark = new THREE.MeshStandardMaterial({ color: 0x6b4d2e, roughness: 0.82, metalness: 0.05 });
    const matMachinery = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.25,
      metalness: 0.88,
      emissive: 0x1c354f,
      emissiveIntensity: 0.45
    });
    const matAmberGlow = new THREE.MeshStandardMaterial({
      color: 0xffc670,
      emissive: 0xffa63d,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });
    const matCable = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });

    // ==================== 1. ANIMATED BALTIC WATER ====================
    const waterGeo = new THREE.PlaneGeometry(240, 240, 64, 64);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x071726,
      roughness: 0.22,
      metalness: 0.82,
      flatShading: true
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = -1.6;
    scene.add(water);
    const waterPosAttr = waterGeo.attributes.position;
    const waterBaseY = new Float32Array(waterPosAttr.count);
    for (let i = 0; i < waterPosAttr.count; i++) {
      waterBaseY[i] = waterPosAttr.getY(i);
    }

    // ==================== 2. QUAY WALL & ARCHITECTURAL GRID ====================
    const quay = new THREE.Mesh(new THREE.BoxGeometry(80, 4, 24), matConcrete);
    quay.position.set(0, -1.5, 11);
    scene.add(quay);

    // Steel coping beam along quay edge
    const coping = new THREE.Mesh(new THREE.BoxGeometry(80, 0.35, 0.5), matVermilion);
    coping.position.set(0, 0.52, -0.8);
    scene.add(coping);

    // Architectural drafting grid lines on quay deck
    const deckGrid = new THREE.GridHelper(64, 32, 0xd94318, 0x263442);
    deckGrid.position.set(0, 0.52, 11);
    deckGrid.material.opacity = 0.28;
    deckGrid.material.transparent = true;
    scene.add(deckGrid);

    // Mooring bollards
    for (let x = -22; x <= 22; x += 11) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.75, 12), matDarkSteel);
      bollard.position.set(x, 0.85, -0.35);
      scene.add(bollard);
    }

    // Harbor floodlight towers
    [-16, 16].forEach((lx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 14, 8), matDarkSteel);
      pole.position.set(lx, 7.5, 12);
      scene.add(pole);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.5), matAmberGlow);
      lamp.position.set(lx, 14.4, 11.4);
      scene.add(lamp);
    });

    // Background unbranded shipping containers for scale
    const containerPalette = [0x1b2b3b, 0x243444, 0x8f341b, 0x192530];
    const stackSpecs = [
      [-18, 1.8, 9, 0], [-18, 4.4, 9, 1], [-12.5, 1.8, 10.5, 2],
      [18, 1.8, 9.5, 3], [18, 4.4, 9.5, 0], [23.5, 1.8, 9.5, 1]
    ];
    stackSpecs.forEach(([x, y, z, ci]) => {
      const cMat = new THREE.MeshStandardMaterial({ color: containerPalette[ci], roughness: 0.6, metalness: 0.35 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.5, 2.4), cMat);
      box.position.set(x, y, z);
      scene.add(box);
    });

    // ==================== 3. HERO ISPM-15 EXPORT CRATE (EXPLODES ON SCROLL) ====================
    const crateGroup = new THREE.Group();
    crateGroup.position.set(-7.5, 0.52, 4.2);
    scene.add(crateGroup);

    // Base skid
    const crateBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.36, 2.8), matTimberDark);
    crateBase.position.y = 0.18;
    crateGroup.add(crateBase);

    // Illuminated industrial steel turbine / rotor core inside crate
    const coreGroup = new THREE.Group();
    coreGroup.position.y = 1.45;
    crateGroup.add(coreGroup);

    const turbineShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 3.1, 20), matMachinery);
    turbineShaft.rotation.z = Math.PI / 2;
    coreGroup.add(turbineShaft);

    [-0.95, 0, 0.95].forEach((rx) => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.34, 24), matMachinery);
      ring.rotation.z = Math.PI / 2;
      ring.position.x = rx;
      coreGroup.add(ring);
    });

    const coreAccent = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.045, 10, 32), matVermilionGlow);
    coreAccent.rotation.y = Math.PI / 2;
    coreGroup.add(coreAccent);

    // Crate walls (explode outward on scroll!)
    const wallFront = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.3, 0.16), matTimber);
    wallFront.position.set(0, 1.5, 1.32);
    crateGroup.add(wallFront);

    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.3, 0.16), matTimber);
    wallBack.position.set(0, 1.5, -1.32);
    crateGroup.add(wallBack);

    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 2.5), matTimberDark);
    wallLeft.position.set(-2.08, 1.5, 0);
    crateGroup.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 2.5), matTimberDark);
    wallRight.position.set(2.08, 1.5, 0);
    crateGroup.add(wallRight);

    const crateLid = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.22, 2.85), matTimber);
    crateLid.position.set(0, 2.75, 0);
    crateGroup.add(crateLid);

    // Wireframe engineering bounding box around crate
    const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(4.65, 2.95, 3.05));
    const wireMat = new THREE.LineBasicMaterial({ color: 0xf05a28, transparent: true, opacity: 0.0 });
    const crateWire = new THREE.LineSegments(wireGeo, wireMat);
    crateWire.position.set(0, 1.55, 0);
    crateGroup.add(crateWire);

    // ==================== 4. HEAVY-LIFT CARGO VESSEL ====================
    const shipGroup = new THREE.Group();
    shipGroup.position.set(4, -0.6, -9.8);
    scene.add(shipGroup);

    // Lower hull & waterline stripe
    const hullMain = new THREE.Mesh(new THREE.BoxGeometry(34, 3.8, 9.6), matHull);
    hullMain.position.y = 0.2;
    shipGroup.add(hullMain);

    const waterline = new THREE.Mesh(new THREE.BoxGeometry(34.2, 0.55, 9.75), matVermilion);
    waterline.position.y = -1.1;
    shipGroup.add(waterline);

    // Tapered bow
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 4.8, 7.2, 4), matHull);
    bow.rotation.z = -Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1, 1, 0.52);
    bow.position.set(19.5, 0.35, 0);
    shipGroup.add(bow);

    // Recessed cargo hold walls (port, starboard, fore, aft coaming)
    const coamingN = new THREE.Mesh(new THREE.BoxGeometry(19, 1.3, 0.65), matDarkSteel);
    coamingN.position.set(2.5, 2.7, -4.1);
    shipGroup.add(coamingN);

    const coamingS = new THREE.Mesh(new THREE.BoxGeometry(19, 1.3, 0.65), matDarkSteel);
    coamingS.position.set(2.5, 2.7, 4.1);
    shipGroup.add(coamingS);

    const coamingF = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 8.8), matDarkSteel);
    coamingF.position.set(12, 2.7, 0);
    shipGroup.add(coamingF);

    // Wooden heavy-cargo cradles inside hold
    [-2, 2.5, 7].forEach((cx) => {
      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.85, 5.4), matTimber);
      cradle.position.set(cx, 2.45, 0);
      shipGroup.add(cradle);
    });

    // Aft bridge superstructure with warm lit windows
    const bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 6.2, 8.6), new THREE.MeshStandardMaterial({ color: 0xe6e1d7, roughness: 0.72 }));
    bridgeBase.position.set(-12.5, 5.1, 0);
    shipGroup.add(bridgeBase);

    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 10.6), new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.65 }));
    bridgeWings.position.set(-11.4, 8.5, 0);
    shipGroup.add(bridgeWings);

    const bridgeWindow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.65, 9.2), matAmberGlow);
    bridgeWindow.position.set(-9.75, 8.55, 0);
    shipGroup.add(bridgeWindow);

    const funnel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.2, 2.2), matVermilion);
    funnel.position.set(-14.6, 9.6, 0);
    shipGroup.add(funnel);

    // ==================== 5. MONUMENTAL PORT GANTRY CRANE (ANIMATED) ====================
    const craneGroup = new THREE.Group();
    craneGroup.position.set(6.5, 0.52, 3.8);
    scene.add(craneGroup);

    // 4 crane legs
    [[-3.6, -2.6], [3.6, -2.6], [-3.6, 2.6], [3.6, 2.6]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 18, 0.75), matVermilion);
      leg.position.set(lx, 9, lz);
      craneGroup.add(leg);
    });

    // Crossbeams
    const crossLower = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.7, 6.0), matDarkSteel);
    crossLower.position.set(0, 6.5, 0);
    craneGroup.add(crossLower);

    const crossTop = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.1, 6.4), matVermilion);
    crossTop.position.set(0, 18.0, 0);
    craneGroup.add(crossTop);

    // Long horizontal gantry boom stretching over the ship!
    const boom = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 34), matVermilion);
    boom.position.set(0, 17.5, -8.5);
    craneGroup.add(boom);

    // A-frame apex + blinking red aviation beacon
    const apexL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.5, 0.55), matDarkSteel);
    apexL.position.set(-1.6, 21.6, 0);
    apexL.rotation.z = -0.22;
    craneGroup.add(apexL);

    const apexR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.5, 0.55), matDarkSteel);
    apexR.position.set(1.6, 21.6, 0);
    apexR.rotation.z = 0.22;
    craneGroup.add(apexR);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), matVermilionGlow);
    beacon.position.set(0, 25.4, 0);
    craneGroup.add(beacon);

    // Animated Trolley + Hoist Cables + Heavy Offshore Monopile Load!
    const trolleyGroup = new THREE.Group();
    trolleyGroup.position.set(0, 16.5, -2.5); // slides along Z from quay (-2.5) to ship hold (-13.6)
    craneGroup.add(trolleyGroup);

    const trolleyCar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 2.8), matDarkSteel);
    trolleyGroup.add(trolleyCar);

    // Cables (dynamically scaled in Y!)
    const cableGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 6);
    const cablePositions = [[-0.65, -0.7], [0.65, -0.7], [-0.65, 0.7], [0.65, 0.7]];
    const cables = cablePositions.map(([cx, cz]) => {
      const c = new THREE.Mesh(cableGeo, matCable);
      c.position.set(cx, -3, cz);
      trolleyGroup.add(c);
      return c;
    });

    // Spreader + Offshore Heavy Steel Cylinder (Monopile)
    const loadGroup = new THREE.Group();
    loadGroup.position.set(0, -6.5, 0);
    trolleyGroup.add(loadGroup);

    const spreader = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.45, 1.8), matVermilion);
    spreader.position.y = 1.65;
    loadGroup.add(spreader);

    const monopile = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 10.8, 28), matMachinery);
    monopile.rotation.z = Math.PI / 2;
    loadGroup.add(monopile);

    // Signal bands around the monopile
    [-3.6, 3.6].forEach((bx) => {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.45, 28), matVermilion);
      band.rotation.z = Math.PI / 2;
      band.position.x = bx;
      loadGroup.add(band);
    });

    // ==================== 6. SEAFASTENING / LASHING TENSION VECTORS (CHAPTER 4) ====================
    const lashingGroup = new THREE.Group();
    lashingGroup.position.set(6.5, 2.4, -9.8);
    scene.add(lashingGroup);

    const lashingMat = new THREE.LineBasicMaterial({ color: 0xf05a28, transparent: true, opacity: 0.0 });
    const lashingCoords = [
      [[-4.2, 1.8, 0], [-5.2, -0.2, 3.8]],
      [[-4.2, 1.8, 0], [-5.2, -0.2, -3.8]],
      [[0, 1.8, 0], [0, -0.2, 3.9]],
      [[0, 1.8, 0], [0, -0.2, -3.9]],
      [[4.2, 1.8, 0], [5.2, -0.2, 3.8]],
      [[4.2, 1.8, 0], [5.2, -0.2, -3.8]]
    ];
    lashingCoords.forEach(([a, b]) => {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]);
      const line = new THREE.Line(g, lashingMat);
      lashingGroup.add(line);
    });

    // ==================== 7. CAMERA SPLINE & SCROLL CHOREOGRAPHY ====================
    const camPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-22, 10.5, 21),   // 0.00: Dramatic wide twilight harbor hero
      new THREE.Vector3(-12.5, 4.8, 12.2),// 0.30: Close-up orbit around exploding ISPM-15 export crate
      new THREE.Vector3(-3.5, 9.8, 11.5), // 0.58: Sweeping up to crane boom & heavy offshore hoist
      new THREE.Vector3(14.5, 7.2, 1.5),  // 0.82: Low deck pass over ship hold & seafastening vectors
      new THREE.Vector3(21, 13.5, 16)     // 1.00: Elevated commanding port overview
    ]);

    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2, 6.2, -2),      // Hero: crane & ship silhouette
      new THREE.Vector3(-7.5, 2.2, 4.2),  // Crate core
      new THREE.Vector3(6.5, 8.2, -7.5),  // Hoisting offshore monopile
      new THREE.Vector3(6.5, 2.8, -9.8),  // Ship hold & lashing lines
      new THREE.Vector3(2, 4.5, -4)       // Overview
    ]);

    // Scroll & Pointer state
    let targetProgress = 0;
    let smoothProgress = 0;
    let pointerX = 0;
    let pointerY = 0;

    const pctReadout = document.getElementById("hudSplinePct");
    const phaseReadout = document.getElementById("hudPhase");
    const panels = document.querySelectorAll(".stage-panel");
    const chapterBtns = document.querySelectorAll(".hud-chapter-btn");

    const phaseNames = ["01 // HAFEN-TERMINAL", "02 // EXPORTVERPACKUNG", "03 // STAUEREI & SCHWERGUT", "04 // LADUNGSSICHERUNG"];

    const updateProgressFromScroll = () => {
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      targetProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
    };

    window.addEventListener("scroll", updateProgressFromScroll, { passive: true });
    updateProgressFromScroll();

    window.addEventListener("pointermove", (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    // Clickable HUD chapter buttons jump smoothly to exact scroll chapter
    const chapterStops = [0.0, 0.34, 0.63, 0.9];
    chapterBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
        const top = stage.offsetTop + scrollable * chapterStops[idx];
        window.scrollTo({ top, behavior: "smooth" });
      });
    });

    // Handle Resize (with Mobile Portrait FOV adaptation!)
    const onResize = () => {
      camera.fov = isPortrait() ? 64 : 44;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener("resize", onResize);

    // Smooth step helper
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const range01 = (val, min, max) => clamp01((val - min) / (max - min));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    // ==================== 8. REAL-TIME RENDER LOOP ====================
    const clock = new THREE.Clock();
    const camPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();
    let activeChapter = -1;

    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      smoothProgress += (targetProgress - smoothProgress) * (reducedMotion ? 1 : 0.085);

      // Update camera spline + subtle mouse parallax
      camPath.getPointAt(smoothProgress, camPos);
      lookPath.getPointAt(smoothProgress, lookPos);

      if (!reducedMotion) {
        camPos.x += pointerX * 0.75;
        camPos.y -= pointerY * 0.45;
      }

      camera.position.copy(camPos);
      camera.lookAt(lookPos);

      // Animated water waves
      if (!reducedMotion) {
        for (let i = 0; i < waterPosAttr.count; i++) {
          const wx = waterPosAttr.getX(i);
          const wz = waterPosAttr.getZ(i);
          const wave = Math.sin(wx * 0.14 + t * 1.1) * 0.14 + Math.cos(wz * 0.18 + t * 0.85) * 0.12;
          waterPosAttr.setY(i, waterBaseY[i] + wave);
        }
        waterPosAttr.needsUpdate = true;
      }

      // Gentle ship bobbing & beacon pulse
      shipGroup.position.y = -0.6 + Math.sin(t * 0.9) * 0.08;
      shipGroup.rotation.z = Math.sin(t * 0.65) * 0.008;
      beacon.material.emissiveIntensity = 0.8 + Math.max(0, Math.sin(t * 3.4)) * 2.2;

      // Chapter 2 Animation: Explode ISPM-15 Export Crate open
      const crateOpen = easeOutCubic(range01(smoothProgress, 0.21, 0.44));
      crateLid.position.y = 2.75 + crateOpen * 2.15;
      wallFront.position.z = 1.32 + crateOpen * 1.15;
      wallBack.position.z = -1.32 - crateOpen * 0.65;
      wallLeft.position.x = -2.08 - crateOpen * 0.75;
      wallRight.position.x = 2.08 + crateOpen * 0.75;
      wireMat.opacity = crateOpen * 0.65;
      coreGroup.rotation.x = t * 0.45 * crateOpen;

      // Chapter 3 Animation: Crane Trolley glides out & lowers Offshore Monopile into hold
      const trolleyMove = easeOutCubic(range01(smoothProgress, 0.44, 0.68));
      const hoistDrop = easeOutCubic(range01(smoothProgress, 0.56, 0.82));
      trolleyGroup.position.z = -2.5 - trolleyMove * 11.1; // moves from -2.5 over quay to -13.6 right over ship hold!

      const loadY = -4.8 - hoistDrop * 9.35; // descends cleanly onto ship hold cradles!
      loadGroup.position.y = loadY;

      // Stretch hoist cables dynamically between trolley (0) and spreader top (loadY + 1.65)
      const cableLen = Math.max(1, Math.abs(loadY + 1.65));
      cables.forEach((c) => {
        c.scale.y = cableLen;
        c.position.y = -cableLen / 2;
      });

      // Chapter 4 Animation: Seafastening Lashing Vectors glow & lock in
      const lashAlpha = easeOutCubic(range01(smoothProgress, 0.76, 0.92));
      lashingMat.opacity = lashAlpha * 0.92;

      // HUD Chapter Sync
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
        pctReadout.textContent = `${String(Math.round(smoothProgress * 100)).padStart(3, "0")}%`;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Signal Preloader ready
    window.dispatchEvent(new CustomEvent("harbor3d:ready"));
  }
}

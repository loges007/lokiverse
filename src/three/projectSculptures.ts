import * as THREE from 'three';

export interface SculptureHandle {
  group: THREE.Group;
  clickMeshes: THREE.Object3D[];
  animate: (t: number, prefersReduced: boolean, hovered: boolean) => void;
}

/**
 * Crafts one museum-grade miniature 3D architectural / symbolic landmark for each project,
 * built from layered stone, chamfered cedar timber, window mullions, brushed brass hardware,
 * moss/foliage accents, and warm architectural interior light.
 */
export function buildProjectSculpture(
  studyId: string,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): SculptureHandle {
  const group = new THREE.Group();
  const clickMeshes: THREE.Object3D[] = [];

  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x454d5e, roughness: 0.68, metalness: 0.14 }),
  );
  const paleStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x626b7c, roughness: 0.62, metalness: 0.12 }),
  );
  const darkSlateMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e242f, roughness: 0.45, metalness: 0.34 }),
  );
  const cedarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x734b32, roughness: 0.76, metalness: 0.06 }),
  );
  const paleTimberMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b6d49, roughness: 0.72, metalness: 0.06 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.28, metalness: 0.84 }),
  );
  const lanternGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf6c27b, toneMapped: false }),
  );
  const warmGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0b56d,
      emissive: 0xc97b32,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      metalness: 0.15,
    }),
  );
  const mossMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2a5440, roughness: 0.85, metalness: 0.04 }),
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6ba7c7, roughness: 0.14, metalness: 0.62 }),
  );
  const creamLinenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.85 }),
  );

  // Invisible hit proxy spanning full sculpture volume
  const hitProxy = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.85, 1.85, 3.4, 12)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false })),
  );
  hitProxy.position.y = 1.75;
  group.add(hitProxy);
  clickMeshes.push(hitProxy);

  let tickAnim = (_t: number, _hovered: boolean) => {};

  if (studyId === 'spacira') {
    // 01. SPACIRA — Multi-Level Cantilevered Alpine Residence Model with Louvers, Railings & Chimneys
    const plinthSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.2, 2.05)), darkSlateMat);
    plinthSlab.position.y = 0.18;
    plinthSlab.castShadow = true;
    plinthSlab.receiveShadow = true;
    group.add(plinthSlab);

    // Entry Stone Steps at Left Front
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.08, 0.24)), paleStoneMat);
      step.position.set(-0.98, 0.28 + s * 0.07, 0.92 - s * 0.16);
      step.castShadow = true;
      group.add(step);
    }

    // Lower Ground Wing (Left: recessed warm glass bay + slate mullions + porch deck)
    const groundWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 0.98, 1.32)), stoneMat);
    groundWing.position.set(-0.48, 0.77, -0.14);
    groundWing.castShadow = true;
    groundWing.receiveShadow = true;
    group.add(groundWing);

    const glassLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.56, 1.36)), warmGlassMat);
    glassLower.position.set(-0.48, 0.76, -0.14);
    group.add(glassLower);

    // Crisp Vertical Mullions Framing Lower Glass + Architectural Sill
    [-0.86, -0.48, -0.1].forEach((mx) => {
      const mullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.62, 1.4)), darkSlateMat);
      mullion.position.set(mx, 0.76, -0.14);
      group.add(mullion);
    });
    const lowerSill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.06, 1.44)), darkSlateMat);
    lowerSill.position.set(-0.48, 0.48, -0.14);
    group.add(lowerSill);

    // Cedar Lower Awning Roof (Cleanly clear of upper loft wall!)
    const lowerRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.1, 1.62)), cedarMat);
    lowerRoof.position.set(-0.66, 1.31, -0.1);
    lowerRoof.rotation.z = 0.06;
    lowerRoof.castShadow = true;
    group.add(lowerRoof);

    // Timber Balcony Terrace + Slender Stanchion Railings Along Front Right
    const balconyDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.46, 0.1, 0.9)), paleTimberMat);
    balconyDeck.position.set(0.54, 1.24, 0.34);
    balconyDeck.castShadow = true;
    group.add(balconyDeck);

    const balconyRailTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.44, 0.035, 0.04)), brassMat);
    balconyRailTop.position.set(0.54, 1.54, 0.75);
    group.add(balconyRailTop);
    for (let i = 0; i <= 5; i++) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6)), darkSlateMat);
      post.position.set(-0.14 + i * 0.27, 1.4, 0.75);
      group.add(post);
    }

    // Upper Loft Suite Offset Cleanly to Right
    const upperBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 0.92, 1.06)), cedarMat);
    upperBody.position.set(0.56, 1.74, -0.16);
    upperBody.castShadow = true;
    upperBody.receiveShadow = true;
    group.add(upperBody);

    const glassUpper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.48, 1.1)), warmGlassMat);
    glassUpper.position.set(0.56, 1.76, -0.16);
    group.add(glassUpper);

    // Rhythmic Vertical Timber Privacy Louvers Across Right Upper Window
    for (let i = 0; i < 6; i++) {
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.56, 1.14)), darkSlateMat);
      fin.position.set(0.18 + i * 0.15, 1.76, -0.16);
      group.add(fin);
    }

    // Sloped Dark Slate Overhanging Upper Roof with Exposed Rafter Tails & Copper Chimney
    const upperRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.66, 0.12, 1.38)), darkSlateMat);
    upperRoof.position.set(0.56, 2.28, -0.16);
    upperRoof.rotation.z = -0.09;
    upperRoof.castShadow = true;
    group.add(upperRoof);

    [-0.5, 0, 0.5].forEach((rz) => {
      const rafter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 0.055, 0.055)), paleTimberMat);
      rafter.position.set(0.56, 2.2, -0.16 + rz * 0.85);
      rafter.rotation.z = -0.09;
      group.add(rafter);
    });

    const chimney = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.46, 0.2)), stoneMat);
    chimney.position.set(0.95, 2.48, -0.45);
    chimney.castShadow = true;
    group.add(chimney);

    const chimneyCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.04, 0.26)), brassMat);
    chimneyCap.position.set(0.95, 2.72, -0.45);
    group.add(chimneyCap);

    // Courtyard Planter Shrub on Left Terrace
    const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.22, 1)), mossMat);
    bush.position.set(-1.12, 0.46, 0.45);
    bush.scale.set(1.15, 0.85, 1.0);
    bush.castShadow = true;
    group.add(bush);

    tickAnim = (t, hovered) => {
      group.rotation.y = Math.sin(t * 0.4) * 0.07 + (hovered ? 0.16 : 0);
    };
  } else if (studyId === 'diverge-ai') {
    // 02. DIVERGE AI — Intricate Multi-Gimbal Cedar & Brass Observatory Wind-Prism
    const colBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.58, 0.72, 0.34, 8)), paleStoneMat);
    colBase.position.y = 0.22;
    colBase.castShadow = true;
    group.add(colBase);

    const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.34, 1.85, 8)), darkSlateMat);
    pillar.position.y = 1.24;
    pillar.castShadow = true;
    group.add(pillar);

    // 4 Carved Brass & Timber Structural Rib Struts Embracing the Pedestal
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.5, 0.38)), cedarMat);
      fin.position.set(Math.cos(a) * 0.28, 1.15, Math.sin(a) * 0.28);
      fin.rotation.y = -a;
      fin.castShadow = true;
      group.add(fin);
    }

    const cradleRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.32, 0.05, 10, 28)), brassMat);
    cradleRing.rotation.x = Math.PI / 2;
    cradleRing.position.y = 2.12;
    group.add(cradleRing);

    const gimbalGroup = new THREE.Group();
    gimbalGroup.position.y = 2.35;
    group.add(gimbalGroup);

    const outerRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.06, 0.045, 14, 56)), brassMat);
    const innerRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.82, 0.036, 12, 48)), paleTimberMat);
    innerRing.rotation.x = Math.PI / 3;

    // Graduated Cardinal Pointer Pins on Outer Brass Ring
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.16, 0.06)), darkSlateMat);
      tick.position.set(Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0);
      tick.rotation.z = a - Math.PI / 2;
      outerRing.add(tick);
    }

    const prismCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.36, 0)), lanternGlowMat);
    const prismCage = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.42, 0)), new THREE.MeshStandardMaterial({
      color: 0xd9a05b,
      wireframe: true,
    }));
    trackMat(prismCage.material);

    // 4 Articulated Anemometer / Thought Wing Arms with Brass Cups
    const wingRotor = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 1.35, 8)), brassMat);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = a;
      wingRotor.add(arm);

      const cup = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 10, 0, Math.PI)), cedarMat);
      cup.position.set(Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68);
      cup.rotation.y = a;
      wingRotor.add(cup);
    }

    gimbalGroup.add(outerRing, innerRing, prismCore, prismCage, wingRotor);

    tickAnim = (t, hovered) => {
      const rate = hovered ? 1.25 : 0.45;
      outerRing.rotation.y = t * rate;
      innerRing.rotation.y = -t * rate * 1.3;
      innerRing.rotation.z = Math.sin(t * 0.6) * 0.4;
      wingRotor.rotation.y = t * rate * 1.65;
      prismCore.rotation.y = -t * 0.9;
      prismCage.rotation.y = -t * 0.9;
    };
  } else if (studyId === 'zepto-empty-cart') {
    // 03. ZEPTO EMPTY CART — Market Timber Stall Canopy & Artisanal Woven Provision Vessel
    const stonePlinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.12, 1.28, 0.24, 16)), darkSlateMat);
    stonePlinth.position.y = 0.16;
    stonePlinth.castShadow = true;
    group.add(stonePlinth);

    // Timber Market Canopy Frame Behind & Above Vessel
    [-1.15, 1.15].forEach((px) => {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 2.45, 0.14)), cedarMat);
      post.position.set(px, 1.4, -0.35);
      post.castShadow = true;
      group.add(post);
    });
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.65, 0.1, 1.1)), cedarMat);
    awning.position.set(0, 2.6, 0.02);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    group.add(awning);

    const awningTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.68, 0.05, 0.1)), brassMat);
    awningTrim.position.set(0, 2.48, 0.56);
    group.add(awningTrim);

    // Woven Latticed Provision Vessel with Twin Copper Straps
    const vesselGroup = new THREE.Group();
    vesselGroup.position.set(0, 0.96, 0.1);
    group.add(vesselGroup);

    const rimTop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.88, 0.075, 12, 36)), paleTimberMat);
    rimTop.rotation.x = Math.PI / 2;
    rimTop.position.y = 0.54;
    rimTop.castShadow = true;

    const rimMid = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.045, 10, 32)), brassMat);
    rimMid.rotation.x = Math.PI / 2;
    rimMid.position.y = 0.05;

    const rimBot = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.62, 0.065, 10, 28)), cedarMat);
    rimBot.rotation.x = Math.PI / 2;
    rimBot.position.y = -0.52;
    vesselGroup.add(rimTop, rimMid, rimBot);

    const staveGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.03, 1.14, 8));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const stave = new THREE.Mesh(staveGeo, i % 2 === 0 ? cedarMat : paleTimberMat);
      stave.position.set(Math.cos(a) * 0.74, 0, Math.sin(a) * 0.74);
      stave.rotation.z = -Math.cos(a) * 0.22;
      stave.rotation.x = Math.sin(a) * 0.22;
      stave.castShadow = true;
      vesselGroup.add(stave);
    }

    // Curated Provision Harvest: Glazed Ceramic Jar, Warm Fruit, Fresh Herbs & Brass Weight
    const itemsGroup = new THREE.Group();
    itemsGroup.position.set(0, 1.24, 0.1);
    group.add(itemsGroup);

    const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.55, 14)), creamLinenMat);
    jar.position.set(-0.22, 0.16, -0.1);
    jar.castShadow = true;
    const jarLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12)), cedarMat);
    jarLid.position.set(-0.22, 0.46, -0.1);

    const glowFruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 16, 14)), warmGlassMat);
    glowFruit.position.set(0.28, 0.1, 0.16);
    glowFruit.castShadow = true;

    const leafSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.2, 0.52, 7)), mossMat);
    leafSpire.position.set(0.02, 0.34, -0.34);
    leafSpire.rotation.x = -0.2;

    const brassJar = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 14, 12)), brassMat);
    brassJar.position.set(-0.26, 0.04, 0.34);

    itemsGroup.add(jar, jarLid, glowFruit, leafSpire, brassJar);

    tickAnim = (t, hovered) => {
      itemsGroup.position.y = 1.24 + Math.sin(t * 1.4) * (hovered ? 0.08 : 0.03);
      vesselGroup.rotation.y = Math.sin(t * 0.3) * 0.1 + (hovered ? 0.2 : 0);
    };
  } else if (studyId === 'mendly') {
    // 04. MENDLY — Artisan Tailoring Loom Pavilion with Turned Spools & Woven Textile
    const runnerGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.24, 1.35));
    [-1.12, 1.12].forEach((rx) => {
      const runner = new THREE.Mesh(runnerGeo, darkSlateMat);
      runner.position.set(rx, 0.16, 0);
      runner.castShadow = true;
      group.add(runner);

      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 2.55, 0.2)), cedarMat);
      post.position.set(rx, 1.48, 0);
      post.castShadow = true;
      group.add(post);

      // Decorative Turned Brass Spools Mounted Vertically Beside Loom Upright
      [0.85, 1.45, 2.05].forEach((sy, sIdx) => {
        const spoolCore = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 12)),
          sIdx % 2 === 0 ? brassMat : mossMat,
        );
        spoolCore.rotation.z = Math.PI / 2;
        spoolCore.position.set(rx > 0 ? rx + 0.2 : rx - 0.2, sy, 0);
        group.add(spoolCore);
      });
    });

    const bottomRoller = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 2.38, 16)), paleTimberMat);
    bottomRoller.rotation.z = Math.PI / 2;
    bottomRoller.position.y = 0.62;

    const topRoller = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 2.38, 16)), paleTimberMat);
    topRoller.rotation.z = Math.PI / 2;
    topRoller.position.y = 2.48;

    const gableRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.14, 0.68)), darkSlateMat);
    gableRoof.position.set(0, 2.84, 0);
    gableRoof.castShadow = true;
    group.add(bottomRoller, topRoller, gableRoof);

    // Rich Dual-Axis Warp & Weft Woven Tapestry
    const warpGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 1.88, 6));
    for (let i = -7; i <= 7; i++) {
      const warp = new THREE.Mesh(warpGeo, i % 3 === 0 ? brassMat : creamLinenMat);
      warp.position.set(i * 0.13, 1.55, 0);
      group.add(warp);
    }
    const weftGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.94, 6));
    for (let j = 0; j < 7; j++) {
      const weft = new THREE.Mesh(
        weftGeo,
        j % 2 === 0 ? warmGlassMat : mossMat,
      );
      weft.rotation.z = Math.PI / 2;
      weft.position.set(0, 0.88 + j * 0.16, j % 2 === 0 ? 0.018 : -0.018);
      group.add(weft);
    }

    // Horizontal Moving Reed / Shuttle Bar
    const shuttle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.075, 0.14)), cedarMat);
    shuttle.position.set(0, 2.02, 0.02);
    shuttle.castShadow = true;
    group.add(shuttle);

    tickAnim = (t, hovered) => {
      shuttle.position.y = 2.02 + Math.sin(t * 1.8) * (hovered ? 0.16 : 0.07);
      group.rotation.y = Math.sin(t * 0.35) * 0.08 + (hovered ? 0.18 : 0);
    };
  } else if (studyId === 'grow-up') {
    // 05. GROW UP — Terraced Monolith Cairn Steps, Illuminated Brass Inlays & Cypress Crown
    const courtPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.22, 1.65)), darkSlateMat);
    courtPlinth.position.y = 0.16;
    courtPlinth.castShadow = true;
    group.add(courtPlinth);

    const stepHeights = [0.68, 1.18, 1.68, 2.24];
    const stepMats = [darkSlateMat, stoneMat, paleStoneMat, travMat(trackMat)];
    stepHeights.forEach((h, idx) => {
      const sx = -0.96 + idx * 0.64;
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, h, 0.72)), stepMats[idx]);
      col.position.set(sx, 0.27 + h / 2, 0);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);

      // Sleek Brass Trim Cap & Recessed Growth Indicator Inlay
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.055, 0.76)), cedarMat);
      cap.position.set(sx, 0.27 + h + 0.025, 0);
      group.add(cap);

      const indicator = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, h * 0.68, 0.74)), brassMat);
      indicator.position.set(sx, 0.27 + h * 0.5, 0);
      group.add(indicator);
    });

    // Sculpted Architectural Sapling & Stone Basin at Peak Terrace
    const sapling = new THREE.Group();
    sapling.position.set(0.96, 2.55, 0);
    group.add(sapling);

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.07, 0.72, 8)), cedarMat);
    trunk.position.y = 0.36;
    trunk.castShadow = true;
    sapling.add(trunk);

    const tier1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.65, 8)), mossMat);
    tier1.position.y = 0.65;
    const tier2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.3, 0.55, 8)), mossMat);
    tier2.position.y = 0.98;
    const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.4, 8)), warmGlassMat);
    tip.position.y = 1.28;
    sapling.add(tier1, tier2, tip);

    tickAnim = (t, hovered) => {
      sapling.rotation.y = t * (hovered ? 1.1 : 0.38);
      group.rotation.y = Math.sin(t * 0.35) * 0.06;
    };
  } else {
    // 06. AURA RESIDENCES — Louvered Courtyard Villa Pool, Stepping Stones & Carved Garden Lantern
    const courtBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.75, 0.24, 2.25)), darkSlateMat);
    courtBase.position.y = 0.16;
    courtBase.castShadow = true;
    group.add(courtBase);

    const pool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.36, 0.05, 1.85)), glassMat);
    pool.position.y = 0.29;
    group.add(pool);

    // Stepping Stones Across Mirror Water
    [-0.65, -0.15, 0.38].forEach((sx, idx) => {
      const stonePad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.08, 0.36)), paleStoneMat);
      stonePad.position.set(sx, 0.33, 0.55 - idx * 0.16);
      group.add(stonePad);
    });

    // Architectural Back Screen Wall + Rhythmic Vertical Cedar Colonnade Slats
    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 2.05, 0.24)), stoneMat);
    backWall.position.set(-0.42, 1.28, -0.78);
    backWall.castShadow = true;
    group.add(backWall);

    for (let s = 0; s < 6; s++) {
      const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 2.05, 0.12)), cedarMat);
      slat.position.set(0.42 + s * 0.17, 1.28, -0.78);
      slat.castShadow = true;
      group.add(slat);
    }

    const pergolaBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.68, 0.16, 0.56)), darkSlateMat);
    pergolaBeam.position.set(0, 2.38, -0.72);
    pergolaBeam.castShadow = true;
    group.add(pergolaBeam);

    // Sculpted Tiered Garden Stone Lantern (Tōrō)
    const lPedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.26, 0.58, 6)), paleStoneMat);
    lPedestal.position.set(0.18, 0.6, 0.15);
    const lPlatform = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.22, 0.1, 6)), darkSlateMat);
    lPlatform.position.set(0.18, 0.92, 0.15);
    const lGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.32, 0.26)), lanternGlowMat);
    lGlow.position.set(0.18, 1.12, 0.15);
    const lRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.24, 6)), darkSlateMat);
    lRoof.position.set(0.18, 1.38, 0.15);
    const lFinial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 10, 8)), brassMat);
    lFinial.position.set(0.18, 1.54, 0.15);
    group.add(lPedestal, lPlatform, lGlow, lRoof, lFinial);

    tickAnim = (t, hovered) => {
      group.rotation.y = Math.sin(t * 0.34) * 0.08 + (hovered ? 0.15 : 0);
    };
  }

  return {
    group,
    clickMeshes,
    animate: (t, prefersReduced, hovered) => {
      if (prefersReduced) return;
      tickAnim(t, hovered);
    },
  };
}

function travMat(trackMat: <T extends THREE.Material>(m: T) => T) {
  return trackMat(
    new THREE.MeshStandardMaterial({ color: 0x525b6e, roughness: 0.56, metalness: 0.16 }),
  );
}

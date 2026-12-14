import * as THREE from 'three';
import { createWatchfireShaderMaterial } from './worldShaders';

export interface SummitSanctuaryHandle {
  group: THREE.Group;
  hearthTargets: THREE.Object3D[];
  animate: (t: number, dt: number, prefersReduced: boolean, hovered: boolean, nightMix?: number) => void;
  stokeFire: () => void;
}

/**
 * Builds the Stop 08 Alpine Summit Watchfire Sanctuary:
 * - Stepped octagonal travertine & basalt cliffside bastion overlooking the fjord canyon
 * - Reflecting alpine water moat & inlaid brushed-brass compass courtyard around hearth
 * - Double-tiered flared timber-and-slate lookout pavilion with clerestory roof & 4 swaying brass lanterns
 * - Curved cedar-slatted benches, stacked hearthwood, brass tea kettle (preloader callback), and panoramic cliffside rail
 * - Interactive animated flickering watchfire + stokeable swirling golden ember fountain
 */
export function buildSummitSanctuary(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): SummitSanctuaryHandle {
  const root = new THREE.Group();
  const hearthTargets: THREE.Object3D[] = [];

  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b4352, roughness: 0.54, metalness: 0.16 }),
  );
  const darkBasaltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x161a23, roughness: 0.42, metalness: 0.34 }),
  );
  const cedarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6c462f, roughness: 0.72, metalness: 0.08 }),
  );
  const cedarWarmMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x875b3e, roughness: 0.68, metalness: 0.08 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6ac60, roughness: 0.28, metalness: 0.84 }),
  );
  const lanternGlowMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffd58f, toneMapped: false }),
  );
  const coalMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xe8642b, toneMapped: false }),
  );
  const poolMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0d2136,
      roughness: 0.08,
      metalness: 0.72,
    }),
  );

  // 1. Monumental Stepped Citadel Bastion & Broad 9.4m Cliffside Deck
  const summitDeck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(9.4, 8.2, 1.15, 48)),
    travertineMat,
  );
  summitDeck.position.y = -0.57;
  summitDeck.receiveShadow = true;
  summitDeck.castShadow = true;
  root.add(summitDeck);

  const summitBastion = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(7.6, 11.8, 22, 40)),
    darkBasaltMat,
  );
  summitBastion.position.y = -11.6;
  summitBastion.castShadow = true;
  summitBastion.receiveShadow = true;
  root.add(summitBastion);

  // Outer stone curb framing a calm Reflecting Alpine Mirror Moat (r = 5.4 -> 7.45)
  const poolFloor = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(5.35, 7.55, 56)),
    poolMat,
  );
  poolFloor.rotation.x = -Math.PI / 2;
  poolFloor.position.y = 0.025;
  poolFloor.receiveShadow = true;
  root.add(poolFloor);

  const poolInnerCurb = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(5.36, 0.14, 10, 56)),
    darkBasaltMat,
  );
  poolInnerCurb.rotation.x = Math.PI / 2;
  poolInnerCurb.position.y = 0.04;
  root.add(poolInnerCurb);

  const poolOuterCurb = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(7.58, 0.16, 10, 56)),
    darkBasaltMat,
  );
  poolOuterCurb.rotation.x = Math.PI / 2;
  poolOuterCurb.position.y = 0.05;
  root.add(poolOuterCurb);

  // Raised Inner Sanctuary Stone Courtyard (r = 5.36) + Flush Entry Bridge Across Moat
  const innerPlaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(5.32, 5.45, 0.12, 48)),
    darkBasaltMat,
  );
  innerPlaza.position.y = 0.06;
  innerPlaza.receiveShadow = true;
  root.add(innerPlaza);

  const entryThreshold = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.16, 3.2)),
    travertineMat,
  );
  entryThreshold.position.set(0, 0.05, 6.4);
  entryThreshold.receiveShadow = true;
  root.add(entryThreshold);

  // Inlaid Brushed-Brass Summit Compass Ring & Six Project Alignment Rays around Hearth
  const hearthZ = -1.6;
  const brassCompass = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.65, 2.74, 48)),
    brassMat,
  );
  brassCompass.rotation.x = -Math.PI / 2;
  brassCompass.position.set(0, 0.125, hearthZ);
  root.add(brassCompass);

  const rayGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.02, 2.1));
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const ray = new THREE.Mesh(rayGeo, brassMat);
    ray.position.set(Math.sin(ang) * 3.85, 0.125, hearthZ + Math.cos(ang) * 3.85);
    ray.rotation.y = ang;
    root.add(ray);
  }

  // Outer Panoramic Alpine Overlook Balustrade leaving +Z entrance threshold open
  const railRadius = 8.95;
  const railArcStart = Math.PI * 0.62;
  const railArcSpan = Math.PI * 1.76;
  const topRail = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(railRadius, 0.04, 10, 48, railArcSpan)),
    cedarWarmMat,
  );
  topRail.rotation.x = Math.PI / 2;
  topRail.rotation.z = railArcStart;
  topRail.position.y = 0.88;
  root.add(topRail);

  const midRail = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(railRadius, 0.024, 8, 48, railArcSpan)),
    brassMat,
  );
  midRail.rotation.x = Math.PI / 2;
  midRail.rotation.z = railArcStart;
  midRail.position.y = 0.48;
  root.add(midRail);

  const postGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.07, 0.96, 8));
  for (let p = 0; p < 10; p++) {
    const ang = railArcStart + (p / 9) * railArcSpan;
    const post = new THREE.Mesh(postGeo, darkBasaltMat);
    post.position.set(Math.cos(ang) * railRadius, 0.48, Math.sin(ang) * railRadius);
    post.castShadow = true;
    root.add(post);
  }

  // 2. Sculpted Double-Tier Timber & Slate Pavilion Framing the Mountain Horizon
  const pavilionZ = hearthZ;
  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.4, 5.7, 0.4));
  const plinthGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.72, 0.84));
  const braceGeo = trackGeo(new THREE.BoxGeometry(0.22, 1.55, 0.22));
  const corners: [number, number][] = [
    [-3.7, pavilionZ + 2.2],
    [3.7, pavilionZ + 2.2],
    [-3.7, pavilionZ - 2.2],
    [3.7, pavilionZ - 2.2],
  ];

  interface SwayLantern {
    pivot: THREE.Group;
    phase: number;
  }
  const lanterns: SwayLantern[] = [];
  const chainGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.9, 6));
  const lanternBodyGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 0.3, 6));
  const lanternCapGeo = trackGeo(new THREE.ConeGeometry(0.22, 0.14, 6));
  const lanternCoreGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.09, 0.22, 6));

  corners.forEach(([cx, cz], idx) => {
    const stoneBase = new THREE.Mesh(plinthGeo, travertineMat);
    stoneBase.position.set(cx, 0.42, cz);
    stoneBase.castShadow = true;
    stoneBase.receiveShadow = true;
    root.add(stoneBase);

    const post = new THREE.Mesh(pillarGeo, cedarMat);
    post.position.set(cx, 3.45, cz);
    post.castShadow = true;
    post.receiveShadow = true;
    root.add(post);

    // Diagonal structural cedar knee-braces supporting eaves cleanly under tie beam
    const braceIn = new THREE.Mesh(braceGeo, cedarWarmMat);
    braceIn.position.set(cx + (cx > 0 ? -0.42 : 0.42), 5.6, cz);
    braceIn.rotation.z = cx > 0 ? 0.68 : -0.68;
    braceIn.castShadow = true;
    root.add(braceIn);

    // Suspended Brushed-Brass & Amber Lantern from each corner eave
    const lPivot = new THREE.Group();
    lPivot.position.set(cx + (cx > 0 ? 0.48 : -0.48), 5.95, cz);
    root.add(lPivot);

    const rod = new THREE.Mesh(chainGeo, brassMat);
    rod.position.y = -0.45;
    lPivot.add(rod);

    const cap = new THREE.Mesh(lanternCapGeo, darkBasaltMat);
    cap.position.y = -0.88;
    lPivot.add(cap);

    const frame = new THREE.Mesh(lanternBodyGeo, brassMat);
    frame.position.y = -1.08;
    frame.scale.set(1.04, 1.0, 1.04);
    // Keep core slightly smaller so brass wireframe / trim reads with warm glow
    lPivot.add(cap);

    const glow = new THREE.Mesh(lanternCoreGeo, lanternGlowMat);
    glow.position.y = -1.08;
    lPivot.add(glow);

    const botCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.06, 0.08, 6)),
      brassMat,
    );
    botCap.position.y = -1.24;
    lPivot.add(botCap);
    void frame;

    lanterns.push({ pivot: lPivot, phase: idx * 1.35 });
  });

  // Main Lower Sweeping Eave + Upper Lantern Clerestory Gable Roof
  [-1, 1].forEach((side) => {
    const lowerSlope = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.1, 0.2, 5.8)),
      darkBasaltMat,
    );
    lowerSlope.position.set(side * 2.38, 6.55, pavilionZ);
    lowerSlope.rotation.z = -side * 0.25;
    lowerSlope.castShadow = true;
    root.add(lowerSlope);

    const eaveFascia = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, 0.24, 5.9)),
      cedarWarmMat,
    );
    eaveFascia.position.set(side * 4.78, 5.95, pavilionZ);
    root.add(eaveFascia);

    // Clerestory Upper Floating Crown Roof
    const upperSlope = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.35, 0.16, 4.4)),
      cedarMat,
    );
    upperSlope.position.set(side * 1.05, 7.65, pavilionZ);
    upperSlope.rotation.z = -side * 0.24;
    upperSlope.castShadow = true;
    root.add(upperSlope);
  });

  // Horizontal tie beams & warm soffit ridge beam
  [-2.2, 2.2].forEach((dz) => {
    const tie = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.9, 0.28, 0.3)),
      cedarWarmMat,
    );
    tie.position.set(0, 6.08, pavilionZ + dz);
    tie.castShadow = true;
    root.add(tie);
  });

  const clerestoryBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.34, 4.8)),
    brassMat,
  );
  clerestoryBeam.position.set(0, 7.95, pavilionZ);
  root.add(clerestoryBeam);

  // Clerestory support struts
  [-1.6, 1.6].forEach((cz) => {
    [-1.4, 1.4].forEach((cx) => {
      const strut = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.85, 8)),
        brassMat,
      );
      strut.position.set(cx, 7.05, pavilionZ + cz);
      root.add(strut);
    });
  });

  // 3. Curved Slatted Cedar Summit Benches + Stacked Split Firewood + Brass Kettle on Hearth Ledge
  [-1, 1].forEach((side) => {
    const benchGroup = new THREE.Group();
    benchGroup.position.set(side * 2.9, 0.12, pavilionZ + 0.15);
    benchGroup.rotation.y = -side * 0.36;
    root.add(benchGroup);

    const legF = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.36, 0.18)),
      darkBasaltMat,
    );
    legF.position.set(0, 0.18, 0.85);
    const legB = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.36, 0.18)),
      darkBasaltMat,
    );
    legB.position.set(0, 0.18, -0.85);
    benchGroup.add(legF, legB);

    [-0.2, 0, 0.2].forEach((sx) => {
      const slat = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, 0.07, 2.25)),
        cedarWarmMat,
      );
      slat.position.set(sx, 0.39, 0);
      slat.castShadow = true;
      slat.receiveShadow = true;
      benchGroup.add(slat);
    });
  });

  // Copper/Brass Alpine Kettle Resting on Flat Stone Edge (Calling back to Loader: "Putting the kettle on")
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(-1.38, 0.44, pavilionZ + 0.85);
  kettleGroup.rotation.y = 0.6;
  root.add(kettleGroup);

  const kettleBody = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.2, 16, 12)),
    brassMat,
  );
  kettleBody.scale.set(1.0, 0.72, 1.0);
  kettleBody.position.y = 0.13;
  kettleBody.castShadow = true;
  kettleGroup.add(kettleBody);

  const kettleLid = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 12)),
    darkBasaltMat,
  );
  kettleLid.position.y = 0.27;
  kettleGroup.add(kettleLid);

  const kettleHandle = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.18, 0.015, 6, 16, Math.PI)),
    darkBasaltMat,
  );
  kettleHandle.position.y = 0.22;
  kettleGroup.add(kettleHandle);

  const kettleSpout = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.036, 0.18, 8)),
    brassMat,
  );
  kettleSpout.position.set(0.19, 0.16, 0);
  kettleSpout.rotation.z = -0.85;
  kettleGroup.add(kettleSpout);

  // Stacked Firewood Bundles Beside Left Pillar
  const woodGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 7));
  for (let w = 0; w < 6; w++) {
    const row = Math.floor(w / 3);
    const col = w % 3;
    const log = new THREE.Mesh(woodGeo, cedarMat);
    log.rotation.x = Math.PI / 2;
    log.position.set(-2.95 + col * 0.12 + row * 0.05, 0.18 + row * 0.1, pavilionZ - 1.55);
    log.castShadow = true;
    root.add(log);
  }

  // 4. Stepped Octagonal Watchfire Hearth + Animated Flame + Spark Fountain
  const hearthOuter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.78, 2.12, 0.42, 12)),
    travertineMat,
  );
  hearthOuter.position.set(0, 0.31, hearthZ);
  hearthOuter.castShadow = true;
  hearthOuter.receiveShadow = true;
  root.add(hearthOuter);
  hearthTargets.push(hearthOuter);

  const hearthCurb = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.38, 0.19, 8, 20)),
    darkBasaltMat,
  );
  hearthCurb.rotation.x = Math.PI / 2;
  hearthCurb.position.set(0, 0.54, hearthZ);
  hearthCurb.castShadow = true;
  hearthCurb.receiveShadow = true;
  root.add(hearthCurb);
  hearthTargets.push(hearthCurb);

  const glowingCoals = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.22, 1.22, 0.14, 18)),
    coalMat,
  );
  glowingCoals.position.set(0, 0.52, hearthZ);
  root.add(glowingCoals);
  hearthTargets.push(glowingCoals);

  const teepeeGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.11, 1.58, 8));
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const log = new THREE.Mesh(teepeeGeo, cedarMat);
    log.position.set(Math.cos(ang) * 0.32, 0.80, hearthZ + Math.sin(ang) * 0.32);
    log.rotation.z = Math.cos(ang) * 0.52;
    log.rotation.x = -Math.sin(ang) * 0.52;
    log.castShadow = true;
    root.add(log);
  }

  const watchfireMat = trackMat(createWatchfireShaderMaterial());
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.46, hearthZ);
  root.add(flameGroup);

  const flameGeo = trackGeo(new THREE.PlaneGeometry(1.65, 2.75, 1, 12));
  flameGeo.translate(0, 1.32, 0);
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((rotY) => {
    const flame = new THREE.Mesh(flameGeo, watchfireMat);
    flame.rotation.y = rotY;
    flameGroup.add(flame);
  });

  // Rising Golden Fire Sparks Fountain (Interactive Burst on Stoke)
  const sparkCount = 96;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkSeed: { angle: number; radius: number; speed: number; y: number }[] = [];
  for (let i = 0; i < sparkCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 0.15 + Math.random() * 0.72;
    const y = Math.random() * 6.5;
    sparkPos[i * 3] = Math.cos(ang) * rad;
    sparkPos[i * 3 + 1] = 0.7 + y;
    sparkPos[i * 3 + 2] = hearthZ + Math.sin(ang) * rad;
    sparkSeed.push({ angle: ang, radius: rad, speed: 0.75 + Math.random() * 1.4, y });
  }
  const sparkGeo = trackGeo(new THREE.BufferGeometry());
  const sparkAttr = new THREE.BufferAttribute(sparkPos, 3);
  sparkGeo.setAttribute('position', sparkAttr);

  const sparkMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xffcf70,
      size: 0.13,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  root.add(sparkPoints);

  const summitBeacon = new THREE.PointLight(0xffa952, 4.6, 32, 1.45);
  summitBeacon.position.set(0, 2.1, hearthZ);
  root.add(summitBeacon);

  const lanternWash = new THREE.PointLight(0xffcf88, 1.8, 18, 1.6);
  lanternWash.position.set(0, 5.1, pavilionZ);
  root.add(lanternWash);

  let stokeEnergy = 0;
  const stokeFire = () => {
    stokeEnergy = 1.0;
  };

  const animate = (
    t: number,
    dt: number,
    prefersReduced: boolean,
    hovered: boolean,
    nightMix = 0.5,
  ) => {
    watchfireMat.uniforms.uTime.value = prefersReduced ? 0 : t;
    stokeEnergy = Math.max(0, stokeEnergy - dt * 0.55);

    const flareScale = 1 + stokeEnergy * 0.48 + (hovered ? 0.1 : 0);
    flameGroup.scale.set(1 + stokeEnergy * 0.22, flareScale, 1 + stokeEnergy * 0.22);

    const nightBoost = THREE.MathUtils.clamp(nightMix, 0, 1);
    const pulse = prefersReduced ? 0 : Math.sin(t * 7.2) * 0.5 + Math.cos(t * 13.1) * 0.25;
    summitBeacon.intensity =
      THREE.MathUtils.lerp(3.2, 5.2, nightBoost) + pulse + stokeEnergy * 4.8 + (hovered ? 1.2 : 0);
    lanternWash.intensity = THREE.MathUtils.lerp(1.1, 2.85, nightBoost);

    if (!prefersReduced) {
      // Gentle lantern breeze sway
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        l.pivot.rotation.z = Math.sin(t * 1.65 + l.phase) * 0.055;
        l.pivot.rotation.x = Math.cos(t * 1.25 + l.phase) * 0.035;
      }

      // Swirling golden sparks rising & recycling above hearth
      const speedMult = 1 + stokeEnergy * 3.2;
      const spreadMult = 1 + stokeEnergy * 0.75;
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeed[i];
        s.y += dt * s.speed * speedMult;
        if (s.y > 7.2) {
          s.y = 0;
        }
        const swirlAng = s.angle + s.y * 0.45 + t * 0.4;
        const r = s.radius * spreadMult * (1 + s.y * 0.08);
        sparkPos[i * 3] = Math.cos(swirlAng) * r;
        sparkPos[i * 3 + 1] = 0.65 + s.y;
        sparkPos[i * 3 + 2] = hearthZ + Math.sin(swirlAng) * r;
      }
      sparkAttr.needsUpdate = true;
    }
  };

  return { group: root, hearthTargets, animate, stokeFire };
}

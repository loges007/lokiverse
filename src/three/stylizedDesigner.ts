import * as THREE from 'three';

export interface DesignerCharacterRig {
  group: THREE.Group;
  animate: (t: number, prefersReduced: boolean, hovered?: boolean) => void;
}

/**
 * Generates a subtle warm skin + faded sideburn & jawline stubble CanvasTexture mapped cleanly
 * onto the sculpted 3D head.
 */
function createFaceSkinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const skinGrad = ctx.createLinearGradient(0, 0, 0, 512);
    skinGrad.addColorStop(0, '#c68b66');
    skinGrad.addColorStop(0.55, '#ce946e');
    skinGrad.addColorStop(1, '#bd825d');
    ctx.fillStyle = skinGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle warm cheek glow framing the happy smile
    const cheekL = ctx.createRadialGradient(212, 286, 4, 212, 286, 42);
    cheekL.addColorStop(0, 'rgba(218, 126, 98, 0.28)');
    cheekL.addColorStop(1, 'rgba(218, 126, 98, 0)');
    ctx.fillStyle = cheekL;
    ctx.fillRect(160, 235, 110, 110);

    const cheekR = ctx.createRadialGradient(300, 286, 4, 300, 286, 42);
    cheekR.addColorStop(0, 'rgba(218, 126, 98, 0.28)');
    cheekR.addColorStop(1, 'rgba(218, 126, 98, 0)');
    ctx.fillStyle = cheekR;
    ctx.fillRect(250, 235, 110, 110);

    // Short trimmed jawline stubble fading cleanly along lower cheeks & chin
    const beardGrad = ctx.createLinearGradient(0, 295, 0, 415);
    beardGrad.addColorStop(0, 'rgba(26, 21, 21, 0)');
    beardGrad.addColorStop(0.35, 'rgba(26, 21, 21, 0.32)');
    beardGrad.addColorStop(0.8, 'rgba(22, 18, 18, 0.56)');
    beardGrad.addColorStop(1, 'rgba(22, 18, 18, 0.35)');
    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.ellipse(256, 366, 118, 66, 0, 0, Math.PI * 2);
    ctx.fill();

    // Clean short tapered fade along side temples
    const fadeL = ctx.createLinearGradient(118, 0, 165, 0);
    fadeL.addColorStop(0, 'rgba(22, 20, 24, 0.65)');
    fadeL.addColorStop(1, 'rgba(22, 20, 24, 0)');
    ctx.fillStyle = fadeL;
    ctx.fillRect(115, 200, 52, 150);

    const fadeR = ctx.createLinearGradient(347, 0, 394, 0);
    fadeR.addColorStop(0, 'rgba(22, 20, 24, 0)');
    fadeR.addColorStop(1, 'rgba(22, 20, 24, 0.65)');
    ctx.fillStyle = fadeR;
    ctx.fillRect(345, 200, 52, 150);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Expressive 3D character modeled after Logeswar S's portrait & body build:
 * wavy swept crown hair with clean tapered sides, joyful smiling face with catchlight eyes
 * & natural blink, light trimmed beard fade, fitted black crewneck tee, slim dark jeans,
 * sneakers, brass watch, and a warm welcoming wave.
 */
export function buildStylizedLogeswarCharacter(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
  trackTex?: <T extends THREE.Texture>(tx: T) => T,
): DesignerCharacterRig {
  const root = new THREE.Group();

  const skinTex = createFaceSkinTexture();
  if (trackTex) trackTex(skinTex);

  const headSkinMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: skinTex,
      roughness: 0.56,
      metalness: 0.03,
    }),
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcc906a, roughness: 0.56, metalness: 0.03 }),
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x161418, roughness: 0.88, metalness: 0.04 }),
  );
  const beardMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e1918, roughness: 0.9, metalness: 0.02 }),
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.74, metalness: 0.07 }),
  );
  const pantsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.82, metalness: 0.06 }),
  );
  const shoeSoleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.6 }),
  );
  const shoeUpperMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f2531, roughness: 0.65 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6ad63, roughness: 0.26, metalness: 0.85 }),
  );
  const pedestalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1c222c, roughness: 0.48, metalness: 0.24 }),
  );
  const eyeWhiteMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfaf7f2 }));
  const irisMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x18110e }));
  const lipMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa66752, roughness: 0.58 }),
  );
  const mouthDarkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x3b1e1c }));

  // Clean Low Circular Stand Base Anchoring Character Onto Terrace
  const standBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.56, 0.64, 0.09, 28)),
    pedestalMat,
  );
  standBase.position.y = 0.045;
  standBase.receiveShadow = true;
  standBase.castShadow = true;
  root.add(standBase);

  const standRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.56, 0.014, 8, 32)),
    brassMat,
  );
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.09;
  root.add(standRim);

  const fig = new THREE.Group();
  fig.position.y = 0.09;
  root.add(fig);

  // Sneakers & Slim Tapered Trousers
  [-0.13, 0.13].forEach((lx) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(lx, 0, 0);
    fig.add(legGroup);

    const sole = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.076, 0.13, 6, 12)),
      shoeSoleMat,
    );
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(0.94, 1, 0.38);
    sole.position.set(0, 0.032, 0.045);
    sole.castShadow = true;
    legGroup.add(sole);

    const shoeUpper = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.07, 0.11, 6, 12)),
      shoeUpperMat,
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(0.9, 1, 0.62);
    shoeUpper.position.set(0, 0.072, 0.032);
    shoeUpper.castShadow = true;
    legGroup.add(shoeUpper);

    const leg = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.074, 0.64, 8, 16)),
      pantsMat,
    );
    leg.position.set(0, 0.46, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    legGroup.add(leg);
  });

  // Fitted Athletic Black Crew-Neck Tee Torso (Clean V-Taper, Zero Chest Bulge, Zero Seam Z-Fighting)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.80, 0);
  fig.add(torsoPivot);

  const hips = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.185, 20, 14)),
    pantsMat,
  );
  hips.position.y = 0.025;
  hips.scale.set(1.06, 0.58, 0.78);
  hips.castShadow = true;
  torsoPivot.add(hips);

  // Upright tapered athletic torso shell cleanly wrapping hips from below waist to shoulders
  const teeBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.228, 0.188, 0.46, 24)),
    shirtMat,
  );
  teeBody.position.y = 0.285;
  teeBody.scale.set(1.05, 1.0, 0.68);
  teeBody.castShadow = true;
  teeBody.receiveShadow = true;
  torsoPivot.add(teeBody);

  // Rounded shoulder cap smoothly blending torso top into neck & arms
  const shoulderCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.225, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    shirtMat,
  );
  shoulderCap.position.set(0, 0.505, 0);
  shoulderCap.scale.set(1.06, 0.38, 0.69);
  shoulderCap.castShadow = true;
  torsoPivot.add(shoulderCap);

  const collar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.092, 0.017, 10, 24)),
    shirtMat,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.582, 0.008);
  torsoPivot.add(collar);

  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.066, 0.076, 0.13, 16)),
    skinMat,
  );
  neck.position.y = 0.635;
  neck.castShadow = true;
  torsoPivot.add(neck);

  // Expressive Head Modeled to Portrait Proportions
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.69, 0.015);
  torsoPivot.add(headPivot);

  const skull = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.188, 28, 24)),
    headSkinMat,
  );
  skull.rotation.y = -Math.PI / 2;
  skull.position.y = 0.18;
  skull.scale.set(0.94, 1.08, 0.91);
  skull.castShadow = true;
  headPivot.add(skull);

  [-0.168, 0.168].forEach((ex) => {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.036, 12, 12)),
      skinMat,
    );
    ear.position.set(ex, 0.168, -0.014);
    ear.scale.set(0.45, 0.95, 0.72);
    headPivot.add(ear);
  });

  const noseBridge = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.014, 0.036, 6, 10)),
    skinMat,
  );
  noseBridge.position.set(0, 0.165, 0.175);
  noseBridge.rotation.x = -0.18;
  headPivot.add(noseBridge);

  const noseTip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.0185, 10, 10)),
    skinMat,
  );
  noseTip.position.set(0, 0.145, 0.186);
  noseTip.scale.set(1.08, 0.85, 0.95);
  headPivot.add(noseTip);

  // Neat Trimmed Mustache & Soft Chin Anchor
  const mustache = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.0068, 0.054, 6, 10)),
    beardMat,
  );
  mustache.rotation.z = Math.PI / 2;
  mustache.position.set(0, 0.114, 0.176);
  headPivot.add(mustache);

  const chinFade = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.04, 12, 10)),
    beardMat,
  );
  chinFade.position.set(0, 0.022, 0.122);
  chinFade.scale.set(1.2, 0.45, 0.58);
  headPivot.add(chinFade);

  // Warm Happy Open Smile
  const smileBack = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.043, 16, Math.PI * 1.05, Math.PI * 0.9)),
    mouthDarkMat,
  );
  smileBack.position.set(0, 0.098, 0.167);
  headPivot.add(smileBack);

  const smileTeeth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.038, 16, Math.PI * 1.08, Math.PI * 0.84)),
    eyeWhiteMat,
  );
  smileTeeth.position.set(0, 0.10, 0.17);
  smileTeeth.scale.set(1.0, 0.6, 1.0);
  headPivot.add(smileTeeth);

  const upperLip = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.0052, 0.056, 6, 10)),
    lipMat,
  );
  upperLip.rotation.z = Math.PI / 2;
  upperLip.position.set(0, 0.098, 0.172);
  headPivot.add(upperLip);

  const lowerLip = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.036, 0.0072, 8, 16, Math.PI * 0.76)),
    lipMat,
  );
  lowerLip.position.set(0, 0.098, 0.168);
  lowerLip.rotation.z = Math.PI * 1.12;
  headPivot.add(lowerLip);

  // Expressive Eyes + Bright Catchlights + Natural Blink Eyelids
  const eyelids: THREE.Mesh[] = [];
  [-0.06, 0.06].forEach((ex) => {
    const sclera = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.024, 14, 14)),
      eyeWhiteMat,
    );
    sclera.position.set(ex, 0.198, 0.161);
    sclera.scale.set(1.18, 0.9, 0.56);
    headPivot.add(sclera);

    const iris = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0155, 12, 12)),
      irisMat,
    );
    iris.position.set(ex * 0.97, 0.198, 0.17);
    headPivot.add(iris);

    const sparkle = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0045, 8, 8)),
      eyeWhiteMat,
    );
    sparkle.position.set(ex + 0.006, 0.205, 0.181);
    headPivot.add(sparkle);

    const eyelid = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.0255, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      skinMat,
    );
    eyelid.position.set(ex, 0.201, 0.161);
    eyelid.scale.set(1.2, 0.35, 0.62);
    headPivot.add(eyelid);
    eyelids.push(eyelid);

    const brow = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.0076, 0.04, 6, 8)),
      hairMat,
    );
    brow.rotation.z = Math.PI / 2 + (ex > 0 ? -0.11 : 0.11);
    brow.position.set(ex, 0.236, 0.165);
    headPivot.add(brow);
  });

  // Sculpted Wavy Crown Hair Resting Naturally Down to Upper Temple & Back Taper
  const hairBaseCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.194, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.46)),
    hairMat,
  );
  hairBaseCap.position.set(0, 0.21, -0.025);
  hairBaseCap.rotation.x = -0.36;
  hairBaseCap.castShadow = true;
  headPivot.add(hairBaseCap);

  // Full forward-swept curly crown tufts + clean hairline above forehead
  const waveTufts: [number, number, number, number, number, number][] = [
    [-0.086, 0.312, 0.095, 1.08, 0.78, 1.05],
    [-0.024, 0.336, 0.112, 1.24, 0.85, 1.15],
    [0.052, 0.326, 0.102, 1.16, 0.82, 1.08],
    [0.102, 0.298, 0.068, 0.94, 0.76, 0.95],
    [-0.118, 0.286, 0.032, 0.88, 0.76, 0.95],
    [0.12, 0.284, 0.026, 0.88, 0.76, 0.95],
    [-0.052, 0.352, -0.035, 1.16, 0.86, 1.12],
    [0.048, 0.352, -0.04, 1.16, 0.86, 1.12],
    [0.0, 0.335, -0.11, 1.25, 0.9, 1.05],
  ];
  waveTufts.forEach(([wx, wy, wz, sx, sy, sz], i) => {
    const tuft = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.066, 14, 12)),
      hairMat,
    );
    tuft.position.set(wx, wy, wz);
    tuft.scale.set(sx, sy, sz);
    tuft.rotation.y = (i - 4) * 0.18;
    tuft.castShadow = true;
    headPivot.add(tuft);
  });

  // Clean Fitted Short Sleeves & Arms (Oversized Sleeve Cuff Overlapping Arm Cleanly — Zero Z-Fighting)
  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-0.238, 0.485, 0);
  torsoPivot.add(leftShoulder);

  const leftSleeveCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.068, 12, 12)),
    shirtMat,
  );
  leftShoulder.add(leftSleeveCap);

  const leftSleeve = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.064, 0.068, 0.16, 16)),
    shirtMat,
  );
  leftSleeve.position.set(-0.016, -0.08, 0);
  leftSleeve.rotation.z = -0.11;
  leftSleeve.castShadow = true;
  leftShoulder.add(leftSleeve);

  const leftForearm = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.046, 0.26, 8, 12)),
    skinMat,
  );
  leftForearm.position.set(-0.042, -0.275, 0.015);
  leftForearm.rotation.z = -0.07;
  leftForearm.castShadow = true;
  leftShoulder.add(leftForearm);

  const leftHand = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.046, 12, 12)),
    skinMat,
  );
  leftHand.position.set(-0.054, -0.44, 0.025);
  leftHand.scale.set(0.82, 1.1, 0.65);
  leftShoulder.add(leftHand);

  // Articulated Right Arm Raised in Warm Friendly Wave + Brass Watch
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(0.238, 0.485, 0.02);
  torsoPivot.add(rightShoulder);

  const rightSleeveCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.068, 12, 12)),
    shirtMat,
  );
  rightShoulder.add(rightSleeveCap);

  const rightSleeve = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.064, 0.068, 0.16, 16)),
    shirtMat,
  );
  rightSleeve.position.set(0.072, 0.042, 0.012);
  rightSleeve.rotation.z = -1.06;
  rightSleeve.castShadow = true;
  rightShoulder.add(rightSleeve);

  const rightUpperArmSkin = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.046, 0.10, 8, 12)),
    skinMat,
  );
  rightUpperArmSkin.position.set(0.175, 0.10, 0.028);
  rightUpperArmSkin.rotation.z = -1.06;
  rightUpperArmSkin.castShadow = true;
  rightShoulder.add(rightUpperArmSkin);

  const rightElbow = new THREE.Group();
  rightElbow.position.set(0.242, 0.14, 0.04);
  rightShoulder.add(rightElbow);

  const elbowCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.046, 12, 12)),
    skinMat,
  );
  rightElbow.add(elbowCap);

  const rightForearmSkin = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.044, 0.21, 8, 12)),
    skinMat,
  );
  rightForearmSkin.position.set(0.01, 0.12, 0.01);
  rightForearmSkin.castShadow = true;
  rightElbow.add(rightForearmSkin);

  const watchBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.047, 0.047, 0.024, 16)),
    brassMat,
  );
  watchBand.position.set(0.01, 0.22, 0.01);
  rightElbow.add(watchBand);

  const rightHand = new THREE.Group();
  rightHand.position.set(0.01, 0.288, 0.01);
  rightElbow.add(rightHand);

  const palm = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.04, 0.038, 8, 12)),
    skinMat,
  );
  palm.scale.set(1.15, 1, 0.52);
  palm.castShadow = true;
  rightHand.add(palm);

  const thumb = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.014, 0.04, 6, 8)),
    skinMat,
  );
  thumb.position.set(-0.048, -0.004, 0.008);
  thumb.rotation.z = 0.65;
  rightHand.add(thumb);

  const animate = (t: number, prefersReduced: boolean, hovered = false) => {
    if (prefersReduced) {
      rightElbow.rotation.z = -0.18;
      headPivot.rotation.z = 0.04;
      brassMat.emissive.setHex(hovered ? 0x6b471a : 0x000000);
      return;
    }

    const wave = Math.sin(t * 4.8);
    rightShoulder.rotation.z = 0.06 + Math.sin(t * 2.4) * 0.04;
    rightElbow.rotation.z = -0.2 + wave * 0.34;
    rightHand.rotation.z = wave * 0.18;
    headPivot.rotation.z = Math.sin(t * 2.4) * 0.04;
    headPivot.rotation.y = Math.sin(t * 1.1) * 0.08 + (hovered ? 0.06 : 0);
    torsoPivot.position.y = 0.80 + Math.sin(t * 2.2) * 0.014;

    const blinkCycle = t % 3.8;
    const isBlinking = blinkCycle > 3.66;
    const lidScale = isBlinking ? 1.55 : 0.35;
    for (let i = 0; i < eyelids.length; i++) {
      eyelids[i].scale.y = lidScale;
    }

    brassMat.emissive.setHex(hovered ? 0x6b471a : 0x000000);
    brassMat.emissiveIntensity = hovered ? 0.45 : 0;
  };

  return { group: root, animate };
}

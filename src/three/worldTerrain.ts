import * as THREE from 'three';

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function ridgedFbm(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amp = 0.52;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const n = 1.0 - Math.abs(noise2(x * freq, y * freq) * 2.0 - 1.0);
    value += amp * n * n;
    freq *= 2.15;
    amp *= 0.48;
  }
  return value;
}

export interface TerraceClearance {
  x: number;
  y: number;
  z: number;
  radius: number;
}

/**
 * Master winding Sanctuary ascent spline climbing from the Fjord Water Viaduct (z = 42, y = 2.35)
 * across sweeping canyon curves up to Summit Sanctuary (z = -158, y = 24.4).
 */
export function createAscentCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 2.35, 42),
      new THREE.Vector3(-2.6, 2.65, 24),
      new THREE.Vector3(5.8, 4.6, 2),
      new THREE.Vector3(-5.0, 7.4, -22),
      new THREE.Vector3(6.8, 10.5, -46),
      new THREE.Vector3(-5.2, 13.8, -70),
      new THREE.Vector3(6.2, 17.2, -94),
      new THREE.Vector3(-3.8, 20.4, -118),
      new THREE.Vector3(1.4, 23.0, -140),
      new THREE.Vector3(0, 24.4, -158),
    ],
    false,
    'catmullrom',
    0.55,
  );
}

interface PathSample {
  x: number;
  y: number;
  z: number;
}

export interface TerrainBuildResult {
  terrainMesh: THREE.Mesh;
  groundHeight: (x: number, z: number) => number;
  pathDistance: (x: number, z: number) => number;
  foliageGroup: THREE.Group;
  windUniforms: { uTime: { value: number } };
  disposables: { geos: THREE.BufferGeometry[]; mats: THREE.Material[] };
}

/**
 * Generates sculpted multi-octave alpine fjord terrain with a mirror cove opening in the foreground,
 * carved stone plaza clearances (zero deck-terrain clipping), granite micro-grain shader detail,
 * and 100%-grounded pine groves & basalt boulders.
 */
export function buildFjordTerrain(
  curve: THREE.CatmullRomCurve3,
  clearances: TerraceClearance[],
  lowDetail = false,
): TerrainBuildResult {
  const width = 360;
  const depth = 400;
  const segX = lowDetail ? 120 : 220;
  const segZ = lowDetail ? 132 : 240;
  const centerZ = -60;

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const pathSamples: PathSample[] = [];
  for (let i = 0; i <= 260; i++) {
    const p = curve.getPointAt(i / 260);
    pathSamples.push({ x: p.x, y: p.y, z: p.z });
  }

  const nearestPath = (x: number, z: number) => {
    let bestD2 = Infinity;
    let bestY = 0;
    for (let i = 0; i < pathSamples.length; i++) {
      const s = pathSamples[i];
      const dx = x - s.x;
      const dz = z - s.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestY = s.y;
      }
    }
    return { dist: Math.sqrt(bestD2), y: bestY };
  };

  const terrainHeight = (x: number, z: number): number => {
    const { dist, y: pathY } = nearestPath(x, z);

    const ridge = ridgedFbm(x * 0.017 + 4.3, z * 0.015 - 1.7, 5);
    const fine = fbm(x * 0.055 - 1.4, z * 0.052 + 3.1, 3);

    const lateralBand = THREE.MathUtils.smoothstep(Math.abs(x), 12.0, 96.0);
    const northRise = THREE.MathUtils.smoothstep(44 - z, 0, 210);
    const valleyCarve = THREE.MathUtils.smoothstep(Math.abs(x), 4.0, 32.0);

    let h =
      ridge * (14 + northRise * 25 + lateralBand * 24) * (0.45 + 0.55 * valleyCarve) +
      fine * 5.2 -
      5.2 +
      northRise * 12;

    const coveZ = THREE.MathUtils.smoothstep(z, -24, 24);
    const coveSpan = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 16, 62);
    h -= coveZ * coveSpan * 13.5;

    const islandA = Math.exp(-(((x + 24) ** 2) / 145 + ((z - 16) ** 2) / 120)) * 7.8;
    const islandB = Math.exp(-(((x - 26) ** 2) / 160 + ((z - 10) ** 2) / 130)) * 8.4;
    h += islandA + islandB;

    const trailShoulderMask = 1 - THREE.MathUtils.smoothstep(dist, 3.0, 15.0);
    const upperBlend = THREE.MathUtils.smoothstep(z, 28, -4);
    const targetShelfY = pathY - 1.35 - Math.max(0, (dist - 3.0) * 0.2);
    h = THREE.MathUtils.lerp(h, Math.min(h, targetShelfY), trailShoulderMask * 0.85 * upperBlend);

    if (z < -172) {
      const backdrop = THREE.MathUtils.smoothstep(-172 - z, 0, 58);
      h = Math.max(h, 21 + ridge * 32 * backdrop);
    }

    for (let i = 0; i < clearances.length; i++) {
      const c = clearances[i];
      const dx = x - c.x;
      const dz = z - c.z;
      const d = Math.hypot(dx, dz);
      if (d < c.radius * 1.65) {
        const bowl = 1 - THREE.MathUtils.smoothstep(d, c.radius * 0.72, c.radius * 1.65);
        const targetUnder = c.y - 1.1;
        h = THREE.MathUtils.lerp(h, Math.min(h, targetUnder), bowl);
      }
    }

    return h;
  };

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, centerZ);
  geos.push(geo);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, terrainHeight(x, z));
  }

  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  const norm = geo.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const colWetShore  = new THREE.Color(0x24313d);
  const colBasalt    = new THREE.Color(0x212936);
  const colMoss      = new THREE.Color(0x1b3328);
  const colWarmCliff = new THREE.Color(0x3f434e);
  const colAlpenGlow = new THREE.Color(0x6e6a68);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const ny = norm.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const strata = Math.sin(y * 1.65 + noise2(x * 0.09, z * 0.09) * 2.2) * 0.5 + 0.5;

    if (y < 0.7) {
      tmpCol.copy(colWetShore).lerp(colBasalt, strata * 0.45);
    } else if (ny > 0.74 && y < 22) {
      tmpCol.copy(colMoss).lerp(colBasalt, strata * 0.3);
    } else if (y > 20) {
      const peakT = THREE.MathUtils.smoothstep(y, 20, 35);
      tmpCol.copy(colWarmCliff).lerp(colAlpenGlow, peakT * 0.85);
    } else {
      tmpCol.copy(colBasalt).lerp(colWarmCliff, strata * 0.65);
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.06,
  });

  terrainMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vTerrainWorldPos;
         float rockHash(vec2 p) {
           return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
         }
         float rockNoise(vec2 p) {
           vec2 i = floor(p); vec2 f = fract(p);
           vec2 u = f * f * (3.0 - 2.0 * f);
           return mix(mix(rockHash(i), rockHash(i + vec2(1.0, 0.0)), u.x),
                      mix(rockHash(i + vec2(0.0, 1.0)), rockHash(i + vec2(1.0, 1.0)), u.x), u.y);
         }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float micro = rockNoise(vTerrainWorldPos.xz * 1.4) * 0.55 + rockNoise(vTerrainWorldPos.xz * 4.8) * 0.45;
         float strataBand = sin(vTerrainWorldPos.y * 3.8 + micro * 3.2) * 0.5 + 0.5;
         diffuseColor.rgb *= mix(0.76, 1.24, micro * 0.72 + strataBand * 0.28);
         float wetMask = 1.0 - smoothstep(-0.3, 0.85, vTerrainWorldPos.y);
         diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.78, wetMask * 0.65);`,
      );
  };
  mats.push(terrainMat);

  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;

  const pathDistance = (x: number, z: number) => nearestPath(x, z).dist;

  const foliageGroup = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(0.09, 0.19, 1.7, 6);
  trunkGeo.translate(0, 0.85, 0);
  geos.push(trunkGeo);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x382822, roughness: 0.94 });
  mats.push(trunkMat);

  const pineGeo = buildLayeredPineGeometry();
  geos.push(pineGeo);
  const windUniforms = { uTime: { value: 0 } };
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.03,
  });
  pineMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         #ifdef USE_INSTANCING
           vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
           float treePhase = instOrigin.x * 0.21 + instOrigin.z * 0.17;
         #else
           float treePhase = 0.0;
         #endif
         float heightFactor = pow(clamp((transformed.y - 0.8) / 4.4, 0.0, 1.0), 1.45);
         float gust = sin(uTime * 1.15 + treePhase) * 0.095 + cos(uTime * 2.15 + treePhase * 1.7) * 0.032;
         float crossGust = cos(uTime * 0.88 + treePhase * 0.9) * 0.055;
         transformed.x += gust * heightFactor;
         transformed.z += crossGust * heightFactor;`,
      );
  };
  mats.push(pineMat);

  const rockGeo = new THREE.IcosahedronGeometry(1, 2);
  const rPos = rockGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const vx = rPos.getX(i);
    const vy = rPos.getY(i);
    const vz = rPos.getZ(i);
    const n = 0.78 + noise2(vx * 2.1 + vz * 1.7, vy * 3.1) * 0.36;
    rPos.setXYZ(i, vx * n, vy * (n * 0.68), vz * n);
  }
  rockGeo.computeVertexNormals();
  geos.push(rockGeo);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.08,
  });
  mats.push(rockMat);

  const isClearOfStructures = (x: number, z: number, minPathDist: number) => {
    if (pathDistance(x, z) < minPathDist) return false;
    for (let i = 0; i < clearances.length; i++) {
      const c = clearances[i];
      if (Math.hypot(x - c.x, z - c.z) < c.radius + 1.8) return false;
    }
    return true;
  };

  interface Placement {
    x: number;
    y: number;
    z: number;
    s: number;
    ry: number;
    tint: THREE.Color;
  }

  const treeSpots: Placement[] = [];
  const rockSpots: Placement[] = [];
  const maxTrees = lowDetail ? 140 : 230;
  const maxRocks = lowDetail ? 80 : 130;

  for (let i = 0; i < 820 && treeSpots.length < maxTrees; i++) {
    const px = (hash2(i * 1.13, 4.7) - 0.5) * 185;
    const pz = 34 - hash2(i * 2.41, 9.2) * 212;
    if (!isClearOfStructures(px, pz, 8.2)) continue;

    const py = terrainHeight(px, pz);
    if (py < 1.1 || py > 23.8) continue;

    const hN = terrainHeight(px, pz + 1.4);
    const hS = terrainHeight(px, pz - 1.4);
    const hE = terrainHeight(px + 1.4, pz);
    const hW = terrainHeight(px - 1.4, pz);
    const minN = Math.min(py, hN, hS, hE, hW);
    const maxN = Math.max(py, hN, hS, hE, hW);
    if (maxN - minN > 1.8) continue;

    const shade = 0.72 + hash2(i, 19.3) * 0.5;
    const tint = new THREE.Color(0x1b372c)
      .lerp(new THREE.Color(0x284738), hash2(i, 7.1))
      .multiplyScalar(shade);

    treeSpots.push({
      x: px,
      y: minN - 0.1,
      z: pz,
      s: 0.72 + hash2(i * 0.7, 33.1) * 1.05,
      ry: hash2(i, 71.2) * Math.PI * 2,
      tint,
    });
  }

  for (let i = 0; i < 650 && rockSpots.length < maxRocks; i++) {
    const rx = (hash2(i * 3.17, 1.9) - 0.5) * 165;
    const rz = 46 - hash2(i * 1.91, 6.3) * 218;
    if (!isClearOfStructures(rx, rz, 6.5)) continue;

    const ry = terrainHeight(rx, rz);
    if (ry < -0.6 || ry > 24.5) continue;

    const s = 0.65 + hash2(i * 2.3, 44.8) * 1.65;
    const hN = terrainHeight(rx, rz + s * 0.75);
    const hS = terrainHeight(rx, rz - s * 0.75);
    const hE = terrainHeight(rx + s * 0.75, rz);
    const hW = terrainHeight(rx - s * 0.75, rz);
    const minN = Math.min(ry, hN, hS, hE, hW);
    const maxN = Math.max(ry, hN, hS, hE, hW);
    if (maxN - minN > s * 1.15) continue;

    const shade = 0.7 + hash2(i, 11.4) * 0.48;
    const tint = new THREE.Color(0x252d39).multiplyScalar(shade);
    rockSpots.push({
      x: rx,
      y: minN - s * 0.18,
      z: rz,
      s,
      ry: hash2(i, 52.1) * Math.PI * 2,
      tint,
    });
  }

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const pineInst = new THREE.InstancedMesh(pineGeo, pineMat, treeSpots.length);
  trunkInst.castShadow = true;
  pineInst.castShadow = true;
  pineInst.receiveShadow = true;

  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockSpots.length);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  treeSpots.forEach((t, idx) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set(0, t.ry, 0);
    dummy.scale.setScalar(t.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    pineInst.setMatrixAt(idx, dummy.matrix);
    pineInst.setColorAt(idx, t.tint);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  pineInst.instanceMatrix.needsUpdate = true;
  if (pineInst.instanceColor) pineInst.instanceColor.needsUpdate = true;

  rockSpots.forEach((r, idx) => {
    dummy.position.set(r.x, r.y, r.z);
    dummy.rotation.set((idx % 3) * 0.25, r.ry, (idx % 5) * 0.18);
    dummy.scale.set(r.s * 1.15, r.s * 0.72, r.s);
    dummy.updateMatrix();
    rockInst.setMatrixAt(idx, dummy.matrix);
    rockInst.setColorAt(idx, r.tint);
  });
  rockInst.instanceMatrix.needsUpdate = true;
  if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;

  foliageGroup.add(trunkInst, pineInst, rockInst);

  return {
    terrainMesh,
    groundHeight: terrainHeight,
    pathDistance,
    foliageGroup,
    windUniforms,
    disposables: { geos, mats },
  };
}

function buildLayeredPineGeometry(): THREE.BufferGeometry {
  // 6 organic bough clusters with irregular notched needle silhouettes & vertical ambient occlusion
  const tiers = [
    { r: 1.32, h: 1.85, y: 1.75, segs: 12, ao: 0.52 },
    { r: 1.12, h: 1.72, y: 2.55, segs: 12, ao: 0.64 },
    { r: 0.92, h: 1.56, y: 3.30, segs: 10, ao: 0.76 },
    { r: 0.72, h: 1.38, y: 3.98, segs: 10, ao: 0.86 },
    { r: 0.50, h: 1.15, y: 4.58, segs: 9, ao: 0.94 },
    { r: 0.30, h: 0.92, y: 5.08, segs: 8, ao: 1.0 },
  ];

  const nonIndexedParts: THREE.BufferGeometry[] = tiers.map((tier, idx) => {
    const c = new THREE.ConeGeometry(tier.r, tier.h, tier.segs, 2);
    const pAttr = c.attributes.position;
    const cols = new Float32Array(pAttr.count * 3);

    for (let i = 0; i < pAttr.count; i++) {
      let x = pAttr.getX(i);
      let y = pAttr.getY(i);
      let z = pAttr.getZ(i);
      const rad = Math.hypot(x, z);
      if (rad > 0.05) {
        const ang = Math.atan2(z, x);
        const boughPinch = 0.82 + 0.24 * Math.sin(ang * 5.0 + idx * 1.3) + 0.1 * Math.cos(ang * 3.0);
        const drop = (rad / tier.r) * 0.22;
        x *= boughPinch;
        z *= boughPinch;
        y -= drop;
        pAttr.setXYZ(i, x, y, z);
      }
      const normY = THREE.MathUtils.clamp((y + tier.h * 0.5) / tier.h, 0, 1);
      const shade = THREE.MathUtils.lerp(tier.ao * 0.72, tier.ao, normY);
      cols[i * 3] = shade;
      cols[i * 3 + 1] = shade;
      cols[i * 3 + 2] = shade;
    }

    c.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    c.rotateY(idx * 0.62);
    c.translate(0, tier.y, 0);
    c.computeVertexNormals();
    const ni = c.toNonIndexed();
    c.dispose();
    return ni;
  });

  let totalVerts = 0;
  for (const part of nonIndexedParts) totalVerts += part.attributes.position.count;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  let offset = 0;

  for (const part of nonIndexedParts) {
    const p = part.attributes.position.array as Float32Array;
    const n = part.attributes.normal.array as Float32Array;
    const cl = part.attributes.color.array as Float32Array;
    positions.set(p, offset);
    normals.set(n, offset);
    colors.set(cl, offset);
    offset += p.length;
    part.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return merged;
}

function injectGraniteStoneShader(mat: THREE.MeshStandardMaterial, withSlabs: boolean): void {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vCausewayWorld;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vCausewayWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vCausewayWorld;
         float csHash(vec2 p) {
           return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
         }
         float csNoise(vec2 p) {
           vec2 i = floor(p); vec2 f = fract(p);
           vec2 u = f * f * (3.0 - 2.0 * f);
           return mix(mix(csHash(i), csHash(i + vec2(1.0, 0.0)), u.x),
                      mix(csHash(i + vec2(0.0, 1.0)), csHash(i + vec2(1.0, 1.0)), u.x), u.y);
         }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float gFine = csNoise(vCausewayWorld.xz * 3.8) * 0.6 + csNoise(vCausewayWorld.xz * 12.5) * 0.4;
         float gMacro = csNoise(vCausewayWorld.xz * 0.65);
         diffuseColor.rgb *= mix(0.78, 1.22, gFine * 0.65 + gMacro * 0.35);
         ${
           withSlabs
             ? `float slabZ = abs(fract(vCausewayWorld.z * 0.48) - 0.5);
         float seam = 1.0 - smoothstep(0.015, 0.045, slabZ);
         diffuseColor.rgb *= mix(1.0, 0.62, seam * 0.72);`
             : ''
         }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float rPat = csNoise(vCausewayWorld.xz * 1.6);
         roughnessFactor = clamp(roughnessFactor * mix(0.68, 1.24, rPat), 0.25, 0.95);`,
      );
  };
}

export function buildStoneCauseway(
  curve: THREE.CatmullRomCurve3,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[],
  lowDetail = false,
): THREE.Group {
  const group = new THREE.Group();
  const segments = lowDetail ? 130 : 220;
  const maxU = 0.945;
  const halfWidth = 1.85;
  const thickness = 0.55;

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x202633,
    roughness: 0.48,
    metalness: 0.22,
  });
  injectGraniteStoneShader(deckMat, true);

  const curbMat = new THREE.MeshStandardMaterial({
    color: 0x343b4b,
    roughness: 0.46,
    metalness: 0.26,
  });
  injectGraniteStoneShader(curbMat, false);

  const glowRailMat = new THREE.MeshStandardMaterial({
    color: 0xb88652,
    roughness: 0.32,
    metalness: 0.74,
  });
  const pierMat = new THREE.MeshStandardMaterial({
    color: 0x1b2029,
    roughness: 0.72,
    metalness: 0.16,
  });
  mats.push(deckMat, curbMat, glowRailMat, pierMat);

  const up = new THREE.Vector3(0, 1, 0);

  const approachSteps = 12;
  const approachLen = 20;
  const startPt = curve.getPointAt(0);
  const startTan = curve.getTangentAt(0).normalize();
  const totalSteps = approachSteps + segments;

  const samplePathAtStep = (step: number) => {
    if (step < approachSteps) {
      const d = ((approachSteps - step) / approachSteps) * approachLen;
      return {
        p: startPt.clone().addScaledVector(startTan, -d),
        t: startTan,
      };
    }
    const u = ((step - approachSteps) / segments) * maxU;
    return {
      p: curve.getPointAt(u),
      t: curve.getTangentAt(u).normalize(),
    };
  };

  const makeRibbonGeo = (
    offsetY: number,
    widthHalf: number,
    height: number,
    offsetRight = 0,
  ): THREE.BufferGeometry => {
    const pos: number[] = [];
    const norm: number[] = [];
    const idx: number[] = [];

    for (let i = 0; i <= totalSteps; i++) {
      const { p, t } = samplePathAtStep(i);
      const right = new THREE.Vector3().crossVectors(t, up).normalize();
      const center = p.clone().addScaledVector(right, offsetRight);
      center.y += offsetY;

      const lx = center.x - right.x * widthHalf;
      const lz = center.z - right.z * widthHalf;
      const rx = center.x + right.x * widthHalf;
      const rz = center.z + right.z * widthHalf;

      pos.push(
        lx, center.y, lz,
        rx, center.y, rz,
        rx, center.y - height, rz,
        lx, center.y - height, lz,
      );
      norm.push(
        0, 1, 0,
        0, 1, 0,
        right.x, 0, right.z,
        -right.x, 0, -right.z,
      );

      if (i < totalSteps) {
        const a = i * 4;
        const b = (i + 1) * 4;
        idx.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0);
        idx.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
        idx.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3);
        idx.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2);
      }
    }

    // Seal start and end caps so no hollow ribbon interior is ever visible
    const end = totalSteps * 4;
    idx.push(0, 3, 2, 0, 2, 1);
    idx.push(end + 0, end + 1, end + 2, end + 0, end + 2, end + 3);

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    geos.push(g);
    return g;
  };

  const deckMesh = new THREE.Mesh(makeRibbonGeo(0, halfWidth, thickness), deckMat);
  deckMesh.receiveShadow = true;
  deckMesh.castShadow = true;
  group.add(deckMesh);

  [-1, 1].forEach((side) => {
    const curb = new THREE.Mesh(makeRibbonGeo(0.15, 0.21, 0.70, side * (halfWidth - 0.17)), curbMat);
    curb.castShadow = true;
    curb.receiveShadow = true;
    group.add(curb);

    const rail = new THREE.Mesh(
      makeRibbonGeo(0.17, 0.022, 0.036, side * (halfWidth - 0.4)),
      glowRailMat,
    );
    group.add(rail);
  });

  const pierGeo = new THREE.CylinderGeometry(0.42, 0.86, 28, 12);
  const pierCapGeo = new THREE.CylinderGeometry(0.76, 0.46, 1.15, 12);
  geos.push(pierGeo, pierCapGeo);
  const pierCount = 16;
  const pierInst = new THREE.InstancedMesh(pierGeo, pierMat, pierCount);
  const pierCapInst = new THREE.InstancedMesh(pierCapGeo, curbMat, pierCount);
  pierInst.castShadow = true;
  pierInst.receiveShadow = true;
  pierCapInst.castShadow = true;
  pierCapInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pierCount; i++) {
    const u = ((i + 0.35) / pierCount) * maxU;
    const p = curve.getPointAt(u);
    dummy.position.set(p.x, p.y - 14.3, p.z);
    dummy.rotation.set(0, u * 4, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pierInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y - 0.88, p.z);
    dummy.updateMatrix();
    pierCapInst.setMatrixAt(i, dummy.matrix);
  }
  pierInst.instanceMatrix.needsUpdate = true;
  pierCapInst.instanceMatrix.needsUpdate = true;
  group.add(pierInst, pierCapInst);

  // Sculpted Low Alpine Trail Bollard Markers Flanking the Left Stone Curb
  const bollardBodyGeo = new THREE.BoxGeometry(0.18, 0.52, 0.18);
  const bollardLensGeo = new THREE.BoxGeometry(0.12, 0.08, 0.19);
  const bollardLensMat = new THREE.MeshBasicMaterial({ color: 0xf4bd74, toneMapped: false });
  geos.push(bollardBodyGeo, bollardLensGeo);
  mats.push(bollardLensMat);

  const bollardCount = 18;
  const bBodyInst = new THREE.InstancedMesh(bollardBodyGeo, curbMat, bollardCount);
  const bLensInst = new THREE.InstancedMesh(bollardLensGeo, bollardLensMat, bollardCount);
  bBodyInst.castShadow = true;

  for (let i = 0; i < bollardCount; i++) {
    const u = 0.06 + (i / bollardCount) * 0.86;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    const rVec = new THREE.Vector3().crossVectors(t, up).normalize();
    const pos = p.clone().addScaledVector(rVec, -(halfWidth - 0.17));

    dummy.position.set(pos.x, pos.y + 0.36, pos.z);
    dummy.rotation.set(0, Math.atan2(t.x, t.z), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(pos.x, pos.y + 0.48, pos.z);
    dummy.updateMatrix();
    bLensInst.setMatrixAt(i, dummy.matrix);
  }
  bBodyInst.instanceMatrix.needsUpdate = true;
  bLensInst.instanceMatrix.needsUpdate = true;
  group.add(bBodyInst, bLensInst);

  return group;
}

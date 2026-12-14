import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CASE_STUDIES, type CaseStudy } from '../data/portfolio';
import {
  computeAtmospherePalette,
  createAtmosphereSkyMaterial,
  createFjordWaterMaterial,
  createSoftGlowParticlesMaterial,
  getIndianTimelineState,
  type SkyMode,
} from '../three/worldShaders';
import { buildProjectSculpture, type SculptureHandle } from '../three/projectSculptures';
import { buildSummitSanctuary } from '../three/summitSanctuary';
import {
  buildFjordTerrain,
  buildStoneCauseway,
  createAscentCurve,
  type TerraceClearance,
} from '../three/worldTerrain';

export type SanctuaryStopType = 'intro' | 'project' | 'experience' | 'contact';

export interface SanctuaryStop {
  id: string;
  num: string;
  elevation: string;
  label: string;
  subtitle: string;
  type: SanctuaryStopType;
  u: number;
  studyIndex?: number;
}

export const SANCTUARY_STOPS: SanctuaryStop[] = [
  {
    id: 'arrival',
    num: '00',
    elevation: '12m',
    label: 'Base Cove',
    subtitle: 'Logeswar S · Chennai',
    type: 'intro',
    u: 0.02,
  },
  {
    id: 'spacira',
    num: '01',
    elevation: '135m',
    label: 'Spacira',
    subtitle: 'SaaS Platform · Cloudrevel Innovations',
    type: 'project',
    u: 0.165,
    studyIndex: 0,
  },
  {
    id: 'zepto-empty-cart',
    num: '02',
    elevation: '285m',
    label: 'Zepto Empty Cart',
    subtitle: 'Product Case Study · Zero-State Flow',
    type: 'project',
    u: 0.31,
    studyIndex: 1,
  },
  {
    id: 'diverge-ai',
    num: '03',
    elevation: '435m',
    label: 'Diverge AI',
    subtitle: 'AI Product · Gemini 2.5',
    type: 'project',
    u: 0.455,
    studyIndex: 2,
  },
  {
    id: 'mendly',
    num: '04',
    elevation: '585m',
    label: 'Mendly',
    subtitle: 'Service & Web Craft Atelier',
    type: 'project',
    u: 0.6,
    studyIndex: 3,
  },
  {
    id: 'aura',
    num: '05',
    elevation: '725m',
    label: 'Aura Residences',
    subtitle: 'Architectural Hospitality Showcase',
    type: 'project',
    u: 0.745,
    studyIndex: 4,
  },
  {
    id: 'experience',
    num: '06',
    elevation: '805m',
    label: 'Two Years of Craft',
    subtitle: 'Cloudrevel Innovations, Brain Quest & Diggaj Coder',
    type: 'experience',
    u: 0.865,
  },
  {
    id: 'contact',
    num: '07',
    elevation: '860m',
    label: 'Summit Watchfire',
    subtitle: 'Open to UX & Product Designer Roles in Chennai',
    type: 'contact',
    u: 0.968,
  },
];

const EXP_STOP = SANCTUARY_STOPS.find((s) => s.type === 'experience')!;
const CONTACT_STOP = SANCTUARY_STOPS.find((s) => s.type === 'contact')!;

export interface HoverAnchorState {
  stop: SanctuaryStop;
  x: number;
  y: number;
  isHearth: boolean;
}

export interface SanctuaryBridge {
  goToStopIndex: (idx: number) => void;
  stokeWatchfire: () => void;
}

interface SolsticeWorld3DProps {
  ready: boolean;
  modalOpen: boolean;
  skyMode: SkyMode;
  onActiveStopChange: (stop: SanctuaryStop, index: number) => void;
  onHoverStopChange?: (stop: SanctuaryStop | null) => void;
  onHoverAnchorChange?: (anchor: HoverAnchorState | null) => void;
  onFireStoked?: () => void;
  onSelectStudy: (study: CaseStudy) => void;
  onSelectSpecialStop: (type: 'experience' | 'contact') => void;
  bridgeRef: React.MutableRefObject<SanctuaryBridge | null>;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function SolsticeWorld3D({
  ready,
  modalOpen,
  skyMode,
  onActiveStopChange,
  onHoverStopChange,
  onHoverAnchorChange,
  onFireStoked,
  onSelectStudy,
  onSelectSpecialStop,
  bridgeRef,
}: SolsticeWorld3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modalOpenRef = useRef(modalOpen);
  const readyRef = useRef(ready);
  const skyModeRef = useRef<SkyMode>(skyMode);
  const callbacksRef = useRef({
    onActiveStopChange,
    onHoverStopChange,
    onHoverAnchorChange,
    onFireStoked,
    onSelectStudy,
    onSelectSpecialStop,
  });

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    skyModeRef.current = skyMode;
  }, [skyMode]);

  useEffect(() => {
    callbacksRef.current = {
      onActiveStopChange,
      onHoverStopChange,
      onHoverAnchorChange,
      onFireStoked,
      onSelectStudy,
      onSelectSpecialStop,
    };
  }, [
    onActiveStopChange,
    onHoverStopChange,
    onHoverAnchorChange,
    onFireStoked,
    onSelectStudy,
    onSelectSpecialStop,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rect = container.getBoundingClientRect();
    const initW = Math.max(rect.width, 1);
    const initH = Math.max(rect.height, 1);
    const isSmall = initW < 768;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isMobilePerf = isSmall || isCoarsePointer;
    let viewportH = initH;

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color(0x162238);
    const fog = new THREE.FogExp2(0x162238, 0.0052);
    scene.fog = fog;

    const getFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.65) return 60;
      if (aspect < 1.0) return 52;
      if (aspect < 1.35) return 46;
      return 42;
    };
    const camera = new THREE.PerspectiveCamera(getFov(initW, initH), initW / initH, 0.1, 750);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobilePerf ? 1.35 : 2));
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isMobilePerf ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Subtle PBR Studio Reflection Probe for Bronze, Obsidian Stone & Water
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.66;
    pmrem.dispose();

    const trackedGeos: THREE.BufferGeometry[] = [];
    const trackedMats: THREE.Material[] = [];
    const trackedTexs: THREE.Texture[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T) => {
      trackedGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T) => {
      trackedMats.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(tx: T) => {
      trackedTexs.push(tx);
      return tx;
    };

    // 1. Art-Directed Custom GLSL Sky Dome (Crisp Twilight Blue Hour -> Starlit Summit)
    const skyMat = trackMat(createAtmosphereSkyMaterial());
    const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(520, 40, 24)), skyMat);
    scene.add(skyDome);

    // 2. Crisp Sun & Sky Bounce Lighting with Dynamic Shadow Frustum
    const hemiLight = new THREE.HemisphereLight(0x88b4eb, 0x1b2433, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffcf9e, 2.5);
    sunLight.castShadow = true;
    const shadowSize = isMobilePerf ? 1024 : 2048;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 220;
    const d = 48;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.00015;
    sunLight.shadow.normalBias = 0.06;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const rimWarm = new THREE.DirectionalLight(0xff8c48, 0.9);
    rimWarm.position.set(-45, 22, -190);
    scene.add(rimWarm);

    // 3. Winding Spline Path, Terrace Clearances & Sculpted FBM Canyon Terrain
    const ascentCurve = createAscentCurve();
    const getCameraPoseAt = (u: number) => {
      const clampedU = THREE.MathUtils.clamp(u, 0.015, 0.975);
      const pt = ascentCurve.getPointAt(clampedU);
      const t = ascentCurve.getTangentAt(clampedU).normalize();
      const right = new THREE.Vector3().crossVectors(t, WORLD_UP).normalize();

      const isPortrait = camera.aspect < 0.88;
      const apexBlend = THREE.MathUtils.smoothstep(clampedU, 0.86, 0.97);
      const overlookBlend = THREE.MathUtils.smoothstep(clampedU, 0.02, 0.09) * (1 - apexBlend);
      const eyeOffsetRight = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(isPortrait ? 0.0 : -0.35, isPortrait ? 0.85 : 0.72, overlookBlend),
        0.0,
        apexBlend,
      );
      const baseBack = isPortrait
        ? THREE.MathUtils.lerp(9.2, 8.95, overlookBlend)
        : THREE.MathUtils.lerp(8.2, 6.75, overlookBlend);
      const backDist = THREE.MathUtils.lerp(baseBack, isPortrait ? 11.6 : 10.2, apexBlend);
      const eyeHeight = THREE.MathUtils.lerp(
        isPortrait ? THREE.MathUtils.lerp(2.4, 2.25, overlookBlend) : THREE.MathUtils.lerp(2.4, 2.08, overlookBlend),
        isPortrait ? 3.2 : 3.45,
        apexBlend,
      );
      const lookOffsetRight = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(isPortrait ? 0.65 : 1.15, isPortrait ? 2.55 : 2.85, overlookBlend),
        0.0,
        apexBlend,
      );
      const lookAhead = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(isPortrait ? 4.2 : 4.8, isPortrait ? 3.2 : 3.05, overlookBlend),
        4.8,
        apexBlend,
      );

      const eye = pt
        .clone()
        .addScaledVector(t, -backDist)
        .addScaledVector(right, eyeOffsetRight);
      eye.y = pt.y + eyeHeight;

      const lookAt = pt
        .clone()
        .addScaledVector(t, lookAhead)
        .addScaledVector(right, lookOffsetRight);
      lookAt.y = pt.y + THREE.MathUtils.lerp(isPortrait ? 0.65 : 1.72, isPortrait ? 1.45 : 2.25, apexBlend);

      return { eye, lookAt, pt, t, right };
    };

    // Pre-compute plaza positions so terrain cleanly carves bowls beneath all decks
    const clearances: TerraceClearance[] = [];
    const pavPositions: { stop: SanctuaryStop; pavPos: THREE.Vector3; pose: ReturnType<typeof getCameraPoseAt> }[] = [];

    const pavRadius = isSmall ? 2.5 : 3.15;
    const pavOffsetRight = 1.9 + pavRadius;

    SANCTUARY_STOPS.forEach((stop) => {
      if (stop.type !== 'project' || stop.studyIndex === undefined) return;
      const pose = getCameraPoseAt(stop.u);
      const pavPos = pose.pt.clone().addScaledVector(pose.right, pavOffsetRight);
      pavPos.y = pose.pt.y;
      clearances.push({ x: pavPos.x, y: pavPos.y, z: pavPos.z, radius: pavRadius + 1.1 });
      pavPositions.push({ stop, pavPos, pose });
    });

    const chronRadius = isSmall ? 3.4 : 4.1;
    const expPose = getCameraPoseAt(EXP_STOP.u);
    const expPlazaPos = expPose.pt.clone().addScaledVector(expPose.right, 1.9 + chronRadius);
    expPlazaPos.y = expPose.pt.y;
    clearances.push({ x: expPlazaPos.x, y: expPlazaPos.y, z: expPlazaPos.z, radius: chronRadius + 1.2 });

    const summitPos = ascentCurve.getPointAt(1.0);
    clearances.push({ x: summitPos.x, y: summitPos.y, z: summitPos.z, radius: 10.6 });

    const terrain = buildFjordTerrain(ascentCurve, clearances, isMobilePerf);
    scene.add(terrain.terrainMesh);
    scene.add(terrain.foliageGroup);
    trackedGeos.push(...terrain.disposables.geos);
    trackedMats.push(...terrain.disposables.mats);

    const causeway = buildStoneCauseway(ascentCurve, trackedGeos, trackedMats, isMobilePerf);
    scene.add(causeway);

    // 4. Mirror-Deep Fjord Cove Water (y = 0)
    const waterMat = trackMat(createFjordWaterMaterial(fogColor));
    const waterPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(520, 520, 1, 1)), waterMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(0, -0.35, -60);
    scene.add(waterPlane);

    // Shared Architectural Materials with Subtle Slate Micro-Grain
    const applyStoneGrain = (mat: THREE.MeshStandardMaterial) => {
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vArchPos;')
          .replace(
            '#include <worldpos_vertex>',
            '#include <worldpos_vertex>\nvArchPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
             varying vec3 vArchPos;
             float archHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
             float archNoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(archHash(i),archHash(i+vec2(1.,0.)),u.x),mix(archHash(i+vec2(0.,1.)),archHash(i+vec2(1.,1.)),u.x),u.y);}`,
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
             float sg = archNoise(vArchPos.xz * 4.5 + vArchPos.y * 1.4);
             diffuseColor.rgb *= mix(0.84, 1.16, sg);`,
          );
      };
    };

    const travertineMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x38404f, roughness: 0.52, metalness: 0.18 }),
    );
    applyStoneGrain(travertineMat);
    const darkBasaltMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1a1f29, roughness: 0.4, metalness: 0.34 }),
    );
    applyStoneGrain(darkBasaltMat);
    const bronzeGlowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb5824f,
        roughness: 0.34,
        metalness: 0.72,
        emissive: 0xc97b32,
        emissiveIntensity: 0.08,
      }),
    );
    const cedarMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x61412e, roughness: 0.76, metalness: 0.06 }),
    );

    // 5. Deep-Grounded Alpine Stone & Timber Milestone Archways (Zero Floating Pillar Bases)
    const gatePostGeo = trackGeo(new THREE.CylinderGeometry(0.38, 0.56, 17.5, 14));
    const gateFootGeo = trackGeo(new THREE.CylinderGeometry(0.68, 0.85, 1.4, 14));
    const gateBeamGeo = trackGeo(new THREE.BoxGeometry(9.8, 0.72, 1.15));
    const gateRoofGeo = trackGeo(new THREE.BoxGeometry(10.8, 0.28, 1.65));

    const projectStops = SANCTUARY_STOPS.filter((s) => s.type === 'project');
    const gateUs = [0, 1, 3]
      .filter((i) => projectStops[i] && projectStops[i + 1])
      .map((i) => (projectStops[i].u + projectStops[i + 1].u) * 0.5);

    gateUs.forEach((u) => {
      const p = ascentCurve.getPointAt(u);
      const t = ascentCurve.getTangentAt(u).normalize();
      const gate = new THREE.Group();
      gate.position.copy(p);
      // Orient horizontally along the trail yaw so pillars remain strictly plumb vertical (+Y up)
      gate.lookAt(p.x + t.x, p.y, p.z + t.z);
      scene.add(gate);

      [-3.75, 3.75].forEach((gx) => {
        // Sinks 7.15m below deck into canyon bedrock so no pillar ever hovers
        const col = new THREE.Mesh(gatePostGeo, darkBasaltMat);
        col.position.set(gx, 1.6, 0);
        col.castShadow = true;
        col.receiveShadow = true;
        gate.add(col);

        const collar = new THREE.Mesh(gateFootGeo, travertineMat);
        collar.position.set(gx, 0.4, 0);
        collar.castShadow = true;
        collar.receiveShadow = true;
        gate.add(collar);

        // Flush-mounted vertical lantern strip recessed cleanly onto inner stone face
        const innerX = gx > 0 ? gx - 0.41 : gx + 0.41;
        const sconce = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.05, 4.2, 0.09)),
          bronzeGlowMat,
        );
        sconce.position.set(innerX, 4.2, 0);
        gate.add(sconce);
      });

      const beam = new THREE.Mesh(gateBeamGeo, cedarMat);
      beam.position.set(0, 10.35, 0);
      beam.castShadow = true;
      beam.receiveShadow = true;
      gate.add(beam);

      const capRoof = new THREE.Mesh(gateRoofGeo, darkBasaltMat);
      capRoof.position.set(0, 10.82, 0);
      capRoof.castShadow = true;
      capRoof.receiveShadow = true;
      gate.add(capRoof);

      const soffitGlow = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(6.8, 0.05, 0.12)),
        bronzeGlowMat,
      );
      soffitGlow.position.set(0, 9.98, 0);
      gate.add(soffitGlow);
    });

    // 6. Topic + Environment Symbolic 3D Sculptural Landmarks (Clear of Causeway Path)
    const clickTargets: THREE.Object3D[] = [];
    const stopAnchorMap = new Map<string, THREE.Vector3>();

    const createChamferedTerraceGeometry = (radius: number, depth = 0.72) => {
      const pts = [
        new THREE.Vector2(0.001, -depth),
        new THREE.Vector2(radius * 0.78, -depth),
        new THREE.Vector2(radius * 0.92, -depth * 0.42),
        new THREE.Vector2(radius * 0.985, -0.09),
        new THREE.Vector2(radius, -0.045),
        new THREE.Vector2(radius - 0.06, 0.0),
        new THREE.Vector2(0.001, 0.0),
      ];
      return trackGeo(new THREE.LatheGeometry(pts, 48));
    };

    const createChamferedPlinthGeometry = (topR: number, botR: number, height: number) => {
      const pts = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(botR, 0),
        new THREE.Vector2(botR - 0.04, height * 0.25),
        new THREE.Vector2(topR + 0.05, height * 0.84),
        new THREE.Vector2(topR - 0.03, height),
        new THREE.Vector2(0.001, height),
      ];
      return trackGeo(new THREE.LatheGeometry(pts, 32));
    };

    const createBeveledBridgeGeometry = (w: number, h: number, d: number) => {
      const shape = new THREE.Shape();
      const hw = w / 2 - 0.05;
      const hh = h / 2 - 0.05;
      shape.moveTo(-hw, -hh);
      shape.lineTo(hw, -hh);
      shape.lineTo(hw, hh);
      shape.lineTo(-hw, hh);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: Math.max(0.1, d - 0.1),
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
      });
      geo.center();
      return trackGeo(geo);
    };

    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 128;
    aoCanvas.height = 128;
    const aoCtx = aoCanvas.getContext('2d');
    if (aoCtx) {
      const grad = aoCtx.createRadialGradient(64, 64, 12, 64, 64, 62);
      grad.addColorStop(0, 'rgba(4, 7, 14, 0.62)');
      grad.addColorStop(0.55, 'rgba(4, 7, 14, 0.26)');
      grad.addColorStop(1, 'rgba(4, 7, 14, 0)');
      aoCtx.fillStyle = grad;
      aoCtx.fillRect(0, 0, 128, 128);
    }
    const contactAoTex = trackTex(new THREE.CanvasTexture(aoCanvas));
    const contactAoMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: contactAoTex,
        transparent: true,
        depthWrite: false,
      }),
    );

    const plazaGeo = createChamferedTerraceGeometry(pavRadius, 0.72);
    const plazaBrassRevealGeo = trackGeo(new THREE.TorusGeometry(pavRadius - 0.03, 0.016, 10, 48));
    const plinthBaseGeo = createChamferedPlinthGeometry(1.76, 2.04, 0.40);
    const bridgeSpurGeo = createBeveledBridgeGeometry(1.85, 0.52, 1.32);

    interface PavilionStage {
      stop: SanctuaryStop;
      sculpture: SculptureHandle;
      galleryWash: THREE.PointLight;
      sculptFill: THREE.PointLight;
    }
    const pavilions: PavilionStage[] = [];

    // Outer Cliffside Overlook Guardrail (Strictly Opposite Causeway Approach)
    const railRadius = pavRadius - 0.16;
    const railArcStart = Math.PI + 0.08;
    const railArcSpan = Math.PI - 0.16;
    const guardPostGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.95, 10));
    const guardRailGeo = trackGeo(new THREE.TorusGeometry(railRadius, 0.024, 10, 32, railArcSpan));

    pavPositions.forEach(({ stop, pavPos, pose }) => {
      if (stop.studyIndex === undefined) return;
      const study = CASE_STUDIES[stop.studyIndex];
      const { pt, t, eye } = pose;

      const pavilion = new THREE.Group();
      pavilion.position.copy(pavPos);
      const toCam = new THREE.Vector3(eye.x - pavPos.x, 0, eye.z - pavPos.z).normalize();
      const faceYaw = Math.atan2(toCam.x, toCam.z);
      pavilion.rotation.y = faceYaw;
      pavilion.updateMatrixWorld(true);
      scene.add(pavilion);

      // Chamfered Basalt Overlook Terrace + Brushed Brass Shadow-Gap Reveal
      const plaza = new THREE.Mesh(plazaGeo, darkBasaltMat);
      plaza.position.y = -0.02;
      plaza.receiveShadow = true;
      plaza.castShadow = true;
      pavilion.add(plaza);

      const plazaReveal = new THREE.Mesh(plazaBrassRevealGeo, bronzeGlowMat);
      plazaReveal.rotation.x = Math.PI / 2;
      plazaReveal.position.y = -0.065;
      pavilion.add(plazaReveal);

      // Orient guardrail group so +Z points strictly back to the road spur, keeping entry 100% open
      const localRoadPt = pavilion.worldToLocal(pt.clone());
      const railGroup = new THREE.Group();
      railGroup.rotation.y = Math.atan2(localRoadPt.x, localRoadPt.z);
      pavilion.add(railGroup);

      const backArc = new THREE.Mesh(guardRailGeo, travertineMat);
      backArc.rotation.x = Math.PI / 2;
      backArc.rotation.z = railArcStart;
      backArc.position.y = 0.82;
      railGroup.add(backArc);

      const lowerArc = new THREE.Mesh(guardRailGeo, cedarMat);
      lowerArc.rotation.x = Math.PI / 2;
      lowerArc.rotation.z = railArcStart;
      lowerArc.position.y = 0.45;
      railGroup.add(lowerArc);

      for (let g = 0; g < 6; g++) {
        const ang = railArcStart + (g / 5) * railArcSpan;
        const post = new THREE.Mesh(guardPostGeo, darkBasaltMat);
        post.position.set(Math.cos(ang) * railRadius, 0.42, Math.sin(ang) * railRadius);
        post.castShadow = true;
        railGroup.add(post);
      }

      const deckSupport = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.15, 2.05, 28, 12)),
        travertineMat,
      );
      deckSupport.position.y = -14.35;
      deckSupport.castShadow = true;
      pavilion.add(deckSupport);

      // Soft Contact AO Shadow Ring Beneath Plinth
      const plinthAo = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.5, 4.5)), contactAoMat);
      plinthAo.rotation.x = -Math.PI / 2;
      plinthAo.position.y = -0.012;
      pavilion.add(plinthAo);

      const plinth = new THREE.Mesh(plinthBaseGeo, travertineMat);
      plinth.position.y = -0.02;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      pavilion.add(plinth);

      // Soft Warm Gallery Key + Cool Skylight Fill Catching the 3D Sculpture Silhouettes
      const galleryWash = new THREE.PointLight(0xffe1b8, 2.45, 14, 1.5);
      galleryWash.position.set(-0.4, 3.85, 2.1);
      pavilion.add(galleryWash);

      const sculptFill = new THREE.PointLight(0x9fc2ff, 0.95, 11, 1.6);
      sculptFill.position.set(1.6, 2.8, -1.6);
      pavilion.add(sculptFill);

      const sculpt = buildProjectSculpture(study.id, trackGeo, trackMat);
      sculpt.group.position.set(0, 0.37, 0);
      sculpt.group.scale.setScalar(1.24);
      pavilion.add(sculpt.group);

      // Store projected 3D landmark tooltip anchor slightly above sculpture crown
      stopAnchorMap.set(stop.id, new THREE.Vector3(pavPos.x, pavPos.y + 4.2, pavPos.z));

      // Make the entire pavilion element (sculpture, plinth, terrace deck, railing) clickable
      pavilion.traverse((child) => {
        if ((child as THREE.Mesh).isMesh && child !== plinthAo) {
          child.userData = { stop, studyIndex: stop.studyIndex };
          clickTargets.push(child);
        }
      });

      pavilions.push({
        stop,
        sculpture: sculpt,
        galleryWash,
        sculptFill,
      });

      // Beveled stone bridge threshold connecting causeway cleanly to overlook deck
      const spur = new THREE.Mesh(bridgeSpurGeo, darkBasaltMat);
      spur.position.copy(pt).addScaledVector(pose.right, 2.38);
      spur.position.y = pt.y - 0.28;
      spur.lookAt(pavPos.x, pt.y - 0.28, pavPos.z);
      spur.receiveShadow = true;
      spur.castShadow = true;
      scene.add(spur);
      void t;
    });

    // 7. Stop 07: Chronicle Amphitheater Monolith Terrace (Two Years of Craft)
    const chronicleGroup = new THREE.Group();
    chronicleGroup.position.copy(expPlazaPos);
    chronicleGroup.lookAt(expPose.eye.x, expPlazaPos.y, expPose.eye.z);
    scene.add(chronicleGroup);

    const chronDeck = new THREE.Mesh(
      createChamferedTerraceGeometry(chronRadius, 0.78),
      darkBasaltMat,
    );
    chronDeck.position.y = -0.02;
    chronDeck.receiveShadow = true;
    chronDeck.castShadow = true;
    chronicleGroup.add(chronDeck);

    const chronReveal = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(chronRadius - 0.03, 0.018, 10, 56)),
      bronzeGlowMat,
    );
    chronReveal.rotation.x = Math.PI / 2;
    chronReveal.position.y = -0.068;
    chronicleGroup.add(chronReveal);

    const chronSpur = new THREE.Mesh(
      createBeveledBridgeGeometry(2.1, 0.52, 1.32),
      darkBasaltMat,
    );
    chronSpur.position.copy(expPose.pt).addScaledVector(expPose.right, 2.38);
    chronSpur.position.y = expPose.pt.y - 0.28;
    chronSpur.lookAt(expPlazaPos.x, expPose.pt.y - 0.28, expPlazaPos.z);
    chronSpur.receiveShadow = true;
    chronSpur.castShadow = true;
    scene.add(chronSpur);

    const chronSupport = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.15, 3.3, 26, 16)),
      travertineMat,
    );
    chronSupport.position.y = -13.45;
    chronSupport.castShadow = true;
    chronicleGroup.add(chronSupport);

    const chronTrim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(chronRadius - 0.11, 0.024, 10, 56)),
      cedarMat,
    );
    chronTrim.rotation.x = Math.PI / 2;
    chronTrim.position.y = -0.005;
    chronicleGroup.add(chronTrim);

    // Three Centered Chamfered Octagonal Architectural Milestone Stelae (Diggaj Coder, Brain Quest, Cloudrevel Innovations)
    const steleWarmMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf6c27b, toneMapped: false }));
    [-1.15, 0.0, 1.15].forEach((ox, idx) => {
      const h = 2.65 + idx * 0.85;
      const oz = -0.35 + Math.abs(ox) * 0.28;

      const steleAo = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.25, 1.25)), contactAoMat);
      steleAo.rotation.x = -Math.PI / 2;
      steleAo.position.set(ox, -0.01, oz);
      chronicleGroup.add(steleAo);

      const basePlinth = new THREE.Mesh(
        createChamferedPlinthGeometry(0.40, 0.48, 0.2),
        darkBasaltMat,
      );
      basePlinth.position.set(ox, -0.02, oz);
      basePlinth.castShadow = true;
      basePlinth.receiveShadow = true;
      chronicleGroup.add(basePlinth);

      const shaft = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.26, 0.34, h, 8)),
        travertineMat,
      );
      shaft.position.set(ox, 0.18 + h / 2, oz);
      shaft.rotation.y = Math.PI / 8;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      chronicleGroup.add(shaft);

      // Subtle vertical warm brass light reveal on front facet
      const inlay = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.036, h * 0.64, 0.026)),
        steleWarmMat,
      );
      inlay.position.set(ox, 0.26 + h * 0.46, oz + 0.285);
      chronicleGroup.add(inlay);

      const brassCollar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28, 0.27, 0.06, 8)),
        bronzeGlowMat,
      );
      brassCollar.rotation.y = Math.PI / 8;
      brassCollar.position.set(ox, 0.18 + h + 0.02, oz);
      chronicleGroup.add(brassCollar);

      const timberCap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.22, 0.29, 0.14, 8)),
        cedarMat,
      );
      timberCap.rotation.y = Math.PI / 8;
      timberCap.position.set(ox, 0.18 + h + 0.11, oz);
      chronicleGroup.add(timberCap);
    });

    // Subtle inlaid brushed-brass arc anchoring the three stelae
    const chronCompassRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.15, 0.018, 8, 48)),
      bronzeGlowMat,
    );
    chronCompassRing.rotation.x = Math.PI / 2;
    chronCompassRing.position.set(0, -0.005, 0.1);
    chronicleGroup.add(chronCompassRing);

    stopAnchorMap.set(EXP_STOP.id, new THREE.Vector3(expPlazaPos.x, expPlazaPos.y + 4.35, expPlazaPos.z));

    // Make the entire Experience stop element (terrace deck and milestone stelae) clickable
    chronicleGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && (child as THREE.Mesh).material !== contactAoMat) {
        child.userData = { stop: EXP_STOP };
        clickTargets.push(child);
      }
    });

    // Warm key fill & cool silhouette rim illuminating the architectural stelae
    const chronicleFill = new THREE.PointLight(0xffe1bc, 2.85, 12, 1.45);
    chronicleFill.position.set(-0.6, 3.1, 3.4);
    chronicleGroup.add(chronicleFill);

    const chronicleRim = new THREE.PointLight(0x9fc2ff, 1.8, 11, 1.55);
    chronicleRim.position.set(1.8, 3.4, -2.2);
    chronicleGroup.add(chronicleRim);

    // 8. Stop 08: Alpine Summit Sanctuary (Mirror Pool, Double-Tier Pavilion, Swaying Lanterns, Kettle & Watchfire)
    const summitSanctuary = buildSummitSanctuary(trackGeo, trackMat);
    summitSanctuary.group.position.copy(summitPos);
    scene.add(summitSanctuary.group);
    stopAnchorMap.set(CONTACT_STOP.id, new THREE.Vector3(summitPos.x, summitPos.y + 4.6, summitPos.z - 1.5));

    const hearthSet = new Set(summitSanctuary.hearthTargets);
    summitSanctuary.group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData = {
          stop: CONTACT_STOP,
          isHearth: hearthSet.has(child),
        };
        clickTargets.push(child);
      }
    });

    // 9. Living Canyon Atmospheric Particles (Crisp Radial Bokeh Glows + Gliding Birds)
    const emberCount = isMobilePerf ? 110 : 220;
    const emberPos = new Float32Array(emberCount * 3);
    const emberPhase = new Float32Array(emberCount);
    const emberScale = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      const u = i / emberCount;
      const p = ascentCurve.getPointAt(u);
      const jitterX = (Math.sin(i * 7.3) + Math.cos(i * 3.1)) * 9.5;
      const jitterY = 0.8 + ((i * 19) % 13) * 0.48;
      const jitterZ = (Math.cos(i * 5.7) - 0.5) * 8.0;
      emberPos[i * 3] = p.x + jitterX;
      emberPos[i * 3 + 1] = p.y + jitterY;
      emberPos[i * 3 + 2] = p.z + jitterZ;
      emberPhase[i] = i * 0.83;
      emberScale[i] = 28 + (i % 5) * 10;
    }
    const emberGeo = trackGeo(new THREE.BufferGeometry());
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    emberGeo.setAttribute('aPhase', new THREE.BufferAttribute(emberPhase, 1));
    emberGeo.setAttribute('aScale', new THREE.BufferAttribute(emberScale, 1));
    const emberMat = trackMat(createSoftGlowParticlesMaterial(0xffcf88, 1.0, 0.72));
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    // Flock of Gliding Silhouetted Alpine Birds circling above canyon ridges
    interface BirdUnit {
      group: THREE.Group;
      wingL: THREE.Mesh;
      wingR: THREE.Mesh;
      centerX: number;
      centerZ: number;
      alt: number;
      radius: number;
      speed: number;
      phase: number;
    }
    const birds: BirdUnit[] = [];
    const birdMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x0b101b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      }),
    );
    const wingGeo = trackGeo(new THREE.PlaneGeometry(0.45, 0.14));
    wingGeo.translate(0.22, 0, 0);

    for (let i = 0; i < 12; i++) {
      const u = 0.08 + (i / 12) * 0.78;
      const p = ascentCurve.getPointAt(u);
      const bg = new THREE.Group();
      const wingL = new THREE.Mesh(wingGeo, birdMat);
      const wingR = new THREE.Mesh(wingGeo, birdMat);
      wingR.scale.x = -1;
      bg.add(wingL, wingR);
      scene.add(bg);
      birds.push({
        group: bg,
        wingL,
        wingR,
        centerX: p.x + (i % 2 === 0 ? -12 : 12),
        centerZ: p.z,
        alt: p.y + 8 + (i % 4) * 3.2,
        radius: 9 + (i % 3) * 4,
        speed: 0.24 + (i % 4) * 0.05,
        phase: i * 1.4,
      });
    }

    // 10. Scroll, Keyboard, Touch & Hover/Click Spline Navigation
    let targetU = SANCTUARY_STOPS[0].u;
    let smoothedU = targetU;
    let currentU = targetU;
    let touchVelocityU = 0;
    let mouseNX = 0;
    let mouseNY = 0;
    let smoothMX = 0;
    let smoothMY = 0;
    let activeIdx = 0;
    let hoveredStudyIndex: number | null = null;
    let hoveredStopId: string | null = null;
    let hoveredIsHearth = false;
    let lastAnchorKey = '';
    const projVec = new THREE.Vector3();

    const clearHoverState = () => {
      domEl.style.cursor = 'default';
      hoveredStudyIndex = null;
      hoveredIsHearth = false;
      if (hoveredStopId !== null) {
        hoveredStopId = null;
        callbacksRef.current.onHoverStopChange?.(null);
      }
      if (lastAnchorKey !== '') {
        lastAnchorKey = '';
        callbacksRef.current.onHoverAnchorChange?.(null);
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const domEl = renderer.domElement;

    bridgeRef.current = {
      goToStopIndex: (idx: number) => {
        const clamped = Math.max(0, Math.min(SANCTUARY_STOPS.length - 1, idx));
        touchVelocityU = 0;
        targetU = SANCTUARY_STOPS[clamped].u;
        clearHoverState();
      },
      stokeWatchfire: () => {
        summitSanctuary.stokeFire();
      },
    };

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current || !readyRef.current) return;
      e.preventDefault();
      touchVelocityU = 0;
      clearHoverState();
      const rawDelta = e.deltaMode === 1 ? e.deltaY * 26 : e.deltaY;
      const clampedDelta = THREE.MathUtils.clamp(rawDelta, -85, 85);
      targetU = THREE.MathUtils.clamp(targetU + clampedDelta * 0.000125, 0.015, 0.975);
    };

    let touchStartY = 0;
    let lastTouchTime = 0;
    let touchActive = false;
    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current || !readyRef.current || e.touches.length === 0) return;
      touchActive = true;
      touchVelocityU = 0;
      clearHoverState();
      touchStartY = e.touches[0].clientY;
      lastTouchTime = performance.now();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current || !readyRef.current || e.touches.length === 0) return;
      const nowTouch = performance.now();
      const touchY = e.touches[0].clientY;
      const dy = touchStartY - touchY;
      touchStartY = touchY;

      const dtTouch = Math.max((nowTouch - lastTouchTime) * 0.001, 0.004);
      lastTouchTime = nowTouch;

      // Balanced touch scaling: ~1.4-1.5 comfortable swipes advance 1 trail stop cleanly
      const pxToU = Math.max(0.00042, 0.36 / Math.max(viewportH, 520));
      const clampedDy = THREE.MathUtils.clamp(dy, -95, 95);
      const stepU = clampedDy * pxToU;
      targetU = THREE.MathUtils.clamp(targetU + stepU, 0.015, 0.975);

      const instVel = THREE.MathUtils.clamp(stepU / dtTouch, -0.26, 0.26);
      touchVelocityU = touchVelocityU * 0.55 + instVel * 0.45;
    };
    const onTouchEnd = () => {
      touchActive = false;
      if (performance.now() - lastTouchTime > 90) {
        touchVelocityU = 0;
      }
    };

    const nearestStopIndexTo = (uVal: number) => {
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < SANCTUARY_STOPS.length; i++) {
        const d = Math.abs(SANCTUARY_STOPS[i].u - uVal);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current || !readyRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const inInteractiveControl = Boolean(
        target?.closest('button, a, input, textarea, select, [role="button"], [role="tab"]'),
      );
      const lower = e.key.toLowerCase();

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown' || lower === 's') {
        e.preventDefault();
        const curTargetIdx = nearestStopIndexTo(targetU);
        bridgeRef.current?.goToStopIndex(Math.min(SANCTUARY_STOPS.length - 1, curTargetIdx + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp' || lower === 'w') {
        e.preventDefault();
        const curTargetIdx = nearestStopIndexTo(targetU);
        bridgeRef.current?.goToStopIndex(Math.max(0, curTargetIdx - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        bridgeRef.current?.goToStopIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        bridgeRef.current?.goToStopIndex(SANCTUARY_STOPS.length - 1);
      } else if (e.key === 'Enter' && !inInteractiveControl) {
        const cur = SANCTUARY_STOPS[activeIdx];
        if (cur.type === 'project' && cur.studyIndex !== undefined) {
          callbacksRef.current.onSelectStudy(CASE_STUDIES[cur.studyIndex]);
        } else if (cur.type === 'experience' || cur.type === 'contact') {
          callbacksRef.current.onSelectSpecialStop(cur.type);
        }
      }
    };

    const getActiveInteractiveHit = () => {
      if (Math.abs(targetU - currentU) > 0.008) return null;
      const currentStop = SANCTUARY_STOPS[activeIdx];
      if (!currentStop || currentStop.type === 'intro') return null;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      if (hits.length === 0) return null;

      const hit = hits[0];
      const hitStop = (hit.object.userData.stop as SanctuaryStop) ?? null;
      if (!hitStop || hitStop.id !== currentStop.id || hit.distance > 30) return null;
      return {
        stop: hitStop,
        isHearth: Boolean(hit.object.userData.isHearth),
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isCoarsePointer) return;
      const r = domEl.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      pointerNDC.y = -((e.clientY - r.top) / Math.max(r.height, 1)) * 2 + 1;
      mouseNX = pointerNDC.x;
      mouseNY = pointerNDC.y;

      if (!modalOpenRef.current) {
        const hitInfo = getActiveInteractiveHit();
        if (hitInfo) {
          domEl.style.cursor = 'pointer';
          hoveredStudyIndex = hitInfo.stop.studyIndex ?? null;
          hoveredIsHearth = hitInfo.isHearth;
          if (hitInfo.stop.id !== hoveredStopId) {
            hoveredStopId = hitInfo.stop.id;
            callbacksRef.current.onHoverStopChange?.(hitInfo.stop);
          }
        } else {
          clearHoverState();
        }
      }
    };

    const onPointerLeave = () => {
      clearHoverState();
    };

    const onClick = (e: MouseEvent) => {
      if (modalOpenRef.current || !readyRef.current) return;
      const r = domEl.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      pointerNDC.y = -((e.clientY - r.top) / Math.max(r.height, 1)) * 2 + 1;
      const hitInfo = getActiveInteractiveHit();
      if (!hitInfo) return;
      const st = hitInfo.stop;
      if (st.type === 'project' && st.studyIndex !== undefined) {
        callbacksRef.current.onSelectStudy(CASE_STUDIES[st.studyIndex]);
      } else if (st.type === 'experience') {
        callbacksRef.current.onSelectSpecialStop('experience');
      } else if (st.type === 'contact') {
        if (hitInfo.isHearth) {
          summitSanctuary.stokeFire();
          callbacksRef.current.onFireStoked?.();
        } else {
          callbacksRef.current.onSelectSpecialStop('contact');
        }
      }
    };

    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('touchstart', onTouchStart, { passive: true });
    domEl.addEventListener('touchmove', onTouchMove, { passive: true });
    domEl.addEventListener('touchend', onTouchEnd, { passive: true });
    domEl.addEventListener('touchcancel', onTouchEnd, { passive: true });
    domEl.addEventListener('pointermove', onPointerMove, { passive: true });
    domEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    domEl.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      const r = container.getBoundingClientRect();
      const nw = Math.max(r.width, 1);
      const nh = Math.max(r.height, 1);
      viewportH = nh;
      const smallNow = nw < 768 || window.matchMedia('(pointer: coarse)').matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, smallNow ? 1.35 : 2));
      camera.fov = getFov(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const sunDir = new THREE.Vector3();
    const moonDir = new THREE.Vector3();
    const lightDir = new THREE.Vector3();
    let activeSkyMode: SkyMode = skyModeRef.current;
    let targetIst = getIndianTimelineState(new Date(), activeSkyMode);
    let lastIstCheck = performance.now();

    let blendDay = targetIst.dayMix;
    let blendSunset = targetIst.sunsetMix;
    let blendNight = targetIst.nightMix;
    let blendSunElev = targetIst.sunElevationDeg;
    let blendSunAzim = targetIst.sunAzimuthDeg;
    let blendMoonElev = targetIst.moonElevationDeg;
    let blendMoonAzim = targetIst.moonAzimuthDeg;
    let blendLightElev = targetIst.lightElevationDeg;
    let blendLightAzim = targetIst.lightAzimuthDeg;
    const blendFogColor = new THREE.Color(targetIst.fogColor);
    const blendHemiSky = new THREE.Color(targetIst.hemiSky);
    const blendHemiGround = new THREE.Color(targetIst.hemiGround);
    const blendSunLightColor = new THREE.Color(targetIst.sunLightColor);
    const blendRimColor = new THREE.Color(targetIst.rimColor);
    const targetCol = new THREE.Color();

    const skyTrans = {
      active: false,
      elapsed: 0,
      duration: 1.25,
      isSweep: false,
      goingToNight: false,
      fromDay: blendDay,
      fromSunset: blendSunset,
      fromNight: blendNight,
      fromSunElev: blendSunElev,
      fromSunAzim: blendSunAzim,
      fromMoonElev: blendMoonElev,
      fromMoonAzim: blendMoonAzim,
      fromLightElev: blendLightElev,
      fromLightAzim: blendLightAzim,
    };

    let rafId = 0;
    const start = performance.now();
    let prevNow = start;

    const animate = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      if (modalOpenRef.current) {
        prevNow = now;
        rafId = requestAnimationFrame(animate);
        return;
      }

      const dt = Math.min(Math.max((now - prevNow) * 0.001, 0), 0.05);
      prevNow = now;
      const t = (now - start) * 0.001;
      if (prefersReduced) {
        smoothedU = targetU;
        currentU = targetU;
        smoothMX = 0;
        smoothMY = 0;
        touchVelocityU = 0;
      } else {
        if (!touchActive && Math.abs(touchVelocityU) > 0.0005) {
          targetU = THREE.MathUtils.clamp(targetU + touchVelocityU * dt, 0.015, 0.975);
          touchVelocityU *= Math.exp(-8.2 * dt);
          if (targetU <= 0.015 || targetU >= 0.975) touchVelocityU = 0;
        }
        // Dual-stage critically-damped Steadicam smoothing
        const stage1Alpha = 1 - Math.exp(-6.2 * dt);
        const stage2Alpha = 1 - Math.exp(-5.4 * dt);
        const pointerAlpha = 1 - Math.exp(-4.4 * dt);
        smoothedU += (targetU - smoothedU) * stage1Alpha;
        currentU += (smoothedU - currentU) * stage2Alpha;
        smoothMX += (mouseNX - smoothMX) * pointerAlpha;
        smoothMY += (mouseNY - smoothMY) * pointerAlpha;
      }

      if (Math.abs(targetU - currentU) > 0.008 && hoveredStopId !== null) {
        clearHoverState();
      }

      // Poll live Indian Standard Time every 2 seconds, or choreograph immediately on manual Night/Day toggle
      const modeChanged = skyModeRef.current !== activeSkyMode;
      if (modeChanged || now - lastIstCheck > 2000) {
        activeSkyMode = skyModeRef.current;
        targetIst = getIndianTimelineState(new Date(), activeSkyMode);
        lastIstCheck = now;

        if (modeChanged) {
          if (prefersReduced) {
            skyTrans.active = false;
            blendDay = targetIst.dayMix;
            blendSunset = targetIst.sunsetMix;
            blendNight = targetIst.nightMix;
            blendSunElev = targetIst.sunElevationDeg;
            blendSunAzim = targetIst.sunAzimuthDeg;
            blendMoonElev = targetIst.moonElevationDeg;
            blendMoonAzim = targetIst.moonAzimuthDeg;
            blendLightElev = targetIst.lightElevationDeg;
            blendLightAzim = targetIst.lightAzimuthDeg;
          } else {
            const nightDelta = Math.abs(targetIst.nightMix - blendNight);
            skyTrans.active = true;
            skyTrans.elapsed = 0;
            skyTrans.duration = 0.85 + nightDelta * 0.45;
            skyTrans.isSweep = nightDelta > 0.32;
            skyTrans.goingToNight = targetIst.nightMix > blendNight;
            skyTrans.fromDay = blendDay;
            skyTrans.fromSunset = blendSunset;
            skyTrans.fromNight = blendNight;
            skyTrans.fromSunElev = blendSunElev;
            skyTrans.fromSunAzim = blendSunAzim;
            skyTrans.fromMoonElev = blendMoonElev;
            skyTrans.fromMoonAzim = blendMoonAzim;
            skyTrans.fromLightElev = blendLightElev;
            skyTrans.fromLightAzim = blendLightAzim;
          }
        }
      }

      if (skyTrans.active) {
        skyTrans.elapsed = Math.min(skyTrans.duration, skyTrans.elapsed + dt);
        const rawP = skyTrans.elapsed / Math.max(0.001, skyTrans.duration);
        const p = rawP * rawP * rawP * (rawP * (rawP * 6 - 15) + 10);

        blendNight = THREE.MathUtils.lerp(skyTrans.fromNight, targetIst.nightMix, p);

        if (skyTrans.isSweep) {
          const toNight = skyTrans.goingToNight;
          const dayT = toNight ? Math.min(1, p * 1.28) : Math.max(0, (p - 0.14) / 0.86);
          blendDay = THREE.MathUtils.lerp(skyTrans.fromDay, targetIst.dayMix, dayT);

          // Luminous dusk / dawn twilight bloom peaking organically across the horizon
          const bell = Math.sin(Math.PI * Math.pow(rawP, toNight ? 0.92 : 1.08));
          const baseSunset = THREE.MathUtils.lerp(skyTrans.fromSunset, targetIst.sunsetMix, p);
          blendSunset = THREE.MathUtils.clamp(Math.max(baseSunset, Math.pow(bell, 1.15) * 0.92), 0, 1);

          // Choreographed Sun & Moon celestial arcs (Sun dips before Moon rises, or reverse at Dawn)
          const sunT = toNight
            ? THREE.MathUtils.smoothstep(rawP, 0.0, 0.72)
            : THREE.MathUtils.smoothstep(rawP, 0.24, 1.0);
          const moonT = toNight
            ? THREE.MathUtils.smoothstep(rawP, 0.34, 1.0)
            : THREE.MathUtils.smoothstep(rawP, 0.0, 0.66);

          blendSunElev = THREE.MathUtils.lerp(skyTrans.fromSunElev, targetIst.sunElevationDeg, sunT);
          blendSunAzim = THREE.MathUtils.lerp(skyTrans.fromSunAzim, targetIst.sunAzimuthDeg, sunT);
          blendMoonElev = THREE.MathUtils.lerp(skyTrans.fromMoonElev, targetIst.moonElevationDeg, moonT);
          blendMoonAzim = THREE.MathUtils.lerp(skyTrans.fromMoonAzim, targetIst.moonAzimuthDeg, moonT);

          // Lower key shadow angle mid-transition so canyon shadows stretch warmly at twilight
          const lightDip = Math.sin(Math.PI * p) * 11.5;
          blendLightElev = Math.max(
            9,
            THREE.MathUtils.lerp(skyTrans.fromLightElev, targetIst.lightElevationDeg, p) - lightDip,
          );
          blendLightAzim = THREE.MathUtils.lerp(skyTrans.fromLightAzim, targetIst.lightAzimuthDeg, p);
        } else {
          blendDay = THREE.MathUtils.lerp(skyTrans.fromDay, targetIst.dayMix, p);
          blendSunset = THREE.MathUtils.lerp(skyTrans.fromSunset, targetIst.sunsetMix, p);
          blendSunElev = THREE.MathUtils.lerp(skyTrans.fromSunElev, targetIst.sunElevationDeg, p);
          blendSunAzim = THREE.MathUtils.lerp(skyTrans.fromSunAzim, targetIst.sunAzimuthDeg, p);
          blendMoonElev = THREE.MathUtils.lerp(skyTrans.fromMoonElev, targetIst.moonElevationDeg, p);
          blendMoonAzim = THREE.MathUtils.lerp(skyTrans.fromMoonAzim, targetIst.moonAzimuthDeg, p);
          blendLightElev = THREE.MathUtils.lerp(skyTrans.fromLightElev, targetIst.lightElevationDeg, p);
          blendLightAzim = THREE.MathUtils.lerp(skyTrans.fromLightAzim, targetIst.lightAzimuthDeg, p);
        }

        if (rawP >= 1) {
          skyTrans.active = false;
        }
      } else {
        const skyAlpha = prefersReduced ? 1 : 1 - Math.exp(-1.8 * dt);
        blendDay += (targetIst.dayMix - blendDay) * skyAlpha;
        blendSunset += (targetIst.sunsetMix - blendSunset) * skyAlpha;
        blendNight += (targetIst.nightMix - blendNight) * skyAlpha;
        blendSunElev += (targetIst.sunElevationDeg - blendSunElev) * skyAlpha;
        blendSunAzim += (targetIst.sunAzimuthDeg - blendSunAzim) * skyAlpha;
        blendMoonElev += (targetIst.moonElevationDeg - blendMoonElev) * skyAlpha;
        blendMoonAzim += (targetIst.moonAzimuthDeg - blendMoonAzim) * skyAlpha;
        blendLightElev += (targetIst.lightElevationDeg - blendLightElev) * skyAlpha;
        blendLightAzim += (targetIst.lightAzimuthDeg - blendLightAzim) * skyAlpha;
      }

      const livePalette = computeAtmospherePalette(blendDay, blendSunset, blendNight);
      const colorAlpha = prefersReduced || skyTrans.active ? 1 : 1 - Math.exp(-3.0 * dt);
      blendFogColor.lerp(targetCol.setHex(livePalette.fogColor), colorAlpha);
      blendHemiSky.lerp(targetCol.setHex(livePalette.hemiSky), colorAlpha);
      blendHemiGround.lerp(targetCol.setHex(livePalette.hemiGround), colorAlpha);
      blendSunLightColor.lerp(targetCol.setHex(livePalette.sunLightColor), colorAlpha);
      blendRimColor.lerp(targetCol.setHex(livePalette.rimColor), colorAlpha);

      const sunPhi = THREE.MathUtils.degToRad(90 - blendSunElev);
      const sunTheta = THREE.MathUtils.degToRad(blendSunAzim);
      sunDir.setFromSphericalCoords(1, sunPhi, sunTheta).normalize();

      const moonPhi = THREE.MathUtils.degToRad(90 - blendMoonElev);
      const moonTheta = THREE.MathUtils.degToRad(blendMoonAzim);
      moonDir.setFromSphericalCoords(1, moonPhi, moonTheta).normalize();

      const lightPhi = THREE.MathUtils.degToRad(90 - blendLightElev);
      const lightTheta = THREE.MathUtils.degToRad(blendLightAzim);
      lightDir.setFromSphericalCoords(1, lightPhi, lightTheta).normalize();

      skyMat.uniforms.uTime.value = prefersReduced ? 0 : t;
      skyMat.uniforms.uDay.value = blendDay;
      skyMat.uniforms.uSunset.value = blendSunset;
      skyMat.uniforms.uNight.value = blendNight;
      skyMat.uniforms.uSunDir.value.copy(sunDir);
      skyMat.uniforms.uMoonDir.value.copy(moonDir);

      fogColor.copy(blendFogColor);
      fog.color.copy(fogColor);
      fog.density = THREE.MathUtils.lerp(0.0043, 0.0056, blendNight) + blendSunset * 0.0004;
      renderer.toneMappingExposure =
        THREE.MathUtils.lerp(1.04, 1.15, blendNight) + blendSunset * 0.04;

      hemiLight.color.copy(blendHemiSky);
      hemiLight.groundColor.copy(blendHemiGround);
      hemiLight.intensity = livePalette.hemiIntensity;
      sunLight.color.copy(blendSunLightColor);
      sunLight.intensity = livePalette.sunLightIntensity;
      rimWarm.color.copy(blendRimColor);
      rimWarm.intensity = livePalette.rimIntensity;

      // Nocturnal illumination bloom across architectural galleries, bronze reveals, and valley fireflies
      const nightGlow = THREE.MathUtils.clamp(blendNight + blendSunset * 0.35, 0, 1);
      const washIntensity = THREE.MathUtils.lerp(1.1, 3.25, nightGlow);
      const fillIntensity = THREE.MathUtils.lerp(0.65, 1.35, nightGlow);
      for (let i = 0; i < pavilions.length; i++) {
        pavilions[i].galleryWash.intensity = washIntensity;
        pavilions[i].sculptFill.intensity = fillIntensity;
      }
      chronicleFill.intensity = THREE.MathUtils.lerp(1.25, 3.35, nightGlow);
      chronicleRim.intensity = THREE.MathUtils.lerp(0.85, 2.15, nightGlow);
      bronzeGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.04, 0.34, nightGlow);

      waterMat.uniforms.uTime.value = prefersReduced ? 0 : t;
      waterMat.uniforms.uSunDir.value.copy(sunDir);
      waterMat.uniforms.uMoonDir.value.copy(moonDir);
      waterMat.uniforms.uCameraPos.value.copy(camera.position);
      waterMat.uniforms.uDay.value = blendDay;
      waterMat.uniforms.uSunset.value = blendSunset;
      waterMat.uniforms.uNight.value = blendNight;
      waterMat.uniforms.uFogColor.value.copy(fogColor);

      terrain.windUniforms.uTime.value = prefersReduced ? 0 : t;
      emberMat.uniforms.uTime.value = prefersReduced ? 0 : t;
      emberMat.uniforms.uOpacity.value =
        THREE.MathUtils.lerp(0.24, 0.88, blendNight) + blendSunset * 0.14;
      birdMat.opacity = Math.max(0, 1 - THREE.MathUtils.smoothstep(blendNight, 0.25, 0.72));
      summitSanctuary.animate(
        t,
        dt,
        prefersReduced,
        hoveredStopId === CONTACT_STOP.id,
        nightGlow,
      );

      // Nearest Stop Detection for HUD Sync
      let nearestIdx = 0;
      let nearestDist = Infinity;
      for (let i = 0; i < SANCTUARY_STOPS.length; i++) {
        const distU = Math.abs(SANCTUARY_STOPS[i].u - currentU);
        if (distU < nearestDist) {
          nearestDist = distU;
          nearestIdx = i;
        }
      }
      if (nearestIdx !== activeIdx) {
        activeIdx = nearestIdx;
        clearHoverState();
        callbacksRef.current.onActiveStopChange(SANCTUARY_STOPS[activeIdx], activeIdx);
      }

      // Smooth Spline Camera Pose + Subtle Parallax Framing
      const pose = getCameraPoseAt(currentU);
      const breath = prefersReduced ? 0 : Math.sin(t * 0.5) * 0.036;
      camera.position.set(
        pose.eye.x + smoothMX * 0.52,
        pose.eye.y + smoothMY * 0.24 + breath,
        pose.eye.z,
      );
      camera.lookAt(
        pose.lookAt.x + smoothMX * 0.72,
        pose.lookAt.y + smoothMY * 0.18,
        pose.lookAt.z,
      );

      // Project hovered 3D landmark anchor into viewport space so prompt attaches cleanly to the 3D landmark
      if (hoveredStopId !== null && !modalOpenRef.current) {
        const currentStop = SANCTUARY_STOPS[activeIdx];
        const worldAnchor = currentStop ? stopAnchorMap.get(currentStop.id) : undefined;
        if (currentStop && worldAnchor && currentStop.id === hoveredStopId) {
          projVec.copy(worldAnchor).project(camera);
          if (projVec.z < 1) {
            const viewW = domEl.clientWidth || initW;
            const viewH = domEl.clientHeight || initH;
            const rawX = (projVec.x * 0.5 + 0.5) * viewW;
            const rawY = (-projVec.y * 0.5 + 0.5) * viewH;
            const x = Math.round(THREE.MathUtils.clamp(rawX, 120, Math.max(140, viewW - 120)));
            const y = Math.round(THREE.MathUtils.clamp(rawY, 84, Math.max(120, viewH - 160)));
            const nextKey = `${currentStop.id}:${hoveredIsHearth ? 1 : 0}:${x}:${y}`;
            if (nextKey !== lastAnchorKey) {
              lastAnchorKey = nextKey;
              callbacksRef.current.onHoverAnchorChange?.({
                stop: currentStop,
                x,
                y,
                isHearth: hoveredIsHearth,
              });
            }
          }
        }
      }

      // Keep sky dome centered on camera & directional shadow frustum riding along with climber
      skyDome.position.copy(camera.position);
      sunLight.target.position.copy(pose.pt);
      sunLight.position.copy(pose.pt).addScaledVector(lightDir, 76);
      sunLight.target.updateMatrixWorld();

      // Gentle Environmental Kinetic Motion on 3D Sculptures
      for (let i = 0; i < pavilions.length; i++) {
        const pv = pavilions[i];
        const isHovered = hoveredStudyIndex === pv.stop.studyIndex;
        pv.sculpture.animate(t, prefersReduced, isHovered);
      }

      // Gliding Canyon Birds along Ridge Sky (gracefully tuck away once night settles)
      const birdsVisible = birdMat.opacity > 0.02;
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        b.group.visible = birdsVisible;
        if (!prefersReduced && birdsVisible) {
          const ang = t * b.speed + b.phase;
          const bx = b.centerX + Math.cos(ang) * b.radius;
          const bz = b.centerZ + Math.sin(ang) * (b.radius * 0.75);
          b.group.position.set(bx, b.alt + Math.sin(ang * 2) * 0.8, bz);
          b.group.rotation.y = -ang;
          const flap = Math.sin(t * 6.5 + b.phase) * 0.48;
          b.wingL.rotation.z = flap;
          b.wingR.rotation.z = -flap;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      domEl.removeEventListener('wheel', onWheel);
      domEl.removeEventListener('touchstart', onTouchStart);
      domEl.removeEventListener('touchmove', onTouchMove);
      domEl.removeEventListener('touchend', onTouchEnd);
      domEl.removeEventListener('touchcancel', onTouchEnd);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);

      if (domEl.parentNode === container) container.removeChild(domEl);
      trackedGeos.forEach((g) => g.dispose());
      trackedMats.forEach((m) => m.dispose());
      trackedTexs.forEach((tx) => tx.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="region"
      aria-label="Interactive 3D architectural fjord landscape displaying five product design projects"
      className="fixed inset-0 z-0 h-full w-full touch-none"
    />
  );
}

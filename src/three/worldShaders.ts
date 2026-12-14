import * as THREE from 'three';

export type SkyMode = 'auto' | 'night' | 'day';

export interface AtmospherePalette {
  fogColor: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunLightColor: number;
  sunLightIntensity: number;
  rimColor: number;
  rimIntensity: number;
}

const _fogCol = new THREE.Color();
const _dayFog = new THREE.Color(0x6d93ba);
const _sunFog = new THREE.Color(0x3a2438);
const _nightFog = new THREE.Color(0x080f1f);

const _hemiSkyNight = new THREE.Color(0x5278b8);
const _hemiSkyDay = new THREE.Color(0xd2e9ff);
const _hemiSkySun = new THREE.Color(0xf4a97d);
const _hemiSkyTmp = new THREE.Color();

const _hemiGroundNight = new THREE.Color(0x111929);
const _hemiGroundDay = new THREE.Color(0x3a4a3f);
const _hemiGroundTmp = new THREE.Color();

const _sunColNight = new THREE.Color(0xa6c4f5);
const _sunColDay = new THREE.Color(0xfff1d6);
const _sunColSun = new THREE.Color(0xffab6e);
const _sunColTmp = new THREE.Color();

const _rimNight = new THREE.Color(0x6c96db);
const _rimDay = new THREE.Color(0xffcb94);
const _rimSun = new THREE.Color(0xff8442);
const _rimTmp = new THREE.Color();

/**
 * Derives a unified, chromatically-locked fog, hemisphere, key, and rim palette
 * directly from the current blended (dayMix, sunsetMix, nightMix) sky weights.
 */
export function computeAtmospherePalette(
  dayMix: number,
  sunsetMix: number,
  nightMix = 1 - dayMix,
): AtmospherePalette {
  const d = THREE.MathUtils.clamp(dayMix, 0, 1);
  const s = THREE.MathUtils.clamp(sunsetMix, 0, 1);
  const n = THREE.MathUtils.clamp(nightMix, 0, 1);

  _fogCol.copy(_nightFog).lerp(_dayFog, d).lerp(_sunFog, s * 0.86);
  _hemiSkyTmp.copy(_hemiSkyNight).lerp(_hemiSkyDay, d).lerp(_hemiSkySun, s * 0.78);
  _hemiGroundTmp.copy(_hemiGroundNight).lerp(_hemiGroundDay, d);
  _sunColTmp.copy(_sunColNight).lerp(_sunColDay, d).lerp(_sunColSun, s * 0.94);
  _rimTmp.copy(_rimNight).lerp(_rimDay, d).lerp(_rimSun, s * 0.92);

  return {
    fogColor: _fogCol.getHex(),
    hemiSky: _hemiSkyTmp.getHex(),
    hemiGround: _hemiGroundTmp.getHex(),
    hemiIntensity: THREE.MathUtils.lerp(0.86, 1.44, d) + s * 0.28,
    sunLightColor: _sunColTmp.getHex(),
    sunLightIntensity: THREE.MathUtils.lerp(1.52, 2.85, d) + s * 0.52,
    rimColor: _rimTmp.getHex(),
    rimIntensity: THREE.MathUtils.lerp(0.95, 0.56, 1 - n) + s * 0.58,
  };
}

export interface IndianTimelineState {
  hourDecimal: number;
  label: string;
  phaseName: string;
  isNightPrimary: boolean;
  dayMix: number;
  sunsetMix: number;
  nightMix: number;
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  moonElevationDeg: number;
  moonAzimuthDeg: number;
  lightElevationDeg: number;
  lightAzimuthDeg: number;
  fogColor: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunLightColor: number;
  sunLightIntensity: number;
  rimColor: number;
  rimIntensity: number;
}

/**
 * Computes real-time Indian Standard Time (Asia/Kolkata, UTC+05:30), placing either the visible
 * Sun (dawn through golden sunset) or the visible Moon (blue hour twilight through midnight night)
 * cleanly inside the alpine valley sky arc while adapting sky, water, fog, and directional key lighting.
 */
export function getIndianTimelineState(
  date = new Date(),
  mode: SkyMode = 'auto',
): IndianTimelineState {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? '14') % 24;
  const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? '30');

  const h = hh + mm / 60;
  const label = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} IST`;

  let phaseName = 'Moonlight';
  let dayMix = 0;
  let sunsetMix = 0;
  let nightMix = 0;

  // Visible Sun Trajectory: rises East (158 deg) at 05:25 IST, arches cleanly above peaks, sets West (194 deg) by 18:38 IST
  let sunElevationDeg = -10;
  let sunAzimuthDeg = 180;
  if (h >= 5.4 && h <= 18.65) {
    const sunProg = THREE.MathUtils.clamp((h - 5.4) / (18.65 - 5.4), 0, 1);
    sunElevationDeg = -1.0 + Math.pow(Math.sin(sunProg * Math.PI), 0.72) * 17.5;
    sunAzimuthDeg = THREE.MathUtils.lerp(158, 194, sunProg);
  }

  // Visible Moon Trajectory: strictly nocturnal (rises East after sunset ~18:30 IST, sets West ~05:45 IST)
  const moonWrapH = h >= 18.5 ? h - 18.5 : h <= 5.75 ? h + 5.5 : -1;
  let moonElevationDeg = -10;
  let moonAzimuthDeg = 172;
  if (moonWrapH >= 0) {
    const moonSpan = 11.25; // 18:30 IST through midnight to 05:45 IST
    const moonProg = THREE.MathUtils.clamp(moonWrapH / moonSpan, 0, 1);
    moonElevationDeg = -1.2 + Math.pow(Math.sin(moonProg * Math.PI), 0.72) * 16.8;
    moonAzimuthDeg = THREE.MathUtils.lerp(160, 194, moonProg);
  }

  if (mode === 'night') {
    phaseName = 'Night Mode';
    dayMix = 0;
    sunsetMix = 0;
    nightMix = 1;
    sunElevationDeg = -10;
    moonElevationDeg = 12.8;
    moonAzimuthDeg = 176;
  } else if (mode === 'day') {
    phaseName = 'Daylight Sun';
    dayMix = 1;
    sunsetMix = 0;
    nightMix = 0;
    sunElevationDeg = 14.5;
    sunAzimuthDeg = 178;
    moonElevationDeg = -10;
  } else if (h >= 5.25 && h < 7.25) {
    phaseName = 'Sunrise';
    const k = (h - 5.25) / 2.0;
    sunsetMix = Math.sin(k * Math.PI) * 0.92;
    dayMix = THREE.MathUtils.smoothstep(h, 5.7, 7.25);
    nightMix = 1 - THREE.MathUtils.smoothstep(h, 5.25, 6.45);
  } else if (h >= 7.25 && h < 12.0) {
    phaseName = 'Morning Sun';
    dayMix = 1;
  } else if (h >= 12.0 && h < 16.25) {
    phaseName = 'Daylight Sun';
    dayMix = 1;
  } else if (h >= 16.25 && h < 18.35) {
    phaseName = 'Golden Hour';
    const k = (h - 16.25) / 2.1;
    dayMix = 1 - THREE.MathUtils.smoothstep(k, 0.25, 1.0);
    sunsetMix = Math.sin(k * Math.PI * 0.88);
    nightMix = THREE.MathUtils.smoothstep(k, 0.7, 1.0) * 0.45;
  } else if (h >= 18.35 && h < 19.6) {
    phaseName = 'Blue Hour';
    const k = (h - 18.35) / 1.25;
    sunsetMix = (1 - k) * 0.55;
    nightMix = 0.45 + k * 0.55;
  } else {
    phaseName = 'Moonlight';
    nightMix = 1;
  }

  const isNightPrimary = nightMix > 0.55;
  const lightElevationDeg = isNightPrimary
    ? Math.max(moonElevationDeg + 14, 24)
    : Math.max(sunElevationDeg + 18, 22);
  const lightAzimuthDeg = isNightPrimary ? moonAzimuthDeg : sunAzimuthDeg;

  const palette = computeAtmospherePalette(dayMix, sunsetMix, nightMix);

  return {
    hourDecimal: h,
    label,
    phaseName,
    isNightPrimary,
    dayMix,
    sunsetMix,
    nightMix,
    sunElevationDeg,
    sunAzimuthDeg,
    moonElevationDeg,
    moonAzimuthDeg,
    lightElevationDeg,
    lightAzimuthDeg,
    ...palette,
  };
}

/**
 * Custom GLSL atmospheric sky dome with distinct time-accurate Sun and Moon bodies, clouds, and stars.
 */
export function createAtmosphereSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDay: { value: 1 },
      uSunset: { value: 0 },
      uNight: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 0.22, -0.97).normalize() },
      uMoonDir: { value: new THREE.Vector3(0.2, 0.22, -0.95).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorldDir;
      uniform float uTime;
      uniform float uDay;
      uniform float uSunset;
      uniform float uNight;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.345);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p = rot * p * 2.05 + vec2(17.1, 31.7);
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float y = clamp(dir.y, -0.2, 1.0);
        vec3 sunDir = normalize(uSunDir);
        vec3 moonDir = normalize(uMoonDir);
        float sunDot = max(dot(dir, sunDir), 0.0);
        float moonDot = max(dot(dir, moonDir), 0.0);

        // Phase palettes (Velvet Midnight Indigo -> Azure Alpine Day -> Warm Twilight Dusk)
        vec3 zenNight = vec3(0.010, 0.019, 0.052);
        vec3 midNight = vec3(0.032, 0.062, 0.142);
        vec3 horNight = vec3(0.082, 0.125, 0.228);

        vec3 zenDay   = vec3(0.080, 0.255, 0.535);
        vec3 midDay   = vec3(0.225, 0.465, 0.745);
        vec3 horDay   = vec3(0.545, 0.705, 0.855);

        vec3 zenSun   = vec3(0.048, 0.088, 0.205);
        vec3 midSun   = vec3(0.215, 0.245, 0.388);
        vec3 horSun   = vec3(0.735, 0.345, 0.215);

        vec3 zenithCol = mix(zenNight, zenDay, uDay);
        vec3 midCol    = mix(midNight, midDay, uDay);
        vec3 horzCol   = mix(horNight, horDay, uDay);

        zenithCol = mix(zenithCol, zenSun, uSunset);
        midCol    = mix(midCol, midSun, uSunset);
        horzCol   = mix(horzCol, horSun, uSunset);

        float tLow  = smoothstep(-0.02, 0.22, y);
        float tHigh = smoothstep(0.18, 0.78, y);
        vec3 col = mix(horzCol, midCol, tLow);
        col = mix(col, zenithCol, tHigh);

        // Soft warm twilight band near the horizon during Dusk / Dawn transitions
        float horizonBand = exp(-max(y + 0.02, 0.0) * 7.5);
        col += vec3(0.32, 0.14, 0.10) * horizonBand * uSunset * (0.45 + 0.55 * pow(sunDot, 2.0));

        // Visible Sun Disc, Warm Aureole & Sky Scattering (strictly daytime / sunrise / golden sunset)
        float sunAboveHorizon = smoothstep(-0.018, 0.035, sunDir.y);
        float solarStrength = clamp((uDay + uSunset * 1.15) * (1.0 - smoothstep(0.52, 0.92, uNight)), 0.0, 1.0) * sunAboveHorizon;
        vec3 scatterCol = mix(vec3(0.95, 0.84, 0.62), vec3(0.99, 0.50, 0.22), uSunset);
        col += scatterCol * pow(sunDot, 6.0) * 0.30 * solarStrength;
        col += vec3(1.0, 0.89, 0.68) * pow(sunDot, 42.0) * 0.50 * solarStrength;
        float sunDisc = smoothstep(0.99928, 0.99962, sunDot);
        vec3 sunCore = mix(vec3(1.25, 1.18, 0.98), vec3(1.34, 0.94, 0.60), uSunset * 0.72);
        col += sunCore * sunDisc * solarStrength;

        // Visible Full Silver-Pearl Lunar Disc (nocturnal only: emerges gracefully out of blue hour)
        float moonAboveHorizon = smoothstep(-0.015, 0.035, moonDir.y);
        float moonPresence = moonAboveHorizon * smoothstep(0.24, 0.82, uNight);
        if (moonPresence > 0.01) {
          col += vec3(0.36, 0.54, 0.86) * pow(moonDot, 18.0) * 0.36 * moonPresence;
          col += vec3(0.72, 0.82, 1.00) * pow(moonDot, 84.0) * 0.40 * moonPresence;

          float moonMask = smoothstep(0.99944, 0.99958, moonDot);
          if (moonMask > 0.001) {
            vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
            vec3 moonUp    = cross(moonDir, moonRight);
            vec2 localUV   = vec2(dot(dir - moonDir, moonRight), dot(dir - moonDir, moonUp)) / 0.029;
            float r2 = clamp(dot(localUV, localUV), 0.0, 1.0);
            float limb = sqrt(max(1.0 - r2 * 0.38, 0.0));
            float maria = fbm(localUV * 2.2 + vec2(3.1, 7.4));
            vec3 moonSurface = mix(vec3(0.82, 0.87, 0.96), vec3(1.08, 1.07, 1.10), maria * 0.52 + 0.48) * limb;
            col = mix(col, max(col, moonSurface), moonMask * moonPresence);
          }
        }

        // High-altitude sculpted cirrus clouds catching sun or silver moonlight
        if (dir.y > 0.06) {
          vec2 cloudUV = dir.xz / (dir.y + 0.18);
          float swirl = fbm(cloudUV * 0.9 + vec2(uTime * 0.004, -uTime * 0.002));
          float wisps = fbm(cloudUV * 2.1 + vec2(swirl * 1.4, uTime * 0.007));
          float cloudMask = smoothstep(0.56, 0.84, wisps) * smoothstep(0.06, 0.26, dir.y) * smoothstep(0.92, 0.32, dir.y);
          vec3 cloudShadow = mix(vec3(0.045, 0.082, 0.165), vec3(0.42, 0.55, 0.72), uDay);
          vec3 cloudLit = mix(vec3(0.32, 0.42, 0.62), vec3(0.96, 0.97, 0.99), uDay);
          cloudLit = mix(cloudLit, vec3(0.96, 0.56, 0.34), uSunset);
          float cloudLightFactor = max(pow(sunDot, 2.0) * 0.8 * solarStrength, pow(moonDot, 3.0) * 0.72 * moonPresence) + 0.2;
          vec3 cloudCol = mix(cloudShadow, cloudLit, clamp(cloudLightFactor, 0.0, 1.0));
          col = mix(col, cloudCol, cloudMask * mix(0.28, 0.56, clamp(uDay + uSunset * 0.5, 0.0, 1.0)));
        }

        // Pinpoint twinkling stars emerging softly from zenith downward across Dusk & Night
        float zenithStarBias = smoothstep(0.06, 0.45, dir.y);
        float starPhase = smoothstep(0.24, 0.90, uNight + zenithStarBias * 0.12) * (1.0 - smoothstep(0.20, 0.65, uDay));
        if (dir.y > 0.07 && starPhase > 0.02) {
          vec3 p = dir * 165.0;
          vec3 fl = floor(p);
          vec3 fr = fract(p) - 0.5;
          float rnd = hash21(fl.xy + fl.z * 37.0);
          float dist = length(fr);
          float star = smoothstep(0.16, 0.02, dist) * step(0.970, rnd);
          float twinkle = 0.65 + 0.35 * sin(uTime * (1.8 + rnd * 3.0) + rnd * 40.0);
          float starVis = smoothstep(0.07, 0.26, dir.y) * starPhase * (1.0 - smoothstep(0.85, 0.999, moonDot) * 0.7);
          col += vec3(0.92, 0.95, 1.0) * star * twinkle * starVis * 1.05;
        }

        if (dir.y < -0.02) {
          col = mix(col, horzCol * 0.35, smoothstep(-0.02, -0.18, dir.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Physical Schlick-Fresnel Deep Alpine Water Shader reflecting live Sun or Moon specular shimmer.
 */
export function createFjordWaterMaterial(fogColor: THREE.Color): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 0.22, -0.97).normalize() },
      uMoonDir: { value: new THREE.Vector3(0.2, 0.22, -0.95).normalize() },
      uCameraPos: { value: new THREE.Vector3() },
      uDay: { value: 1 },
      uSunset: { value: 0 },
      uNight: { value: 0 },
      uFogColor: { value: fogColor.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      uniform vec3 uCameraPos;
      uniform float uDay;
      uniform float uSunset;
      uniform float uNight;
      uniform vec3 uFogColor;

      float wave(vec2 p, float t) {
        float w = 0.0;
        w += sin(p.x * 0.38 + t * 0.82 + p.y * 0.15) * 0.24;
        w += sin(p.y * 0.56 - t * 1.08 - p.x * 0.21) * 0.17;
        w += sin((p.x + p.y) * 1.25 + t * 1.55) * 0.07;
        w += cos((p.x * 2.2 - p.y * 1.8) - t * 2.15) * 0.035;
        return w;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.09;
        float h0 = wave(p, uTime);
        float hx = wave(p + vec2(eps, 0.0), uTime);
        float hz = wave(p + vec2(0.0, eps), uTime);

        vec3 N = normalize(vec3((h0 - hx) * 0.72, 1.0, (h0 - hz) * 0.72));
        vec3 V = normalize(uCameraPos - vWorldPos);
        vec3 sunDir = normalize(uSunDir);
        vec3 moonDir = normalize(uMoonDir);
        float sunVis = smoothstep(-0.02, 0.06, sunDir.y) * (1.0 - smoothstep(0.45, 0.88, uNight));
        float moonVis = smoothstep(-0.02, 0.06, moonDir.y) * smoothstep(0.24, 0.82, uNight);

        float NdotV = max(dot(N, V), 0.0);
        float fresnel = 0.025 + 0.975 * pow(1.0 - NdotV, 5.0);

        vec3 deepWater = mix(vec3(0.010, 0.036, 0.068), vec3(0.025, 0.145, 0.195), uDay);
        vec3 skyRefl   = mix(vec3(0.075, 0.145, 0.255), vec3(0.285, 0.525, 0.745), uDay);
        vec3 warmBounce = mix(skyRefl, vec3(0.66, 0.34, 0.20), uSunset * 0.85);
        float sunReflAmt = pow(max(dot(reflect(-V, N), sunDir), 0.0), 3.0) * 0.76 * clamp(uDay + uSunset, 0.0, 1.0);
        vec3 reflCol = mix(skyRefl, warmBounce, sunReflAmt);

        vec3 col = mix(deepWater, reflCol, clamp(fresnel * 0.85, 0.04, 0.88));

        // Independent solar sunset copper glint + nocturnal silver lunar shimmer path
        vec3 Hsun = normalize(sunDir + V);
        float sunCrisp = pow(max(dot(N, Hsun), 0.0), 250.0);
        float sunSoft  = pow(max(dot(N, Hsun), 0.0), 32.0);
        vec3 sunGlintCol = mix(vec3(1.15, 0.96, 0.76), vec3(1.28, 0.70, 0.36), uSunset);
        col += sunGlintCol * (sunCrisp * 1.45 + sunSoft * 0.24) * sunVis;

        vec3 Hmoon = normalize(moonDir + V);
        float moonCrisp = pow(max(dot(N, Hmoon), 0.0), 280.0);
        float moonSoft  = pow(max(dot(N, Hmoon), 0.0), 38.0);
        vec3 moonGlintCol = vec3(0.76, 0.88, 1.06);
        col += moonGlintCol * (moonCrisp * 1.38 + moonSoft * 0.20) * moonVis;

        float dist = length(vWorldPos - uCameraPos);
        float fogAmt = smoothstep(85.0, 245.0, dist);
        col = mix(col, uFogColor, fogAmt * 0.82);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createSoftGlowParticlesMaterial(
  colorHex: number,
  size: number,
  opacity: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uSize: { value: size },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aScale;
      uniform float uSize;
      uniform float uTime;
      varying float vPulse;
      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.7 + aPhase) * 0.24;
        pos.x += cos(uTime * 0.45 + aPhase * 1.3) * 0.18;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((uSize * aScale) / max(-mv.z, 1.0), 2.0, 26.0);
        vPulse = 0.55 + 0.45 * sin(uTime * 1.6 + aPhase * 3.1);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vPulse;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float alpha = smoothstep(0.5, 0.04, d);
        alpha = pow(alpha, 1.8) * uOpacity * vPulse;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(uColor * 1.25, alpha);
      }
    `,
  });
}

export function createWatchfireShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uTime * 4.5 + p.y * 2.8) * 0.16 * pow(uv.y, 1.3);
        float swayZ = cos(uTime * 3.7 + p.y * 2.1) * 0.12 * pow(uv.y, 1.3);
        p.x += sway;
        p.z += swayZ;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;

      float hash2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
          mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float x = (vUv.x - 0.5) * 2.0;
        float y = vUv.y;
        float profile = (1.0 - y * 0.88);
        float warp = vnoise(vec2(vUv.x * 4.2, vUv.y * 3.8 - uTime * 3.4));
        float dist = abs(x + (warp - 0.5) * 0.52 * (0.25 + y)) / max(profile, 0.05);
        float body = smoothstep(0.95, 0.08, dist) * smoothstep(0.0, 0.16, y) * smoothstep(1.0, 0.35, y);

        vec3 emberOuter = vec3(0.95, 0.30, 0.08);
        vec3 amberMid   = vec3(1.15, 0.68, 0.22);
        vec3 whiteCore  = vec3(1.45, 1.25, 0.85);

        vec3 col = mix(emberOuter, amberMid, smoothstep(0.15, 0.65, body));
        col = mix(col, whiteCore, smoothstep(0.68, 0.96, body) * (1.0 - y * 0.55));
        float alpha = clamp(body * 1.15, 0.0, 1.0);
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

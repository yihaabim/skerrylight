// Light and colour for each sortie's hour: one painted style (teal sky against orange fire)
// carried through terrain, water, smoke and haze. Colours are hex numbers for three.js.

export const PALETTES = {
  smokeAfternoon: {
    skyTop: 0x2f6f9a, skyMid: 0x7fb3c8, horizon: 0xf0c48a, sun: 0xfff0c8, sunIntensity: 2.4,
    hemiSky: 0xbfdcea, hemiGround: 0x5a4a3a, hemiIntensity: 1.25, fog: 0xc9b79a, fogNear: 1400, fogFar: 9000,
    water: 0x2f8fa8, waterDeep: 0x1c5a78, meadow: 0x9aa552, forest: 0x3f6b3a, rock: 0x8a7d72, scree: 0xb3a796, shore: 0xc4ad7f,
    smoke: 0x8c8794, smokeLit: 0xf09a5a, sunAzimuth: 235, sunElevation: 24, exposure: 1.0,
  },
  goldenHaze: {
    skyTop: 0x2d5e8c, skyMid: 0x9ab7c0, horizon: 0xf6b46e, sun: 0xffd9a0, sunIntensity: 2.6,
    hemiSky: 0xd6d0c0, hemiGround: 0x5c4434, hemiIntensity: 1.15, fog: 0xd8a878, fogNear: 1200, fogFar: 8200,
    water: 0x3a97a8, waterDeep: 0x1f5d74, meadow: 0x9c9a4c, forest: 0x2f5a34, rock: 0x93806e, scree: 0xbba890, shore: 0xcfae78,
    smoke: 0x8a7f88, smokeLit: 0xf5a05a, sunAzimuth: 250, sunElevation: 13, exposure: 1.05,
  },
  duskRed: {
    skyTop: 0x1f3a66, skyMid: 0x6a6f9a, horizon: 0xf08a5a, sun: 0xffb07a, sunIntensity: 2.1,
    hemiSky: 0x9aa4c8, hemiGround: 0x4a3030, hemiIntensity: 1.0, fog: 0xb87a6a, fogNear: 1000, fogFar: 7600,
    water: 0x3a7fa0, waterDeep: 0x1d4466, meadow: 0x8c8a4a, forest: 0x37573a, rock: 0x7d6a6a, scree: 0xa08f8a, shore: 0xb9967a,
    smoke: 0x6e6478, smokeLit: 0xff8a4a, sunAzimuth: 262, sunElevation: 6, exposure: 1.1,
  },
  nightLightning: {
    skyTop: 0x0f1d3a, skyMid: 0x2c3c66, horizon: 0x8a5a6a, sun: 0x9fb4ff, sunIntensity: 0.9,
    hemiSky: 0x5a6aa0, hemiGround: 0x3a2222, hemiIntensity: 0.85, fog: 0x3a3450, fogNear: 900, fogFar: 6500,
    water: 0x2a5a8a, waterDeep: 0x14304e, meadow: 0x4e5a3e, forest: 0x25402e, rock: 0x5a5260, scree: 0x7a7080, shore: 0x7a6a62,
    smoke: 0x4a4458, smokeLit: 0xff7a3a, sunAzimuth: 300, sunElevation: 30, exposure: 1.35,
  },
  paleMorning: {
    skyTop: 0x3a7ab0, skyMid: 0xa8cde0, horizon: 0xf2dcb0, sun: 0xfff6dc, sunIntensity: 2.6,
    hemiSky: 0xd8ecf4, hemiGround: 0x6a5a48, hemiIntensity: 1.3, fog: 0xd4cbb4, fogNear: 1600, fogFar: 9800,
    water: 0x3aa0b8, waterDeep: 0x1f6684, meadow: 0xa2ae5c, forest: 0x46743e, rock: 0x948a80, scree: 0xbdb4a4, shore: 0xcab68a,
    smoke: 0x9a96a0, smokeLit: 0xf2a668, sunAzimuth: 120, sunElevation: 28, exposure: 1.0,
  },
};

export const FIRE_GLOW = { r: 1.0, g: 0.36, b: 0.08 };
export const BURNT_GROUND = 0x2c2725;
export const WET_GROUND = 0x2a8496;
export const KNOCKED_GROUND = 0x35504f;

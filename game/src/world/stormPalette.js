// Light and colour for each sortie's weather: slate storm decks, a copper gap of low sun under
// them, cold green-black sea, and the warm lamp light that the whole game is about.
// Colours are hex numbers for three.js.

export const PALETTES = {
  galeDusk: {
    skyTop: 0x22344a, skyMid: 0x5d7486, horizon: 0xf09a52, sun: 0xffbd88, sunIntensity: 2.2,
    hemiSky: 0xa8bccc, hemiGround: 0x3a3a38, hemiIntensity: 1.6, fog: 0x6f7c84, fogNear: 1800, fogFar: 13000,
    sea: 0x23606a, seaDeep: 0x10343e, foam: 0xd6e2e4, grass: 0x5d7448, heath: 0x6f6a4a, rock: 0x4e4c4c, sand: 0xa89a78, seabed: 0x2f6a68,
    cloud: 0x2a3440, cloudLit: 0xc27a52, sunAzimuth: 278, sunElevation: 2.2, exposure: 1.15,
  },
  calmEvening: {
    skyTop: 0x27456e, skyMid: 0x7d98b0, horizon: 0xf2b27a, sun: 0xffd2a0, sunIntensity: 2.2,
    hemiSky: 0xb8cadb, hemiGround: 0x3a3630, hemiIntensity: 1.15, fog: 0x95a2aa, fogNear: 2000, fogFar: 14000,
    sea: 0x2a6474, seaDeep: 0x123a4a, foam: 0xe4eef0, grass: 0x6d8a4e, heath: 0x857a52, rock: 0x5e5a56, sand: 0xbcae88, seabed: 0x3a8078,
    cloud: 0x4a5a6c, cloudLit: 0xe7a070, sunAzimuth: 268, sunElevation: 9, exposure: 1.05,
  },
  nightGale: {
    skyTop: 0x0b1220, skyMid: 0x1f2c3c, horizon: 0x4a4c5c, sun: 0x9fb2d8, sunIntensity: 0.7,
    hemiSky: 0x4a5a78, hemiGround: 0x141418, hemiIntensity: 0.9, fog: 0x2a3340, fogNear: 900, fogFar: 8000,
    sea: 0x14303c, seaDeep: 0x08161e, foam: 0xaabcc4, grass: 0x34442e, heath: 0x3e3c30, rock: 0x333236, sand: 0x6a6252, seabed: 0x1e4446,
    cloud: 0x161e28, cloudLit: 0x5a5a72, sunAzimuth: 40, sunElevation: 30, exposure: 1.45,
  },
  greyMorning: {
    skyTop: 0x4a6278, skyMid: 0x93a6b2, horizon: 0xd8d2c0, sun: 0xf4ecd8, sunIntensity: 1.9,
    hemiSky: 0xc8d4dc, hemiGround: 0x3e3a34, hemiIntensity: 1.25, fog: 0xa8b2b6, fogNear: 1500, fogFar: 10000,
    sea: 0x31616c, seaDeep: 0x173a46, foam: 0xeef2f2, grass: 0x6a8450, heath: 0x7e7656, rock: 0x6a6662, sand: 0xc2b48e, seabed: 0x46867c,
    cloud: 0x6a7884, cloudLit: 0xc8b8a0, sunAzimuth: 110, sunElevation: 16, exposure: 1.0,
  },
};

export const LAMP_WARM = 0xffe2a0;
export const LAMP_BEAM = 0xfff1c8;

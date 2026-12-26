/** Four tiers tuned around an RTX 4070 Laptop (≈1600p). DRS trims the last few milliseconds. */
export const TIERS = [
  { key: 'low', name: '低', scale: .67, portal: .5, refl: .25, fog: .33, shadow: 1024, density: .35, lod: .45, rifts: 1, ao: 0, dof: 0, mb: 0, bloom: 5, streak: 0, shaft: 1, aniso: 2, pixel: 1, def: { SHADOW_TAPS: 1, REFL_TAPS: 3, FOG_STEPS: 10, MARCH_DIST: '180.0', AO_TAPS: 4, DOF_TAPS: 16, PLASMA_STEPS: 6 } },
  { key: 'medium', name: '中', scale: .85, portal: .75, refl: .4, fog: .4, shadow: 2048, density: .65, lod: .75, rifts: 2, ao: .8, dof: 1, mb: 0, bloom: 6, streak: 1, shaft: 1, aniso: 4, pixel: 1, def: { SHADOW_TAPS: 4, REFL_TAPS: 5, FOG_STEPS: 16, MARCH_DIST: '220.0', AO_TAPS: 8, DOF_TAPS: 24, PLASMA_STEPS: 12 } },
  { key: 'high', name: '高', scale: 1, portal: 1, refl: .5, fog: .5, shadow: 3072, density: 1, lod: 1, rifts: 2, ao: 1, dof: 1, mb: 1, bloom: 7, streak: 1, shaft: 1, aniso: 8, pixel: 1.25, def: { SHADOW_TAPS: 8, REFL_TAPS: 7, FOG_STEPS: 24, MARCH_DIST: '240.0', AO_TAPS: 10, DOF_TAPS: 40, PLASMA_STEPS: 18 } },
  { key: 'ultra', name: '极致', scale: 1.15, portal: 1, refl: .75, fog: .5, shadow: 4096, density: 1.6, lod: 1.8, rifts: 3, ao: 1, dof: 1, mb: 1, bloom: 7, streak: 1, shaft: 1, aniso: 16, pixel: 1.5, def: { SHADOW_TAPS: 14, REFL_TAPS: 11, FOG_STEPS: 40, MARCH_DIST: '260.0', AO_TAPS: 16, DOF_TAPS: 64, PLASMA_STEPS: 26 } },
];

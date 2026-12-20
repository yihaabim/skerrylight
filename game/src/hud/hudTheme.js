// HUD palette and type: deep slate glass panels, cream text, warm lamp-yellow for the beam and
// the lights, amber for targets, teal for water, red for danger. The HUD is laid out on a 1280x800 page
// and scaled to the window.

export const DESIGN_W = 1280;
export const DESIGN_H = 800;

export const C = {
  glass: 'rgba(14, 24, 33, 0.80)',
  glassDeep: 'rgba(9, 15, 22, 0.90)',
  edge: 'rgba(243, 233, 210, 0.22)',
  edgeHot: 'rgba(255, 181, 58, 0.85)',
  text: '#f3e9d2',
  dim: '#a9b4b8',
  faint: '#6f7d84',
  amber: '#ffb53a',
  fire: '#ff6a2a',
  red: '#ff4f3a',
  teal: '#45d4e0',
  water: '#4fb8f0',
  green: '#7fe07a',
  yellow: '#f2d23a',
  ink: '#0b1218',
};

export const FONT = '"Barlow Condensed", "Arial Narrow", "Inter", sans-serif';

export function font(size, weight = 600) {
  return `${weight} ${size}px ${FONT}`;
}

// The flight HUD's layout on the 1280x800 page: title and goals left, heading and the Morran
// banner top centre, speed and altitude tapes either side of the aircraft, the Sound chart,
// push-or-divert card and condition right, the instrument panel and radio along the bottom.
import { DESIGN_W, DESIGN_H } from './hudTheme.js';
import { drawTitleBlock } from './titleBlock.js';
import { drawGoalsPanel } from './goalsPanel.js';
import { drawHeadingTape } from './headingTape.js';
import { drawMorranBanner } from './morranBanner.js';
import { drawSpeedTape, drawAltitudeTape } from './flightTapes.js';
import { drawThrottleQuadrant } from './throttleQuadrant.js';
import { drawSoundChart } from './soundChart.js';
import { drawDecisionCard } from './decisionCard.js';
import { drawConditionPanel } from './conditionPanel.js';
import { drawInstrumentPanel } from './instrumentPanel.js';
import { drawRadioPanel } from './radioPanel.js';
import { drawKeyLegend } from './keyLegend.js';
import { drawInfoStrip } from './infoStrip.js';
import { drawWorldMarkers } from './worldMarkers.js';
import { drawPopups } from './feedbackPopups.js';
import { drawRain } from './rainStreaks.js';

/** Scale the HUD canvas so the design page fills the window. */
export function beginHud(canvas) {
  const g = canvas.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  const s = Math.min(canvas.width / DESIGN_W, canvas.height / DESIGN_H);
  g.setTransform(s, 0, 0, s, (canvas.width - DESIGN_W * s) / 2, (canvas.height - DESIGN_H * s) / 2);
  return g;
}

export function drawFlightHud(canvas, model, session, camera) {
  const g = beginHud(canvas);
  drawRain(g, Math.max(0.25, model.gale.severity), Math.floor(session.time * 12));
  drawWorldMarkers(g, model, camera, session.popups.length ? [{ x: 360, y: 130, w: 560, h: 100 }] : []);
  drawTitleBlock(g, model, 12, 10, 410);
  drawGoalsPanel(g, model, 12, 130, 274);
  drawHeadingTape(g, model, 660, 14, 380);
  drawMorranBanner(g, model, 660, 64, 470);
  drawSpeedTape(g, model, 308, 250, 76, 250);
  drawThrottleQuadrant(g, model, 290, 262, 12, 226);
  drawAltitudeTape(g, model, 904, 250, 76, 250);
  drawSoundChart(g, model, session, 1006, 10, 262);
  drawDecisionCard(g, model, 1006, 308, 262);
  drawConditionPanel(g, model, 1006, 500, 262);
  drawInfoStrip(g, model, 296, 572, 698);
  drawInstrumentPanel(g, model, 296, 608, 698, 170);
  drawRadioPanel(g, model, 12, 618, 274, 160);
  drawKeyLegend(g, 0, DESIGN_H - 2, DESIGN_W);
  drawPopups(g, session, 640, 200);
}

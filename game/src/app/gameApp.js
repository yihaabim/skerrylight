// The game app: owns the renderer, the HUD canvas and the screens — the sortie board, flight,
// pause and debrief — and runs flight on a fixed 60 Hz step. Screenshot mode (?shot=) stages a
// moment with the shot director and holds it.
import * as THREE from 'three';
import { createChaseCamera } from '../camera/chaseCamera.js';
import { placeCockpitCamera } from '../camera/cockpitCamera.js';
import { SORTIES, getSortie } from '../sorties/sortieRegistry.js';
import { createSortieSession } from './sortieSession.js';
import { stepSortie } from './sortieFlow.js';
import { SHOTS } from './shotDirector.js';
import { buildHudModel } from '../hud/hudModel.js';
import { drawFlightHud, beginHud } from '../hud/hudLayout.js';
import { drawSortieBoard } from '../screens/sortieBoard.js';
import { drawDebrief } from '../screens/debriefScreen.js';
import { drawPause } from '../screens/pauseOverlay.js';
import { buildDebrief } from '../systems/debriefReport.js';
import { attachControls, createStick, readStick, takePresses } from '../input/keyboardControls.js';
import { choosePlan } from '../systems/pushOrDivert.js';
import { CALLS } from '../systems/radioDirector.js';
import { createSound } from '../audio/engineDrone.js';

const STEP = 1 / 60;
// the chase view in play: far enough back to see the lamp's pool and the boat ahead
const CHASE_PLAY = { back: 48, up: 13, lookAhead: 140, lookUp: -6 };

export function startGameApp(worldCanvas, hudCanvas) {
  const params = new URLSearchParams(location.search);
  const renderer = new THREE.WebGLRenderer({ canvas: worldCanvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const chase = createChaseCamera(1.6);

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    chase.camera.aspect = w / h;
    chase.camera.updateProjectionMatrix();
    hudCanvas.width = w;
    hudCanvas.height = h;
  }
  window.addEventListener('resize', resize);
  resize();

  const app = { screen: 'board', selected: 1, session: null, debrief: null, best: {} };

  function load(def) {
    if (app.session) app.session.world.scene.traverse((o) => o.geometry?.dispose?.());
    app.session = createSortieSession(def);
    renderer.toneMappingExposure = app.session.world.palette.exposure;
    return app.session;
  }

  function render(cameraOpts) {
    const s = app.session;
    if (s.cameraMode === 'cockpit' && app.screen === 'flight') placeCockpitCamera(chase.camera, s.aircraft);
    else chase.follow(s.aircraft, s.world.coast, cameraOpts ? 1 : 1 / 30, cameraOpts ?? CHASE_PLAY);
    s.syncAircraftMesh();
    s.world.refresh(s.time, s);
    renderer.render(s.world.scene, chase.camera);
  }

  // ---- screenshot mode -------------------------------------------------------------------
  const shot = params.get('shot');
  if (shot) {
    const def = getSortie(params.get('sortie') || 's2');
    const s = load(def);
    const staged = SHOTS[shot](s, { SORTIES });
    render(staged.cameraOpts);
    if (staged.screen === 'board') drawSortieBoard(beginHud(hudCanvas), SORTIES, staged.selected ?? 1);
    else if (staged.screen === 'debrief') drawDebrief(beginHud(hudCanvas), staged.debrief);
    else drawFlightHud(hudCanvas, buildHudModel(s), s, chase.camera);
    window.__shotReady = true;
    return;
  }

  // ---- play ------------------------------------------------------------------------------
  attachControls(window);
  const stick = createStick();
  const sound = createSound();
  load(SORTIES[app.selected]);
  let boardAngle = 0;
  let acc = 0;
  let last = performance.now();

  function startSortie(def) {
    const s = load(def);
    s.radio.say(...CALLS.briefing(def), 0.5, 10);
    app.screen = 'flight';
    app.debrief = null;
  }

  function handlePresses() {
    for (const code of takePresses()) {
      sound.start();
      const s = app.session;
      if (app.screen === 'board') {
        if (code === 'ArrowRight' || code === 'KeyD') app.selected = (app.selected + 1) % SORTIES.length;
        if (code === 'ArrowLeft' || code === 'KeyA') app.selected = (app.selected + SORTIES.length - 1) % SORTIES.length;
        if (code === 'ArrowDown' || code === 'KeyS') app.selected = (app.selected + 3) % SORTIES.length;
        if (code === 'ArrowUp' || code === 'KeyW') app.selected = (app.selected + 3) % SORTIES.length;
        if (code === 'Enter' || code === 'Space') startSortie(SORTIES[app.selected]);
      } else if (app.screen === 'flight') {
        const ac = s.aircraft;
        if (code === 'Escape' || code === 'KeyP') app.screen = 'paused';
        if (code === 'KeyL') s.lamp.on = !s.lamp.on;
        if (code === 'Digit1' || code === 'Digit2') {
          const o = choosePlan(s, code.slice(-1));
          if (o) s.lastEvent = `Plan: ${o.label}`;
        }
        if (code === 'KeyG') ac.gearDown = !ac.gearDown;
        if (code === 'KeyF') ac.flaps = (ac.flaps + 1) % 3;
        if (code === 'KeyC') s.cameraMode = s.cameraMode === 'chase' ? 'cockpit' : 'chase';
      } else if (app.screen === 'paused') {
        if (code === 'Escape' || code === 'KeyP') app.screen = 'flight';
        if (code === 'KeyR') startSortie(s.def);
        if (code === 'Enter') app.screen = 'board';
      } else if (app.screen === 'debrief') {
        if (code === 'KeyR') startSortie(s.def);
        if (code === 'Enter') {
          app.screen = 'board';
          load(SORTIES[app.selected]);
        }
      }
    }
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    handlePresses();
    const s = app.session;
    if (app.screen === 'flight') {
      acc += dt;
      while (acc >= STEP && app.screen === 'flight') {
        acc -= STEP;
        readStick(stick, STEP);
        const radioBefore = s.radio.current;
        const end = stepSortie(s, stick, STEP);
        if (s.radio.current !== radioBefore && s.radio.current) sound.blip();
        if (end) {
          app.debrief = buildDebrief(s, end);
          app.best[s.def.id] = Math.max(app.best[s.def.id] ?? 0, s.score);
          app.screen = 'debrief';
        }
      }
      sound.update(s.aircraft, s.galeSeverity);
      render();
      drawFlightHud(hudCanvas, buildHudModel(s), s, chase.camera);
    } else if (app.screen === 'board') {
      boardAngle += dt * 0.05;
      const ac = s.aircraft;
      ac.headingDeg = (boardAngle * 57.3) % 360;
      ac.x = 600 + Math.cos(boardAngle) * 900;
      ac.z = 300 + Math.sin(boardAngle) * 900;
      ac.y = 260;
      ac.bankDeg = 18;
      s.time += dt;
      s.gale.update(s.time);
      render({ back: 90, up: 30, lookAhead: 300, lookUp: -60 });
      drawSortieBoard(beginHud(hudCanvas), SORTIES, app.selected, app.best);
    } else if (app.screen === 'paused') {
      render();
      drawFlightHud(hudCanvas, buildHudModel(s), s, chase.camera);
      drawPause(hudCanvas.getContext('2d'), s.def);
    } else if (app.screen === 'debrief') {
      render();
      drawDebrief(beginHud(hudCanvas), app.debrief);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

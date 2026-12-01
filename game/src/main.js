// Verdant Acres — boot and the one loop: input is read every frame, the garden
// advances in fixed 1/60 s steps, and the renderer paints what is there. The
// game moves between four screens: title, play, paused and year over.
//
// ?seed=N fixes the weather and weeds. ?shot=start|play|harvest|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  buySeed, clickAt, createGarden, endDay, refillCan, sellHarvest, step as gardenStep,
} from './garden.js';
import {
  ACTION_CONFIRM, ACTION_END_DAY, ACTION_MUTE, ACTION_PAUSE, ACTION_REFILL, createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, hitUI, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const garden = createGarden(createRandom(seed));
const state = garden.state;
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, garden);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, garden);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    const fresh = createGarden(createRandom(Math.floor(Math.random() * 4294967296)));
    Object.assign(state, fresh.state);
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Playing. Spring, day 1. Hoe a bed, plant a seed, water it.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    announce(`The year is done. Final score ${state.score}. Best ${best}.`);
  }

  function playSound() {
    if (state.sound) {
      audio.play(state.sound);
      state.sound = null;
    }
  }

  function handleClick(p) {
    if (!p) return;
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    audio.unlock();
    const ui = hitUI(p.x, p.y, state);
    if (ui === 'end-day') {
      const events = endDay(garden);
      if (events & 1) endGame();
      playSound();
      return;
    }
    if (ui === 'sell') {
      sellHarvest(garden);
      playSound();
      return;
    }
    if (ui === 'refill') {
      refillCan(garden);
      playSound();
      return;
    }
    if (ui && ui.buy) {
      buySeed(garden, ui.buy);
      playSound();
      return;
    }
    if (ui && ui.seed) {
      state.selected = { kind: 'seed', id: ui.seed };
      return;
    }
    if (ui && ui.tool) {
      state.selected = { kind: 'tool', id: ui.tool };
      return;
    }
    clickAt(garden, p.x, p.y);
    playSound();
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_REFILL && screen === SCREEN_PLAY) {
      refillCan(garden);
      playSound();
    }
    if (actions & ACTION_END_DAY && screen === SCREEN_PLAY) {
      const events = endDay(garden);
      if (events & 1) endGame();
      playSound();
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick(input.takeClick());
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        gardenStep(garden, STEP);
        audio.music(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Verdant Acres. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

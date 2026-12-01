// Verdant Acres — the screenshot scenes behind ?shot=start|play|harvest|end.
// Each one builds a real garden state directly (the same rules the player
// uses), so the frame is what a genuine game looks like at that moment and the
// same seed always grows the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function plantAt(state, index, crop, stage, water = 2) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.crop = crop;
  plot.stage = stage;
  plot.progress = 0;
  plot.water = water;
  plot.dryDays = 0;
  plot.weed = false;
  plot.pest = 0;
}

function demoGarden(state, day, season, weather, coins) {
  state.day = day;
  state.season = season;
  state.weather = weather;
  state.coins = coins;
  state.selected = { kind: 'tool', id: 'can' };
  state.canWater = 9;
}

/**
 * Stage the named scene (start, play, harvest, end; anything else is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, garden) {
  const { state } = garden;
  if (name === 'play') {
    demoGarden(state, 4, 1, 'sunny', 64);
    state.score = 86;
    state.stats.harvested = 11;
    state.stats.earned = 54;
    state.stats.planted = 18;
    state.seeds = { tomato: 2, carrot: 4, pumpkin: 1, sunflower: 3, strawberry: 2, lettuce: 5 };
    state.harvest = { tomato: 2, carrot: 3, pumpkin: 0, sunflower: 1, strawberry: 2, lettuce: 1 };
    const plan = [
      [0, 'tomato', 4], [1, 'carrot', 2], [2, 'pumpkin', 1], [3, 'sunflower', 3], [4, 'strawberry', 0], [5, 'lettuce', 4],
      [6, 'tomato', 3], [7, 'carrot', 4], [8, 'pumpkin', 2], [9, 'sunflower', 1], [10, 'strawberry', 4], [11, 'lettuce', 2],
      [12, 'tomato', 1], [13, 'carrot', 3], [14, 'pumpkin', 4], [15, 'sunflower', 2], [16, 'strawberry', 3], [17, 'lettuce', 0],
      [18, 'tomato', 2], [19, 'carrot', 0], [20, 'pumpkin', 3], [21, 'sunflower', 4], [22, 'strawberry', 1], [23, 'lettuce', 3],
    ];
    for (const [i, crop, stage] of plan) plantAt(state, i, crop, stage, stage === 4 ? 1 : 2);
    state.plots[5].weed = true;
    state.plots[13].pest = 1;
    state.order = { crop: 'tomato', qty: 2, reward: 24, done: false };
    state.message = 'Watered the tomato.';
    state.messageT = 4;
    state.mouse = { x: 620, y: 300, down: false };
    state.hoverPlot = 7;
    return { screen: SCREEN_PLAY, best: 120 };
  }
  if (name === 'harvest') {
    demoGarden(state, 6, 2, 'cloudy', 132);
    state.score = 214;
    state.stats.harvested = 38;
    state.stats.earned = 148;
    state.stats.planted = 44;
    state.stats.sold = 29;
    state.seeds = { tomato: 1, carrot: 2, pumpkin: 0, sunflower: 1, strawberry: 1, lettuce: 3 };
    state.harvest = { tomato: 4, carrot: 5, pumpkin: 2, sunflower: 3, strawberry: 4, lettuce: 2 };
    const plan = [
      [0, 'pumpkin', 4], [1, 'tomato', 4], [2, 'carrot', 4], [3, 'sunflower', 4], [4, 'strawberry', 4], [5, 'lettuce', 4],
      [6, 'pumpkin', 4], [7, 'tomato', 3], [8, 'carrot', 4], [9, 'sunflower', 4], [10, 'strawberry', 4], [11, 'lettuce', 3],
      [12, 'pumpkin', 2], [13, 'tomato', 4], [14, 'carrot', 4], [15, 'sunflower', 3], [16, 'strawberry', 4], [17, 'lettuce', 4],
      [18, 'pumpkin', 4], [19, 'tomato', 4], [20, 'carrot', 2], [21, 'sunflower', 4], [22, 'strawberry', 3], [23, 'lettuce', 4],
    ];
    for (const [i, crop, stage] of plan) plantAt(state, i, crop, stage, 1);
    state.order = { crop: 'pumpkin', qty: 0, reward: 40, done: true };
    state.selected = { kind: 'tool', id: 'basket' };
    state.message = 'Order complete! Pumpkin sold for 40 coins.';
    state.messageT = 4;
    state.mouse = { x: 500, y: 240, down: false };
    state.hoverPlot = 1;
    return { screen: SCREEN_PLAY, best: 214 };
  }
  if (name === 'end') {
    demoGarden(state, 10, 3, 'cloudy', 241);
    state.score = 486;
    state.stats.harvested = 67;
    state.stats.earned = 238;
    state.stats.planted = 74;
    state.stats.sold = 58;
    state.over = true;
    state.order = null;
    state.canWater = 12;
    const plan = [
      [0, 'lettuce', 2], [6, 'lettuce', 3], [12, 'lettuce', 1], [18, 'lettuce', 2],
    ];
    for (const [i, crop, stage] of plan) plantAt(state, i, crop, stage, 0);
    return { screen: SCREEN_OVER, best: 486 };
  }
  // start: a fresh spring morning, a few seeds in, title over the garden.
  demoGarden(state, 1, 0, 'sunny', 30);
  state.score = 0;
  state.canWater = 12;
  plantAt(state, 0, 'tomato', 1, 2);
  plantAt(state, 1, 'carrot', 0, 2);
  plantAt(state, 6, 'lettuce', 2, 2);
  plantAt(state, 7, 'sunflower', 1, 1);
  state.plots[2].tilled = true;
  state.plots[3].tilled = true;
  state.plots[8].tilled = true;
  state.plots[12].tilled = true;
  state.order = { crop: 'carrot', qty: 3, reward: 24, done: false };
  return { screen: SCREEN_TITLE, best: 0 };
}

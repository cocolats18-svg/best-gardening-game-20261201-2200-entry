// Verdant Acres — the garden itself: plots, crops, water, weeds, pests, the
// seasons and the market. No drawing here, only rules, so the same state can
// be stepped by the game loop and by the screenshot scenes.
import {
  BED_COUNT, CAN_MAX, CROPS, CROP_BY_ID, DAYS_PER_SEASON, GOAL_COINS,
  GOAL_HARVEST, PLOTS_PER_BED, PLOT_COUNT, SEASONS, START_COINS, START_SEEDS,
  TOTAL_DAYS, WEATHERS, WEATHER_CHANCE,
} from './config.js';

export const TOOL_HOE = 'hoe';
export const TOOL_CAN = 'can';
export const TOOL_BASKET = 'basket';
export const EVENT_NONE = 0;
export const EVENT_OVER = 1;
export const EVENT_SOUND = 2;

function blankPlot() {
  return { tilled: false, crop: null, stage: 0, progress: 0, water: 0, dryDays: 0, weed: false, pest: 0, sparkle: 0 };
}

export function createGarden(random) {
  const state = {
    day: 1,
    season: 0,
    weather: 'sunny',
    coins: START_COINS,
    score: 0,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    canWater: CAN_MAX,
    plots: Array.from({ length: PLOT_COUNT }, blankPlot),
    order: null,
    orderDone: false,
    selected: { kind: 'tool', id: TOOL_CAN },
    hoverPlot: -1,
    mouse: { x: -1, y: -1, down: false },
    particles: [],
    butterflies: [],
    message: '',
    messageT: 0,
    over: false,
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, weedsPulled: 0, pestsShooed: 0 },
    sound: null,
  };
  for (let i = 0; i < 3; i += 1) {
    state.butterflies.push({ x: random.next() * 700 + 300, y: random.next() * 300 + 120, t: random.next() * 10, hue: random.pick(['#f7c948', '#e88bb1', '#ffffff']) });
  }
  newOrder(state, random);
  return { state, random };
}

export function dayName(state) {
  return `${SEASONS[state.season]} ${state.day}`;
}

export function seasonDay(state) {
  return state.season * DAYS_PER_SEASON + state.day;
}

export function cropOf(plot) {
  return plot.crop ? CROP_BY_ID[plot.crop] : null;
}

export function growthRate(crop, season) {
  if (crop.hates.includes(season)) return 0;
  if (crop.loves.includes(season)) return 1;
  return 0.5;
}

function newOrder(state, random) {
  const crop = random.pick(CROPS);
  const qty = random.int(2, 4);
  state.order = { crop: crop.id, qty, reward: crop.sell * qty * 2, done: false };
  state.orderDone = false;
}

function say(state, message) {
  state.message = message;
  state.messageT = 4;
}

function puff(state, x, y, color, n = 8) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70 - 20, life: 0.7, max: 0.7, color, size: 2 + Math.random() * 3 });
  }
}

export function plotAt(x, y) {
  // Garden beds live in the centre panel; each bed is 3 plots wide, 2 tall.
  const gx = 268;
  const gy = 96;
  const bedW = 372;
  const bedH = 296;
  const gapX = 20;
  const gapY = 24;
  for (let bed = 0; bed < BED_COUNT; bed += 1) {
    const bx = gx + (bed % 2) * (bedW + gapX);
    const by = gy + Math.floor(bed / 2) * (bedH + gapY);
    for (let i = 0; i < PLOTS_PER_BED; i += 1) {
      const px = bx + 8 + (i % 3) * 120;
      const py = by + 8 + Math.floor(i / 3) * 142;
      if (x >= px && x < px + 112 && y >= py && y < py + 134) return bed * PLOTS_PER_BED + i;
    }
  }
  return -1;
}

export function plotRect(index) {
  const gx = 268;
  const gy = 96;
  const bedW = 372;
  const bedH = 296;
  const gapX = 20;
  const gapY = 24;
  const bed = Math.floor(index / PLOTS_PER_BED);
  const i = index % PLOTS_PER_BED;
  const bx = gx + (bed % 2) * (bedW + gapX);
  const by = gy + Math.floor(bed / 2) * (bedH + gapY);
  return { x: bx + 8 + (i % 3) * 120, y: by + 8 + Math.floor(i / 3) * 142, w: 112, h: 134, bedX: bx, bedY: by };
}

function useTool(garden, index) {
  const { state } = garden;
  const plot = state.plots[index];
  const sel = state.selected;
  const rect = plotRect(index);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (sel.kind === 'tool' && sel.id === TOOL_HOE) {
    if (plot.crop) {
      if (plot.stage >= 4 || plot.dryDays >= 2) {
        // Clearing a dead or finished plant frees the plot.
        state.plots[index] = blankPlot();
        state.plots[index].tilled = true;
        say(state, 'Cleared the old plant.');
        state.sound = 'dig';
        return EVENT_SOUND;
      }
      say(state, 'That crop is still growing — leave it be.');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (plot.weed) {
      plot.weed = false;
      state.stats.weedsPulled += 1;
      puff(state, cx, cy, '#7bc96f', 6);
      say(state, 'Weed pulled. The soil can breathe again.');
      state.sound = 'pull';
      return EVENT_SOUND;
    }
    if (!plot.tilled) {
      plot.tilled = true;
      puff(state, cx, cy, '#8a5a3b', 8);
      say(state, 'Soil tilled — ready for seeds.');
      state.sound = 'dig';
      return EVENT_SOUND;
    }
    say(state, 'Already tilled. Pick a seed and plant it.');
    return EVENT_NONE;
  }
  if (sel.kind === 'tool' && sel.id === TOOL_CAN) {
    if (!plot.tilled) {
      say(state, 'Till the soil with the hoe first.');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (state.canWater <= 0) {
      say(state, 'The can is empty — refill at the well (R).');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (plot.water >= 2) {
      say(state, 'That plot is soaked already.');
      return EVENT_NONE;
    }
    state.canWater -= 1;
    plot.water = Math.min(2, plot.water + 1);
    plot.dryDays = 0;
    state.stats.watered += 1;
    puff(state, cx, cy - 10, '#5db9e8', 10);
    say(state, plot.crop ? `Watered the ${cropOf(plot).name.toLowerCase()}.` : 'Watered the bare soil.');
    state.sound = 'water';
    return EVENT_SOUND;
  }
  if (sel.kind === 'tool' && sel.id === TOOL_BASKET) {
    if (plot.pest > 0) {
      plot.pest = 0;
      state.stats.pestsShooed += 1;
      puff(state, cx, cy, '#f2b134', 6);
      say(state, 'Aphids shooed away!');
      state.sound = 'pull';
      return EVENT_SOUND;
    }
    if (plot.weed) {
      plot.weed = false;
      state.stats.weedsPulled += 1;
      puff(state, cx, cy, '#7bc96f', 6);
      say(state, 'Weed pulled.');
      state.sound = 'pull';
      return EVENT_SOUND;
    }
    if (plot.crop && plot.stage >= 4) {
      const crop = cropOf(plot);
      state.harvest[plot.crop] += 1;
      state.stats.harvested += 1;
      state.score += 5;
      puff(state, cx, cy, crop.color, 12);
      if (state.order && !state.order.done && plot.crop === state.order.crop) {
        state.order.qty -= 1;
        if (state.order.qty <= 0) {
          state.order.done = true;
          state.coins += state.order.reward;
          state.score += state.order.reward;
          state.stats.earned += state.order.reward;
          say(state, `Order complete! ${crop.name} sold for ${state.order.reward} coins.`);
          state.sound = 'coin';
          state.plots[index] = blankPlot();
          state.plots[index].tilled = true;
          return EVENT_SOUND;
        }
      }
      say(state, `Harvested a ${crop.name.toLowerCase()}!`);
      state.sound = 'harvest';
      state.plots[index] = blankPlot();
      state.plots[index].tilled = true;
      return EVENT_SOUND;
    }
    if (plot.crop) {
      say(state, `The ${cropOf(plot).name.toLowerCase()} is not ripe yet.`);
      return EVENT_NONE;
    }
    say(state, 'Nothing to harvest here.');
    return EVENT_NONE;
  }
  // A seed is selected: plant it on tilled, empty soil.
  if (sel.kind === 'seed') {
    const crop = CROP_BY_ID[sel.id];
    if (!plot.tilled) {
      say(state, 'Till the soil with the hoe first.');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (plot.crop) {
      say(state, 'Something already grows here.');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (plot.weed) {
      say(state, 'Pull the weed first.');
      state.sound = 'error';
      return EVENT_SOUND;
    }
    if (state.seeds[sel.id] <= 0) {
      say(state, `Out of ${crop.name.toLowerCase()} seeds — buy more in the seed pouch.`);
      state.sound = 'error';
      return EVENT_SOUND;
    }
    state.seeds[sel.id] -= 1;
    plot.crop = sel.id;
    plot.stage = 0;
    plot.progress = 0;
    plot.water = Math.max(plot.water, 1);
    state.stats.planted += 1;
    puff(state, cx, cy, crop.leaf, 8);
    say(state, `Planted ${crop.name.toLowerCase()} seeds.`);
    state.sound = 'plant';
    return EVENT_SOUND;
  }
  return EVENT_NONE;
}

export function buySeed(garden, cropId) {
  const { state } = garden;
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for ${crop.name.toLowerCase()} seeds (${crop.seedCost}).`);
    state.sound = 'error';
    return EVENT_SOUND;
  }
  state.coins -= 1 * crop.seedCost;
  state.seeds[cropId] += 1;
  say(state, `Bought ${crop.name.toLowerCase()} seeds for ${crop.seedCost} coins.`);
  state.sound = 'coin';
  return EVENT_SOUND;
}

export function sellHarvest(garden) {
  const { state } = garden;
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n > 0) {
      total += n * crop.sell;
      count += n;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) {
    say(state, 'The harvest basket is empty — nothing to sell.');
    state.sound = 'error';
    return EVENT_SOUND;
  }
  state.coins += total;
  state.score += total;
  state.stats.sold += count;
  state.stats.earned += total;
  say(state, `Sold ${count} crops at market for ${total} coins!`);
  state.sound = 'coin';
  return EVENT_SOUND;
}

export function refillCan(garden) {
  const { state } = garden;
  if (state.canWater >= CAN_MAX) {
    say(state, 'The watering can is already full.');
    return EVENT_NONE;
  }
  state.canWater = CAN_MAX;
  say(state, 'Can refilled at the old stone well.');
  state.sound = 'water';
  return EVENT_SOUND;
}

export function clickAt(garden, x, y) {
  const { state } = garden;
  const index = plotAt(x, y);
  if (index >= 0) return useTool(garden, index);
  return EVENT_NONE;
}

function rollWeather(random) {
  const roll = random.next();
  if (roll < WEATHER_CHANCE.sunny) return 'sunny';
  if (roll < WEATHER_CHANCE.sunny + WEATHER_CHANCE.cloudy) return 'cloudy';
  return 'rainy';
}

export function endDay(garden) {
  const { state, random } = garden;
  if (state.over) return EVENT_NONE;
  // Rain waters every plot and refills the can; sun dries the soil.
  if (state.weather === 'rainy') {
    for (const plot of state.plots) {
      if (plot.tilled) plot.water = 2;
    }
    state.canWater = CAN_MAX;
  }
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = cropOf(plot);
    const rate = growthRate(crop, state.season);
    if (plot.water > 0 && rate > 0) {
      plot.progress += rate;
      plot.water -= 1;
      plot.dryDays = 0;
      if (plot.progress >= 1) {
        plot.progress = 0;
        plot.stage = Math.min(4, plot.stage + 1);
      }
    } else if (plot.water <= 0) {
      plot.dryDays += 1;
      if (plot.dryDays >= 3) {
        plot.crop = null;
        plot.stage = 0;
        plot.progress = 0;
        plot.dryDays = 0;
      }
    }
    if (plot.pest > 0) {
      plot.pest += 1;
      if (plot.pest >= 3) {
        plot.crop = null;
        plot.stage = 0;
        plot.progress = 0;
        plot.pest = 0;
      }
    }
  }
  // Weeds creep in overnight; aphids find the ripest crop.
  for (const plot of state.plots) {
    if (plot.tilled && !plot.crop && !plot.weed && random.next() < 0.14) plot.weed = true;
  }
  const ripe = state.plots.filter((p) => p.crop && p.stage >= 4 && p.pest === 0);
  if (ripe.length > 0 && random.next() < 0.3) {
    ripe[Math.floor(random.next() * ripe.length)].pest = 1;
  }
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.season += 1;
  }
  if (seasonDay(state) > TOTAL_DAYS || state.season >= SEASONS.length) {
    state.over = true;
    state.score += state.coins + state.stats.harvested * 5;
    state.sound = 'fanfare';
    return EVENT_OVER | EVENT_SOUND;
  }
  state.weather = rollWeather(random);
  newOrder(state, random);
  state.sound = 'day';
  say(state, state.weather === 'rainy' ? 'Rain overnight — every bed is watered!' : `${dayName(state)} dawns ${state.weather}.`);
  return EVENT_SOUND;
}

export function step(garden, dt) {
  const { state } = garden;
  if (state.messageT > 0) state.messageT -= dt;
  else state.message = '';
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const b of state.butterflies) {
    b.t += dt;
    b.x += Math.sin(b.t * 0.7) * 22 * dt;
    b.y += Math.cos(b.t * 1.1) * 14 * dt;
  }
  for (const plot of state.plots) {
    if (plot.sparkle > 0) plot.sparkle -= dt;
  }
}

export function goalProgress(state) {
  return {
    harvest: Math.min(1, state.stats.harvested / GOAL_HARVEST),
    coins: Math.min(1, state.stats.earned / GOAL_COINS),
  };
}

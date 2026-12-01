// Verdant Acres — all the canvas art: the beds and crops at every stage, the
// gardener with the watering can in hand, the seed and harvest inventories,
// the season calendar, and the title and year-end screens.
import {
  CROPS, CROP_BY_ID, DAYS_PER_SEASON, GOAL_COINS, GOAL_HARVEST, SEASONS,
  SEASON_COLORS, TOTAL_DAYS, VIEW,
} from './config.js';
import { cropOf, dayName, goalProgress, plotRect, seasonDay } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

// ---- panel geometry (shared with the click handling in main.js) ----
export const LAYOUT = {
  leftPanel: { x: 8, y: 80, w: 240, h: 648 },
  rightPanel: { x: 1040, y: 80, w: 232, h: 648 },
  endDayBtn: { x: 1120, y: 744, w: 140, h: 44 },
  sellBtn: { x: 1052, y: 300, w: 208, h: 36 },
  refillBtn: { x: 20, y: 560, w: 216, h: 34 },
  seedRows: { x: 20, y: 128, h: 46 },
  toolRow: { x: 20, y: 452, w: 68, h: 64 },
};

function seedRowRect(i) {
  const r = LAYOUT.seedRows;
  return { x: r.x, y: r.y + i * r.h, w: 216, h: 40 };
}
function toolRect(i) {
  const r = LAYOUT.toolRow;
  return { x: r.x + i * (r.w + 6), y: r.y, w: r.w, h: r.h };
}
function buyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 52, y: r.y + 6, w: 46, h: 28 };
}

/** What UI element, if any, sits under (x, y): a button name or a selection. */
export function hitUI(x, y, state) {
  const b = LAYOUT.endDayBtn;
  if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return 'end-day';
  const s = LAYOUT.sellBtn;
  if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) return 'sell';
  const f = LAYOUT.refillBtn;
  if (x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h) return 'refill';
  for (let i = 0; i < CROPS.length; i += 1) {
    const buy = buyRect(i);
    if (x >= buy.x && x < buy.x + buy.w && y >= buy.y && y < buy.y + buy.h) return { buy: CROPS[i].id };
    const row = seedRowRect(i);
    if (x >= row.x && x < row.x + row.w && y >= row.y && y < row.y + row.h) return { seed: CROPS[i].id };
  }
  const tools = ['hoe', 'can', 'basket'];
  for (let i = 0; i < tools.length; i += 1) {
    const t = toolRect(i);
    if (x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h) return { tool: tools[i] };
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  // Spout, body, handle and rose, in galvanised blue-grey.
  ctx.fillStyle = '#7f9fb5';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-30, -22);
  ctx.lineTo(-32, -16);
  ctx.lineTo(-8, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5db9e8';
  ctx.beginPath();
  ctx.arc(-32, -20, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fb8d4';
  roundRect(ctx, -14, -14, 30, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#5d7d92';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(18, -2, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

function drawCrop(ctx, plot, rect) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 18;
  const crop = cropOf(plot);
  // Soil: darker and wetter-looking when watered, cracked when dry.
  ctx.fillStyle = plot.water > 0 ? '#6b4a2f' : '#8a5a3b';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.fillStyle = plot.water > 0 ? '#5d3f27' : '#7a4e33';
  ctx.fillRect(rect.x + 6, rect.y + rect.h - 26, rect.w - 12, 20);
  if (plot.water === 0 && plot.crop) {
    ctx.strokeStyle = 'rgba(60,35,18,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rect.x + 20, rect.y + rect.h - 24);
    ctx.lineTo(rect.x + 34, rect.y + rect.h - 12);
    ctx.moveTo(rect.x + 70, rect.y + rect.h - 24);
    ctx.lineTo(rect.x + 58, rect.y + rect.h - 10);
    ctx.stroke();
  }
  if (plot.weed) {
    ctx.strokeStyle = '#4c9a3f';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 14, base);
      ctx.quadraticCurveTo(cx + i * 18, base - 26, cx + i * 26, base - 34);
      ctx.stroke();
    }
    text(ctx, 'weed!', rect.x + rect.w - 26, rect.y + 12, 12, '#d8f3c0', 'center', true);
  }
  if (!crop) return;
  const s = plot.stage;
  const leaf = crop.leaf;
  if (s === 0) {
    ctx.fillStyle = '#f5e6c8';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(cx + i * 12, base - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, 'seed', cx, rect.y + 16, 11, '#e8dcc0', 'center');
    return;
  }
  // Stem and leaves, taller with every stage.
  const h = 14 + s * 12;
  ctx.strokeStyle = leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + 6, base - h / 2, cx, base - h);
  ctx.stroke();
  ctx.fillStyle = leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 12, base - h * 0.55, 13, 6, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s >= 2) {
    ctx.beginPath();
    ctx.ellipse(cx - 10, base - h * 0.85, 11, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 11, base - h * 0.8, 11, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s === 3) {
    ctx.fillStyle = '#fff8e1';
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(cx, base - h - 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s >= 4) {
    // The ripe fruit: the crop's own colour, big and obvious.
    ctx.fillStyle = crop.color;
    const fruit = crop.id === 'pumpkin' ? 16 : crop.id === 'sunflower' ? 14 : 9;
    if (crop.id === 'sunflower') {
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.arc(cx, base - h - 8, fruit, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f7c948';
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * (fruit + 4), base - h - 8 + Math.sin(a) * (fruit + 4), 5, 3, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (const [dx, dy] of [[-10, -4], [10, -8], [0, -14]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, base - h + dy, fruit * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // A ripe crop wears a small READY pill in its top corner, clear of the plant.
    ctx.fillStyle = '#2f5233';
    roundRect(ctx, rect.x + 4, rect.y + 4, 46, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY', rect.x + 27, rect.y + 12);
  }
  if (plot.pest > 0) {
    ctx.fillStyle = '#3a2a1a';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 12 + i * 12, base - h - 22, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e5484d';
    ctx.beginPath();
    ctx.arc(cx + 26, rect.y + 18, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', cx + 26, rect.y + 18, 15, '#fff', 'center', true);
  }
  text(ctx, crop.name, cx, rect.y + rect.h - 8, 11, '#f3e2c2', 'center', true);
}

function drawCalendar(ctx, state) {
  const x0 = 830;
  const y0 = 8;
  text(ctx, 'SEASON CALENDAR', x0, y0 + 8, 11, '#2f5233', 'left', true);
  const cellW = 10;
  const cellH = 12;
  SEASONS.forEach((season, si) => {
    const x = x0 + si * 108;
    text(ctx, season.slice(0, 3).toUpperCase(), x, y0 + 26, 10, SEASON_COLORS[si], 'left', true);
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const cx = x + (d - 1) * cellW;
      const cy = y0 + 34;
      const past = si < state.season || (si === state.season && d < state.day);
      const current = si === state.season && d === state.day;
      ctx.fillStyle = current ? '#fff' : past ? SEASON_COLORS[si] : 'rgba(255,255,255,0.55)';
      ctx.strokeStyle = current ? '#2f5233' : 'rgba(47,82,51,0.35)';
      ctx.lineWidth = current ? 2 : 1;
      roundRect(ctx, cx, cy, cellW - 1, cellH, 2);
      ctx.fill();
      ctx.stroke();
    }
  });
  text(ctx, `Day ${seasonDay(state)} of ${TOTAL_DAYS}  ·  ${dayName(state)}`, x0, y0 + 58, 12, '#2f5233', 'left', true);
}

function drawGardener(ctx, state) {
  // The gardener stands at the foot of the beds, watering can in hand.
  const x = 330;
  const y = 742;
  const canSelected = state.selected.kind === 'tool' && state.selected.id === 'can';
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: dungarees and a straw hat.
  ctx.fillStyle = '#4a7c59';
  roundRect(ctx, x - 16, y - 6, 32, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.arc(x, y - 14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(x, y - 24, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x, y - 24, 11, Math.PI, 0);
  ctx.fill();
  // Arm out to the can, in hand.
  ctx.strokeStyle = '#4a7c59';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 4);
  ctx.lineTo(x + 34, y + 12);
  ctx.stroke();
  drawWateringCan(ctx, x + 44, y + 16, 1, canSelected ? -0.35 : 0.1);
  if (canSelected) {
    ctx.fillStyle = 'rgba(93,185,232,0.85)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 12 + i * 6, y + 34 + i * 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  text(ctx, canSelected ? 'Can in hand — click a bed to water' : 'Mabel the gardener', x + 90, y + 8, 13, '#5d3a1a', 'left');
  text(ctx, 'Q hoe · W can · E basket · 1-6 seeds · Space end day', x + 90, y + 26, 12, '#7a5a3a', 'left');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = VIEW.width;
  const H = VIEW.height;

  function drawBackground(state) {
    ctx.fillStyle = '#8fce6e';
    ctx.fillRect(0, 0, W, H);
    // Mown stripes across the lawn.
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
      ctx.fillRect(0, 72 + i * 88, W, 88);
    }
    // Flower border along the bottom of the beds.
    for (let x = 280; x < 1030; x += 46) {
      ctx.fillStyle = ['#e88bb1', '#f7c948', '#ffffff', '#c77dff'][Math.floor(x / 46) % 4];
      ctx.beginPath();
      ctx.arc(x, 726, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(x, 726, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const b of state.butterflies) {
      ctx.fillStyle = b.hue;
      const flap = Math.sin(b.t * 9) * 4;
      ctx.beginPath();
      ctx.ellipse(b.x - 4, b.y, 5, 3 + flap * 0.3, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(b.x + 4, b.y, 5, 3 - flap * 0.3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = '#fff8e1';
    ctx.fillRect(0, 0, W, 72);
    ctx.fillStyle = '#2f5233';
    ctx.fillRect(0, 70, W, 2);
    text(ctx, 'VERDANT ACRES', 16, 24, 26, '#2f5233', 'left', true);
    text(ctx, 'a year in the garden', 16, 50, 12, '#7a5a3a', 'left');
    text(ctx, `🪙 ${state.coins} coins`, 268, 24, 20, '#8a5a1a', 'left', true);
    text(ctx, `Score ${state.score}`, 268, 50, 14, '#2f5233', 'left');
    const weatherIcon = state.weather === 'rainy' ? '🌧 Rain' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
    text(ctx, weatherIcon, 560, 24, 16, '#2f5233', 'left', true);
    text(ctx, state.over ? 'Year over!' : 'Click a bed, tend your crops', 560, 50, 12, '#7a5a3a', 'left');
    drawCalendar(ctx, state);
  }

  function drawLeftPanel(state) {
    const p = LAYOUT.leftPanel;
    ctx.fillStyle = 'rgba(255,248,225,0.92)';
    roundRect(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    text(ctx, '🌱 SEED POUCH', p.x + 12, p.y + 16, 15, '#2f5233', 'left', true);
    text(ctx, 'click a seed, then a tilled bed', p.x + 12, p.y + 34, 11, '#7a5a3a', 'left');
    CROPS.forEach((crop, i) => {
      const r = seedRowRect(i);
      const selected = state.selected.kind === 'seed' && state.selected.id === crop.id;
      ctx.fillStyle = selected ? '#dcefc2' : i % 2 ? '#f7efdb' : '#fff8e1';
      roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#2f5233';
        ctx.lineWidth = 2;
        roundRect(ctx, r.x, r.y, r.w, r.h, 6);
        ctx.stroke();
      }
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + 16, r.y + 20, 8, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, crop.name, r.x + 30, r.y + 14, 13, '#2f5233', 'left', true);
      text(ctx, `x${state.seeds[crop.id]}  ·  ${crop.days}d  ·  sells ${crop.sell}`, r.x + 30, r.y + 29, 11, '#7a5a3a', 'left');
      text(ctx, `[${crop.key}]`, r.x + 96, r.y + 14, 11, '#a08a6a', 'left');
      const buy = buyRect(i);
      ctx.fillStyle = state.coins >= crop.seedCost ? '#4a7c59' : '#b0a890';
      roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 5);
      ctx.fill();
      text(ctx, `+${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + 14, 12, '#fff', 'center', true);
    });
    text(ctx, '🧰 TOOLS', p.x + 12, 440, 15, '#2f5233', 'left', true);
    const tools = [
      { id: 'hoe', label: 'Hoe [Q]', sub: 'till & clear' },
      { id: 'can', label: 'Can [W]', sub: 'water' },
      { id: 'basket', label: 'Basket [E]', sub: 'harvest' },
    ];
    tools.forEach((tool, i) => {
      const t = toolRect(i);
      const selected = state.selected.kind === 'tool' && state.selected.id === tool.id;
      ctx.fillStyle = selected ? '#dcefc2' : '#fff8e1';
      roundRect(ctx, t.x, t.y, t.w, t.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#2f5233' : '#c9b896';
      ctx.lineWidth = selected ? 2 : 1;
      roundRect(ctx, t.x, t.y, t.w, t.h, 8);
      ctx.stroke();
      if (tool.id === 'can') drawWateringCan(ctx, t.x + 34, t.y + 26, 0.8, 0);
      else if (tool.id === 'hoe') {
        ctx.strokeStyle = '#8a5a3b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(t.x + 34, t.y + 12);
        ctx.lineTo(t.x + 34, t.y + 40);
        ctx.stroke();
        ctx.fillStyle = '#9aa5ad';
        ctx.beginPath();
        ctx.moveTo(t.x + 24, t.y + 12);
        ctx.lineTo(t.x + 44, t.y + 12);
        ctx.lineTo(t.x + 34, t.y + 24);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.strokeStyle = '#a9803e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x + 34, t.y + 28, 14, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(t.x + 20, t.y + 28);
        ctx.lineTo(t.x + 48, t.y + 28);
        ctx.stroke();
      }
      text(ctx, tool.label, t.x + t.w / 2, t.y + 50, 11, '#2f5233', 'center', true);
    });
    // Watering-can gauge and the well.
    text(ctx, `💧 Can: ${state.canWater}/${12}  ${state.canWater === 0 ? '— empty!' : ''}`, p.x + 12, 540, 13, '#2f5233', 'left', true);
    ctx.fillStyle = '#d8eef7';
    roundRect(ctx, p.x + 12, 548, 150, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#5db9e8';
    roundRect(ctx, p.x + 12, 548, Math.max(6, (150 * state.canWater) / 12), 10, 5);
    ctx.fill();
    const f = LAYOUT.refillBtn;
    ctx.fillStyle = '#5d7d92';
    roundRect(ctx, f.x, f.y, f.w, f.h, 6);
    ctx.fill();
    text(ctx, 'Refill at the well [R]', f.x + f.w / 2, f.y + 17, 13, '#fff', 'center', true);
    text(ctx, 'Watered soil grows.', p.x + 12, 614, 12, '#7a5a3a', 'left');
    text(ctx, 'Dry soil for 3 days', p.x + 12, 632, 12, '#7a5a3a', 'left');
    text(ctx, 'and the crop withers.', p.x + 12, 650, 12, '#7a5a3a', 'left');
  }

  function drawRightPanel(state) {
    const p = LAYOUT.rightPanel;
    ctx.fillStyle = 'rgba(255,248,225,0.92)';
    roundRect(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    text(ctx, '🧺 HARVEST BASKET', p.x + 12, p.y + 16, 15, '#2f5233', 'left', true);
    let total = 0;
    CROPS.forEach((crop, i) => {
      const n = state.harvest[crop.id];
      total += n * crop.sell;
      const y = p.y + 44 + i * 24;
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(p.x + 20, y, 6, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name}: ${n}`, p.x + 32, y, 13, '#2f5233', 'left');
      text(ctx, `${crop.sell}c each`, p.x + 150, y, 12, '#7a5a3a', 'left');
    });
    text(ctx, `Basket value: ${total} coins`, p.x + 12, p.y + 196, 13, '#2f5233', 'left', true);
    const s = LAYOUT.sellBtn;
    ctx.fillStyle = total > 0 ? '#c98a1b' : '#b0a890';
    roundRect(ctx, s.x, s.y, s.w, s.h, 6);
    ctx.fill();
    text(ctx, 'Sell harvest at market', s.x + s.w / 2, s.y + 18, 14, '#fff', 'center', true);
    // Today's market order.
    text(ctx, '📋 TODAY’S ORDER', p.x + 12, p.y + 268, 15, '#2f5233', 'left', true);
    const order = state.order;
    if (order) {
      const crop = CROP_BY_ID[order.crop];
      ctx.fillStyle = order.done ? '#dcefc2' : '#f7efdb';
      roundRect(ctx, p.x + 12, p.y + 284, p.w - 24, 64, 8);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(p.x + 30, p.y + 316, 10, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, order.done ? `Done! +${order.reward}c` : `${order.qty}× ${crop.name} for ${order.reward}c`, p.x + 48, p.y + 306, 14, '#2f5233', 'left', true);
      text(ctx, order.done ? 'The market thanks you.' : 'Harvest them to fill it — double pay!', p.x + 48, p.y + 328, 11, '#7a5a3a', 'left');
    }
    // Season goals.
    text(ctx, '🏆 SEASON GOALS', p.x + 12, p.y + 380, 15, '#2f5233', 'left', true);
    const prog = goalProgress(state);
    text(ctx, `Harvest ${state.stats.harvested} / ${GOAL_HARVEST}`, p.x + 12, p.y + 406, 13, '#2f5233', 'left');
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, p.x + 12, p.y + 418, p.w - 24, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#4a7c59';
    roundRect(ctx, p.x + 12, p.y + 418, Math.max(4, (p.w - 24) * prog.harvest), 10, 5);
    ctx.fill();
    text(ctx, `Earn ${state.stats.earned} / ${GOAL_COINS} coins`, p.x + 12, p.y + 448, 13, '#2f5233', 'left');
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, p.x + 12, p.y + 460, p.w - 24, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#c98a1b';
    roundRect(ctx, p.x + 12, p.y + 460, Math.max(4, (p.w - 24) * prog.coins), 10, 5);
    ctx.fill();
    text(ctx, 'Weeds slow growth.', p.x + 12, p.y + 500, 12, '#7a5a3a', 'left');
    text(ctx, 'Aphids eat ripe crops.', p.x + 12, p.y + 520, 12, '#7a5a3a', 'left');
    text(ctx, 'Rain waters all beds.', p.x + 12, p.y + 540, 12, '#7a5a3a', 'left');
    text(ctx, 'Winter ends the year.', p.x + 12, p.y + 560, 12, '#7a5a3a', 'left');
  }

  function drawBeds(state) {
    for (let bed = 0; bed < 4; bed += 1) {
      const first = plotRect(bed * 6);
      ctx.fillStyle = '#a9803e';
      roundRect(ctx, first.bedX - 6, first.bedY - 6, 384, 308, 10);
      ctx.fill();
      ctx.fillStyle = '#8a6a2f';
      roundRect(ctx, first.bedX - 6, first.bedY - 6, 384, 10, 5);
      ctx.fill();
    }
    // The old stone well, bottom-right of the beds.
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.arc(990, 700, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5db9e8';
    ctx.beginPath();
    ctx.arc(990, 700, 14, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'well', 990, 730, 11, '#2f5233', 'center', true);
    for (let i = 0; i < state.plots.length; i += 1) {
      const plot = state.plots[i];
      const rect = plotRect(i);
      const hovered = state.hoverPlot === i;
      drawCrop(ctx, plot, rect);
      if (hovered) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 10);
        ctx.stroke();
      }
      if (plot.stage >= 4) {
        plot.sparkle = 0.5;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(rect.x + 14, rect.y + 24, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rect.x + rect.w - 14, rect.y + 40, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Particles (water drops, harvest sparkles).
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The watering can follows the mouse when it is the tool in hand.
    if (state.selected.kind === 'tool' && state.selected.id === 'can' && state.mouse.x > 0) {
      drawWateringCan(ctx, state.mouse.x, state.mouse.y - 6, 0.9, -0.3);
      if (state.mouse.down) {
        ctx.fillStyle = 'rgba(93,185,232,0.9)';
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(state.mouse.x - 26 + i * 5, state.mouse.y + 12 + i * 7, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawBottomBar(state) {
    ctx.fillStyle = '#fff8e1';
    ctx.fillRect(0, 736, W, 64);
    ctx.fillStyle = '#2f5233';
    ctx.fillRect(0, 736, W, 2);
    drawGardener(ctx, state);
    const b = LAYOUT.endDayBtn;
    ctx.fillStyle = state.over ? '#b0a890' : '#2f5233';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    text(ctx, state.over ? 'Year over' : 'End Day ⏾', b.x + b.w / 2, b.y + 22, 16, '#fff', 'center', true);
    if (state.message) {
      ctx.fillStyle = 'rgba(47,82,51,0.9)';
      roundRect(ctx, 640, 748, 440, 36, 8);
      ctx.fill();
      text(ctx, state.message, 660, 766, 14, '#fff', 'left');
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(20,40,20,0.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'VERDANT ACRES', W / 2, 210, 64, '#fff8e1', 'center', true);
    text(ctx, 'A year in the garden — plant, water, harvest, sell.', W / 2, 262, 22, '#dcefc2', 'center');
    text(ctx, 'Four seasons. Forty days. One glorious allotment.', W / 2, 292, 18, '#fff', 'center');
    ctx.fillStyle = 'rgba(255,248,225,0.95)';
    roundRect(ctx, W / 2 - 320, 330, 640, 150, 14);
    ctx.fill();
    text(ctx, 'HOW TO PLAY', W / 2, 356, 16, '#2f5233', 'center', true);
    text(ctx, 'Hoe the soil · plant seeds from your pouch · water with the can', W / 2, 386, 15, '#2f5233', 'center');
    text(ctx, 'Harvest ripe crops with the basket · sell them at market', W / 2, 412, 15, '#2f5233', 'center');
    text(ctx, 'Fill the market order for double pay · mind weeds and aphids', W / 2, 438, 15, '#2f5233', 'center');
    text(ctx, 'Press Enter or click to start', W / 2, 530, 24, '#fff', 'center', true);
    if (best > 0) text(ctx, `Best score: ${best}`, W / 2, 566, 18, '#dcefc2', 'center');
    text(ctx, 'Mouse + keyboard · 1-6 seeds · Q/W/E tools · Space end day · P pause · M mute', W / 2, 620, 14, '#fff', 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,40,20,0.6)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, 380, 48, '#fff', 'center', true);
    text(ctx, 'Press P or Enter to keep gardening', W / 2, 430, 18, '#dcefc2', 'center');
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(20,40,20,0.62)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'THE YEAR IS DONE', W / 2, 170, 48, '#fff8e1', 'center', true);
    text(ctx, 'Winter has tucked the beds in. The garden rests.', W / 2, 214, 18, '#dcefc2', 'center');
    ctx.fillStyle = 'rgba(255,248,225,0.97)';
    roundRect(ctx, W / 2 - 300, 250, 600, 260, 14);
    ctx.fill();
    text(ctx, `FINAL SCORE  ${state.score}`, W / 2, 290, 30, '#2f5233', 'center', true);
    text(ctx, `Coins in the purse: ${state.coins}`, W / 2, 336, 18, '#2f5233', 'center');
    text(ctx, `Crops harvested: ${state.stats.harvested}  ·  sold: ${state.stats.sold}`, W / 2, 366, 18, '#2f5233', 'center');
    text(ctx, `Coins earned: ${state.stats.earned}  ·  seeds planted: ${state.stats.planted}`, W / 2, 396, 18, '#2f5233', 'center');
    const goals = (state.stats.harvested >= GOAL_HARVEST ? 1 : 0) + (state.stats.earned >= GOAL_COINS ? 1 : 0);
    text(ctx, goals === 2 ? '🏆 Both season goals met — master gardener!' : goals === 1 ? '🏆 One season goal met — fine growing!' : 'The goals eluded you this year — next spring!', W / 2, 436, 16, '#8a5a1a', 'center', true);
    text(ctx, `Best score: ${Math.max(best, state.score)}`, W / 2, 472, 16, '#2f5233', 'center');
    text(ctx, 'Press Enter to plant a new year', W / 2, 560, 22, '#fff', 'center', true);
  }

  return {
    draw(state, screen, best) {
      ctx.clearRect(0, 0, W, H);
      drawBackground(state);
      drawBeds(state);
      drawTopBar(state);
      drawLeftPanel(state);
      drawRightPanel(state);
      drawBottomBar(state);
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else if (screen === SCREEN_PAUSED) drawPaused();
      else if (screen === SCREEN_OVER) drawOver(state, best);
    },
  };
}

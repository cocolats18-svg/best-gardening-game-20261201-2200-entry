// Verdant Acres — every tuning number for the garden: crops, seasons, weather,
// prices, the market order and the year's shape. One place to balance the game.
export const VIEW = { width: 1280, height: 800 };
export const STEP = 1 / 60;
export const BEST_KEY = 'verdant-acres-best';
export const DAYS_PER_SEASON = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7ec850', '#f2b134', '#d97b29', '#7fb3d5'];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

// A crop: how long it takes, what it sells for, what its seeds cost, which
// seasons it loves (grows a stage a day), tolerates (a stage every other day)
// or hates (never grows, and withers if left unwatered).
export const CROPS = [
  { id: 'tomato', name: 'Tomato', key: '1', color: '#e5484d', leaf: '#3f9e4d', days: 3, seedCost: 4, sell: 6, loves: [0, 1], hates: [3] },
  { id: 'carrot', name: 'Carrot', key: '2', color: '#f28c28', leaf: '#4c9a3f', days: 2, seedCost: 2, sell: 4, loves: [0, 2], hates: [] },
  { id: 'pumpkin', name: 'Pumpkin', key: '3', color: '#e8821e', leaf: '#2f7d32', days: 4, seedCost: 6, sell: 10, loves: [1, 2], hates: [3] },
  { id: 'sunflower', name: 'Sunflower', key: '4', color: '#f7c948', leaf: '#3f8f3a', days: 3, seedCost: 4, sell: 7, loves: [1], hates: [3] },
  { id: 'strawberry', name: 'Strawberry', key: '5', color: '#e63973', leaf: '#2e8b57', days: 3, seedCost: 5, sell: 8, loves: [0, 1], hates: [3] },
  { id: 'lettuce', name: 'Lettuce', key: '6', color: '#7bc96f', leaf: '#5da24a', days: 2, seedCost: 2, sell: 3, loves: [0, 1, 2, 3], hates: [] },
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Budding', 'Ready'];
export const PLOTS_PER_BED = 6;
export const BED_COUNT = 4;
export const PLOT_COUNT = PLOTS_PER_BED * BED_COUNT;
export const CAN_MAX = 12;
export const START_COINS = 30;
export const START_SEEDS = { tomato: 3, carrot: 3, pumpkin: 2, sunflower: 2, strawberry: 2, lettuce: 3 };
export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_CHANCE = { sunny: 0.55, cloudy: 0.25, rainy: 0.2 };
export const GOAL_HARVEST = 60;
export const GOAL_COINS = 200;

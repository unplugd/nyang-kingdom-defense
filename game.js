(function (root) {
  'use strict';

  const CONFIG = {
    WIDTH: 360,
    HEIGHT: 640,
    HUD_HEIGHT: 62,
    FIELD_TOP: 62,
    FIELD_BOTTOM: 548,
    BOTTOM_TOP: 548,

    START_LIVES: 20,
    SELL_RATIO: 0.7,
    INITIAL_WAIT: 6.0,
    BETWEEN_WAVE_WAIT: 12.0,
    MAX_DT: 0.05,
    STARS_STORAGE_KEY: 'nyang_kr_stars_v2',

    TOWER_TYPES: ['fire', 'ice', 'bomb', 'knight'],
    TOWERS: {
      fire: {
        id: 'fire',
        name: '불냥 탑',
        short: '불냥',
        emoji: '🔥',
        desc: '단일 화염구 · Lv3 화상',
        costs: [70, 100, 160],
        dmg: [24, 46, 85],
        interval: [0.85, 0.78, 0.70],
        range: [105, 118, 132],
        projSpeed: 270,
        burnDps: [0, 0, 15],
        burnDur: 2.0,
        color: '#f97316'
      },
      ice: {
        id: 'ice',
        name: '얼음냥 탑',
        short: '얼음냥',
        emoji: '❄️',
        desc: '이동속도 감속 · Lv3 냉기파',
        costs: [75, 105, 165],
        dmg: [16, 30, 54],
        interval: [0.95, 0.90, 0.85],
        range: [108, 120, 135],
        projSpeed: 250,
        slowFactor: [0.35, 0.45, 0.55],
        slowDur: [1.8, 2.2, 2.6],
        splashRadius: [0, 0, 36],
        color: '#38bdf8'
      },
      bomb: {
        id: 'bomb',
        name: '폭탄냥 포탑',
        short: '폭탄냥',
        emoji: '💣',
        desc: '포물선 범위 폭발 · Lv3 기절',
        costs: [90, 125, 195],
        dmg: [28, 55, 100],
        interval: [1.75, 1.65, 1.50],
        range: [115, 128, 142],
        flightTime: 0.56,
        arcHeight: 50,
        splashRadius: [44, 52, 62],
        stunDur: [0, 0, 0.35],
        color: '#ef4444'
      },
      knight: {
        id: 'knight',
        name: '기사냥 막사',
        short: '기사냥',
        emoji: '🛡️',
        desc: '길 위 적 저지 · 근접 교전',
        costs: [70, 100, 155],
        dmg: [10, 19, 36],
        interval: [0.85, 0.80, 0.75],
        range: [86, 92, 98],
        soldierHp: [90, 170, 310],
        respawn: [8, 7, 6],
        color: '#eab308'
      }
    },

    ENEMIES: {
      rat: { name: '들쥐', icon: '🐭', baseHp: 46, speed: 46, gold: 8, livesCost: 1, atkDmg: 6, radius: 10 },
      bat: { name: '박쥐', icon: '🦇', baseHp: 30, speed: 68, gold: 7, livesCost: 1, atkDmg: 5, radius: 9 },
      slime: { name: '슬라임', icon: '🟢', baseHp: 88, speed: 34, gold: 12, livesCost: 1, atkDmg: 9, radius: 12 },
      knight_rat: { name: '갑옷쥐', icon: '🛡️', baseHp: 118, speed: 39, gold: 16, livesCost: 2, atkDmg: 14, radius: 12 },
      boss: { name: '쥐대왕', icon: '👑', baseHp: 480, speed: 27, gold: 85, livesCost: 5, atkDmg: 26, radius: 18 }
    },

    METEOR: {
      cooldown: 25,
      count: 5,
      dmg: 48,
      radius: 46,
      fallTime: 0.34
    },

    REINFORCE: {
      cooldown: 16,
      duration: 15.0,
      hp: 115,
      dmg: 14,
      interval: 0.78
    },

    STAGES: [
      {
        id: 'meadow',
        name: '평화로운 초원 마을',
        subtitle: 'S자 들판 길목 · 입문',
        theme: 'meadow',
        startGold: 220,
        path: [
          { x: -12, y: 122 },
          { x: 272, y: 122 },
          { x: 272, y: 248 },
          { x: 88, y: 248 },
          { x: 88, y: 376 },
          { x: 276, y: 376 },
          { x: 276, y: 490 },
          { x: 370, y: 490 }
        ],
        plots: [
          { x: 115, y: 185 },
          { x: 195, y: 185 },
          { x: 165, y: 86 },
          { x: 324, y: 185 },
          { x: 36, y: 312 },
          { x: 150, y: 312 },
          { x: 226, y: 312 },
          { x: 130, y: 434 },
          { x: 210, y: 434 },
          { x: 328, y: 434 }
        ],
        waves: [
          { groups: [{ type: 'rat', count: 8, interval: 1.0, hpMult: 1.0 }] },
          { groups: [{ type: 'rat', count: 10, interval: 0.85, hpMult: 1.1 }, { type: 'bat', count: 4, interval: 0.7, hpMult: 1.0 }] },
          { groups: [{ type: 'rat', count: 8, interval: 0.8, hpMult: 1.25 }, { type: 'slime', count: 4, interval: 1.15, hpMult: 1.15 }] },
          { groups: [{ type: 'bat', count: 8, interval: 0.58, hpMult: 1.25 }, { type: 'slime', count: 6, interval: 0.95, hpMult: 1.3 }] },
          { groups: [{ type: 'rat', count: 8, interval: 0.78, hpMult: 1.35 }, { type: 'boss', count: 1, interval: 1.5, hpMult: 1.45 }], bossLabel: '👑 중간 보스 쥐대왕!' },
          { groups: [{ type: 'bat', count: 12, interval: 0.52, hpMult: 1.5 }, { type: 'slime', count: 8, interval: 0.88, hpMult: 1.55 }] },
          { groups: [{ type: 'rat', count: 10, interval: 0.68, hpMult: 1.65 }, { type: 'knight_rat', count: 5, interval: 1.0, hpMult: 1.4 }] },
          { groups: [{ type: 'slime', count: 8, interval: 0.82, hpMult: 1.8 }, { type: 'knight_rat', count: 7, interval: 0.9, hpMult: 1.6 }, { type: 'bat', count: 8, interval: 0.5, hpMult: 1.7 }] },
          { groups: [{ type: 'rat', count: 14, interval: 0.58, hpMult: 2.0 }, { type: 'knight_rat', count: 9, interval: 0.82, hpMult: 1.85 }] },
          { groups: [{ type: 'knight_rat', count: 6, interval: 0.85, hpMult: 2.0 }, { type: 'boss', count: 1, interval: 1.8, hpMult: 3.4, livesCost: 20 }, { type: 'slime', count: 6, interval: 0.8, hpMult: 2.0 }], bossLabel: '👑 마을 보스 쥐대왕!' }
        ]
      },
      {
        id: 'autumn',
        name: '가을 단풍 숲길',
        subtitle: '이중 숲 고리 · 중급',
        theme: 'autumn',
        startGold: 250,
        path: [
          { x: -12, y: 168 },
          { x: 116, y: 168 },
          { x: 116, y: 96 },
          { x: 256, y: 96 },
          { x: 256, y: 254 },
          { x: 110, y: 254 },
          { x: 110, y: 404 },
          { x: 248, y: 404 },
          { x: 248, y: 494 },
          { x: 370, y: 494 }
        ],
        plots: [
          { x: 186, y: 175 },
          { x: 48, y: 108 },
          { x: 316, y: 175 },
          { x: 48, y: 280 },
          { x: 182, y: 328 },
          { x: 316, y: 316 },
          { x: 48, y: 384 },
          { x: 110, y: 486 },
          { x: 186, y: 486 },
          { x: 318, y: 424 }
        ],
        waves: [
          { groups: [{ type: 'rat', count: 9, interval: 0.9, hpMult: 1.1 }, { type: 'bat', count: 4, interval: 0.7, hpMult: 1.0 }] },
          { groups: [{ type: 'bat', count: 10, interval: 0.6, hpMult: 1.15 }, { type: 'slime', count: 4, interval: 1.0, hpMult: 1.15 }] },
          { groups: [{ type: 'rat', count: 10, interval: 0.75, hpMult: 1.3 }, { type: 'slime', count: 6, interval: 0.95, hpMult: 1.3 }] },
          { groups: [{ type: 'knight_rat', count: 4, interval: 1.05, hpMult: 1.25 }, { type: 'bat', count: 10, interval: 0.55, hpMult: 1.35 }] },
          { groups: [{ type: 'slime', count: 8, interval: 0.85, hpMult: 1.55 }, { type: 'knight_rat', count: 5, interval: 0.95, hpMult: 1.45 }] },
          { groups: [{ type: 'knight_rat', count: 5, interval: 0.9, hpMult: 1.6 }, { type: 'boss', count: 1, interval: 1.6, hpMult: 2.1 }], bossLabel: '👑 단풍숲 쥐대왕!' },
          { groups: [{ type: 'bat', count: 14, interval: 0.45, hpMult: 1.75 }, { type: 'slime', count: 9, interval: 0.8, hpMult: 1.8 }] },
          { groups: [{ type: 'knight_rat', count: 9, interval: 0.78, hpMult: 1.9 }, { type: 'rat', count: 12, interval: 0.6, hpMult: 1.9 }] },
          { groups: [{ type: 'slime', count: 10, interval: 0.72, hpMult: 2.15 }, { type: 'knight_rat', count: 9, interval: 0.75, hpMult: 2.1 }] },
          { groups: [{ type: 'bat', count: 16, interval: 0.4, hpMult: 2.25 }, { type: 'knight_rat', count: 10, interval: 0.7, hpMult: 2.3 }] },
          { groups: [{ type: 'knight_rat', count: 12, interval: 0.65, hpMult: 2.55 }, { type: 'slime', count: 10, interval: 0.7, hpMult: 2.55 }] },
          { groups: [{ type: 'knight_rat', count: 8, interval: 0.72, hpMult: 2.7 }, { type: 'boss', count: 1, interval: 1.8, hpMult: 5.2, livesCost: 20 }, { type: 'bat', count: 12, interval: 0.45, hpMult: 2.6 }], bossLabel: '👑 가을 숲 대왕쥐!' }
        ]
      },
      {
        id: 'fortress',
        name: '어두운 성채 관문',
        subtitle: '3단 성벽 미로 · 상급',
        theme: 'fortress',
        startGold: 280,
        path: [
          { x: -12, y: 108 },
          { x: 296, y: 108 },
          { x: 296, y: 208 },
          { x: 64, y: 208 },
          { x: 64, y: 308 },
          { x: 296, y: 308 },
          { x: 296, y: 408 },
          { x: 64, y: 408 },
          { x: 64, y: 502 },
          { x: 370, y: 502 }
        ],
        plots: [
          { x: 125, y: 158 },
          { x: 230, y: 158 },
          { x: 125, y: 258 },
          { x: 230, y: 258 },
          { x: 125, y: 358 },
          { x: 230, y: 358 },
          { x: 125, y: 455 },
          { x: 230, y: 455 },
          { x: 24, y: 258 },
          { x: 336, y: 358 }
        ],
        waves: [
          { groups: [{ type: 'rat', count: 10, interval: 0.85, hpMult: 1.15 }] },
          { groups: [{ type: 'rat', count: 10, interval: 0.8, hpMult: 1.2 }, { type: 'bat', count: 6, interval: 0.65, hpMult: 1.15 }] },
          { groups: [{ type: 'slime', count: 6, interval: 0.95, hpMult: 1.3 }, { type: 'bat', count: 8, interval: 0.6, hpMult: 1.25 }] },
          { groups: [{ type: 'knight_rat', count: 5, interval: 0.95, hpMult: 1.35 }, { type: 'rat', count: 10, interval: 0.7, hpMult: 1.4 }] },
          { groups: [{ type: 'knight_rat', count: 5, interval: 0.9, hpMult: 1.5 }, { type: 'boss', count: 1, interval: 1.6, hpMult: 1.9 }], bossLabel: '👑 성채 1관문 보스!' },
          { groups: [{ type: 'bat', count: 14, interval: 0.48, hpMult: 1.6 }, { type: 'slime', count: 9, interval: 0.82, hpMult: 1.65 }] },
          { groups: [{ type: 'knight_rat', count: 8, interval: 0.8, hpMult: 1.75 }, { type: 'slime', count: 8, interval: 0.8, hpMult: 1.75 }] },
          { groups: [{ type: 'bat', count: 16, interval: 0.42, hpMult: 1.9 }, { type: 'knight_rat', count: 9, interval: 0.75, hpMult: 1.95 }] },
          { groups: [{ type: 'rat', count: 16, interval: 0.52, hpMult: 2.15 }, { type: 'knight_rat', count: 10, interval: 0.72, hpMult: 2.1 }] },
          { groups: [{ type: 'knight_rat', count: 7, interval: 0.82, hpMult: 2.2 }, { type: 'boss', count: 1, interval: 1.7, hpMult: 3.6 }, { type: 'bat', count: 10, interval: 0.45, hpMult: 2.15 }], bossLabel: '👑 성채 2관문 보스!' },
          { groups: [{ type: 'knight_rat', count: 12, interval: 0.68, hpMult: 2.4 }, { type: 'slime', count: 11, interval: 0.7, hpMult: 2.45 }] },
          { groups: [{ type: 'bat', count: 18, interval: 0.38, hpMult: 2.6 }, { type: 'knight_rat', count: 12, interval: 0.66, hpMult: 2.65 }] },
          { groups: [{ type: 'knight_rat', count: 14, interval: 0.62, hpMult: 2.9 }, { type: 'slime', count: 12, interval: 0.66, hpMult: 2.9 }] },
          { groups: [{ type: 'knight_rat', count: 15, interval: 0.58, hpMult: 3.2 }, { type: 'bat', count: 16, interval: 0.38, hpMult: 3.1 }, { type: 'slime', count: 10, interval: 0.65, hpMult: 3.2 }] },
          { groups: [{ type: 'knight_rat', count: 10, interval: 0.7, hpMult: 3.4 }, { type: 'boss', count: 1, interval: 2.0, hpMult: 8.5, livesCost: 20 }, { type: 'slime', count: 10, interval: 0.7, hpMult: 3.4 }], bossLabel: '👑 최종 결전! 암흑 쥐대왕!' }
        ]
      }
    ]
  };

  function buildPathData(path) {
    const segments = [];
    let totalLen = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      segments.push({ a, b, len, startDist: totalLen });
      totalLen += len;
    }
    return { segments, totalLen };
  }

  function getPosOnPath(pathData, dist) {
    const d = Math.max(0, Math.min(pathData.totalLen, dist));
    const segs = pathData.segments;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (d <= seg.startDist + seg.len || i === segs.length - 1) {
        const t = seg.len > 0 ? (d - seg.startDist) / seg.len : 0;
        return {
          x: seg.a.x + (seg.b.x - seg.a.x) * t,
          y: seg.a.y + (seg.b.y - seg.a.y) * t
        };
      }
    }
    return { x: segs[0].a.x, y: segs[0].a.y };
  }

  function findClosestRoadPoint(pathData, px, py, maxRange) {
    let bestPt = { x: px, y: py };
    let bestD2 = Infinity;
    for (let i = 0; i < pathData.segments.length; i++) {
      const { a, b } = pathData.segments[i];
      const vx = b.x - a.x;
      const vy = b.y - a.y;
      const len2 = vx * vx + vy * vy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / len2)) : 0;
      const cx = a.x + vx * t;
      const cy = a.y + vy * t;
      const d2 = (cx - px) * (cx - px) + (cy - py) * (cy - py);
      if (d2 < bestD2) {
        bestD2 = d2;
        bestPt = { x: cx, y: cy };
      }
    }
    const dist = Math.sqrt(bestD2);
    if (dist > maxRange && dist > 0) {
      return {
        x: px + ((bestPt.x - px) / dist) * (maxRange - 6),
        y: py + ((bestPt.y - py) / dist) * (maxRange - 6)
      };
    }
    return bestPt;
  }

  function createGame(rngFn, opts) {
    const options = opts || {};
    const stageIdx = Math.max(0, Math.min(CONFIG.STAGES.length - 1, options.stageIndex || 0));
    const stage = CONFIG.STAGES[stageIdx];
    const pathData = buildPathData(stage.path);
    const startImmediately = options.startImmediately !== undefined ? options.startImmediately : true;

    return {
      rng: typeof rngFn === 'function' ? rngFn : Math.random,
      enableAudio: options.enableAudio !== false,
      screen: startImmediately ? 'playing' : 'title',
      stageIndex: stageIdx,
      stage,
      pathData,
      maxWave: stage.waves.length,
      lives: CONFIG.START_LIVES,
      gold: stage.startGold,
      wave: 0,
      nextWaveWait: CONFIG.INITIAL_WAIT,
      spawnQueue: [],
      spawnTimer: 0,
      plots: stage.plots.map(() => null),
      reinforcements: [],
      enemies: [],
      nextEnemyId: 1,
      nextSoldierId: 1,
      projectiles: [],
      particles: [],
      floatTexts: [],
      bubbles: [],
      toasts: [],
      meteorCooldown: 0,
      reinforceCooldown: 0,
      aimMode: null, // null | 'meteor' | 'reinforce'
      rallyModePlot: null,
      selectedPlot: null,
      speedMult: 1,
      paused: false,
      status: 'playing', // 'playing' | 'won' | 'lost'
      elapsed: 0,
      lastBubbleTime: -1,
      shakeTime: 0,
      shakeMag: 0
    };
  }

  function startStage(state, stageIdx) {
    const fresh = createGame(state.rng, {
      stageIndex: stageIdx,
      startImmediately: true,
      enableAudio: state.enableAudio
    });
    fresh.speedMult = state.speedMult || 1;
    return fresh;
  }

  function emitSfx(state, type) {
    if (state.enableAudio && typeof window !== 'undefined' && window.NyangAudio) {
      window.NyangAudio.playSfx(type);
    }
  }

  function emitMeow(state, towerType, level) {
    if (state.enableAudio && typeof window !== 'undefined' && window.NyangAudio) {
      window.NyangAudio.playMeow(towerType, level);
    }
  }

  function addToast(state, text, color) {
    state.toasts.push({ text, color: color || '#ffffff', ttl: 1.6 });
    if (state.toasts.length > 3) state.toasts.shift();
  }

  function addFloatText(state, x, y, text, color) {
    if (state.floatTexts.length >= 24) state.floatTexts.shift();
    state.floatTexts.push({ x, y, text, color: color || '#ffffff', ttl: 0.65, maxTtl: 0.65 });
  }

  function triggerShake(state, mag, dur) {
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTime = Math.max(state.shakeTime, dur);
  }

  function spawnBubble(state, x, y, text) {
    if (state.elapsed - state.lastBubbleTime < 0.25) return;
    state.lastBubbleTime = state.elapsed;
    state.bubbles.push({ x, y, text: text || '냥!', ttl: 0.45, maxTtl: 0.45 });
  }

  function getTowerCost(type) {
    return CONFIG.TOWERS[type].costs[0];
  }

  function getUpgradeCost(tower) {
    if (!tower || tower.level >= 3) return Infinity;
    return CONFIG.TOWERS[tower.type].costs[tower.level];
  }

  function getSellRefund(tower) {
    if (!tower) return 0;
    return Math.round(tower.invested * CONFIG.SELL_RATIO);
  }

  function makeSoldiers(state, tower, plotPos) {
    const tDef = CONFIG.TOWERS.knight;
    const hp = tDef.soldierHp[tower.level - 1];
    const rally = tower.rally || findClosestRoadPoint(state.pathData, plotPos.x, plotPos.y, tDef.range[tower.level - 1]);
    tower.rally = rally;
    const offsets = [{ dx: -11, dy: -4 }, { dx: 11, dy: 4 }];
    return offsets.map((o) => ({
      uid: state.nextSoldierId++,
      alive: true,
      hp,
      maxHp: hp,
      respawnTimer: 0,
      atkTimer: 0,
      targetId: null,
      x: rally.x + o.dx,
      y: rally.y + o.dy,
      slotDx: o.dx,
      slotDy: o.dy,
      swingAnim: 0
    }));
  }

  function buildTower(state, plotIdx, type) {
    if (state.status !== 'playing') return { ok: false, reason: 'ended' };
    if (plotIdx < 0 || plotIdx >= state.plots.length || state.plots[plotIdx]) {
      return { ok: false, reason: 'occupied' };
    }
    const def = CONFIG.TOWERS[type];
    if (!def) return { ok: false, reason: 'invalid' };
    const cost = def.costs[0];
    if (state.gold < cost) {
      addToast(state, '골드가 부족해요', '#f87171');
      return { ok: false, reason: 'no_gold' };
    }

    state.gold -= cost;
    const plotPos = state.stage.plots[plotIdx];
    const tower = {
      type,
      level: 1,
      invested: cost,
      cooldown: 0,
      recoil: 0,
      angle: 0,
      rally: null,
      soldiers: []
    };
    if (type === 'knight') {
      tower.soldiers = makeSoldiers(state, tower, plotPos);
    }
    state.plots[plotIdx] = tower;
    state.selectedPlot = null;

    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      state.particles.push({
        x: plotPos.x,
        y: plotPos.y,
        vx: Math.cos(a) * 45,
        vy: Math.sin(a) * 45,
        r: 3,
        color: '#fde047',
        ttl: 0.35,
        maxTtl: 0.35
      });
    }
    emitSfx(state, 'build');
    emitMeow(state, type, 1);
    return { ok: true, plotIdx, type };
  }

  function upgradeTower(state, plotIdx) {
    if (state.status !== 'playing') return { ok: false, reason: 'ended' };
    const tower = state.plots[plotIdx];
    if (!tower) return { ok: false, reason: 'empty' };
    if (tower.level >= 3) {
      addToast(state, '최고 레벨입니다!', '#fbbf24');
      return { ok: false, reason: 'max' };
    }
    const cost = getUpgradeCost(tower);
    if (state.gold < cost) {
      addToast(state, '골드가 부족해요', '#f87171');
      return { ok: false, reason: 'no_gold' };
    }
    state.gold -= cost;
    tower.invested += cost;
    tower.level += 1;

    if (tower.type === 'knight') {
      const newHp = CONFIG.TOWERS.knight.soldierHp[tower.level - 1];
      tower.soldiers.forEach((s) => {
        s.maxHp = newHp;
        if (s.alive) s.hp = newHp;
      });
    }

    const plotPos = state.stage.plots[plotIdx];
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      state.particles.push({
        x: plotPos.x,
        y: plotPos.y,
        vx: Math.cos(a) * 58,
        vy: Math.sin(a) * 58 - 12,
        r: 3.5,
        color: tower.level === 3 ? '#facc15' : '#60a5fa',
        ttl: 0.45,
        maxTtl: 0.45
      });
    }

    emitSfx(state, 'upgrade');
    emitMeow(state, tower.type, tower.level);
    addToast(state, `${CONFIG.TOWERS[tower.type].short} Lv.${tower.level} 진화!`, '#fde047');
    state.selectedPlot = null;
    return { ok: true, level: tower.level };
  }

  function sellTower(state, plotIdx) {
    if (state.status !== 'playing') return { ok: false, reason: 'ended' };
    const tower = state.plots[plotIdx];
    if (!tower) return { ok: false, reason: 'empty' };
    const refund = getSellRefund(tower);
    state.gold += refund;
    if (tower.type === 'knight') {
      const ids = new Set(tower.soldiers.map((s) => s.uid));
      for (const e of state.enemies) {
        if (ids.has(e.blockedBy)) e.blockedBy = null;
      }
    }
    state.plots[plotIdx] = null;
    if (state.selectedPlot === plotIdx) state.selectedPlot = null;
    if (state.rallyModePlot === plotIdx) state.rallyModePlot = null;
    emitSfx(state, 'sell');
    addToast(state, `판매 +${refund}💰`, '#fcd34d');
    return { ok: true, refund };
  }

  function setRally(state, plotIdx, x, y) {
    const tower = state.plots[plotIdx];
    if (!tower || tower.type !== 'knight') return false;
    const plotPos = state.stage.plots[plotIdx];
    const maxR = CONFIG.TOWERS.knight.range[tower.level - 1];
    const dx = x - plotPos.x;
    const dy = y - plotPos.y;
    const d = Math.hypot(dx, dy);
    let rx = x;
    let ry = y;
    if (d > maxR && d > 0) {
      rx = plotPos.x + (dx / d) * maxR;
      ry = plotPos.y + (dy / d) * maxR;
    }
    rx = Math.max(16, Math.min(CONFIG.WIDTH - 16, rx));
    ry = Math.max(CONFIG.FIELD_TOP + 16, Math.min(CONFIG.FIELD_BOTTOM - 16, ry));
    tower.rally = { x: rx, y: ry };
    tower.soldiers.forEach((s) => {
      s.targetId = null;
    });
    for (const e of state.enemies) {
      if (tower.soldiers.some((s) => s.uid === e.blockedBy)) {
        e.blockedBy = null;
      }
    }
    state.rallyModePlot = null;
    state.selectedPlot = null;
    emitMeow(state, 'knight', tower.level);
    return true;
  }

  function callNextWave(state) {
    if (state.status !== 'playing' || state.wave >= state.maxWave) return { ok: false };
    let bonus = 0;
    if (state.wave > 0 && state.spawnQueue.length === 0 && state.nextWaveWait > 0.5) {
      bonus = Math.max(5, Math.min(25, Math.round(state.nextWaveWait * 2)));
      state.gold += bonus;
    } else if (state.wave > 0 && state.spawnQueue.length > 0) {
      return { ok: false, reason: 'spawning' };
    }

    state.wave += 1;
    state.nextWaveWait = 0;
    const wDef = state.stage.waves[state.wave - 1];
    const queue = [];
    for (const g of wDef.groups) {
      for (let i = 0; i < g.count; i++) {
        queue.push({
          type: g.type,
          interval: g.interval,
          hpMult: g.hpMult,
          livesCost: g.livesCost || CONFIG.ENEMIES[g.type].livesCost
        });
      }
    }
    state.spawnQueue.push(...queue);
    state.spawnTimer = 0.05;

    if (wDef.bossLabel) {
      emitSfx(state, 'boss');
      triggerShake(state, 3, 0.35);
      addToast(state, wDef.bossLabel, '#f87171');
    } else {
      emitSfx(state, 'wave');
      if (bonus > 0) {
        addToast(state, `웨이브 ${state.wave} 시작! 조기 보너스 +${bonus}💰`, '#fcd34d');
      } else {
        addToast(state, `웨이브 ${state.wave} 시작!`, '#93c5fd');
      }
    }
    return { ok: true, wave: state.wave, bonus };
  }

  function castMeteor(state, x, y) {
    if (state.status !== 'playing') return { ok: false };
    if (state.meteorCooldown > 0) return { ok: false, reason: 'cooldown' };
    state.meteorCooldown = CONFIG.METEOR.cooldown;
    state.aimMode = null;

    const tx = Math.max(20, Math.min(CONFIG.WIDTH - 20, x));
    const ty = Math.max(CONFIG.FIELD_TOP + 20, Math.min(CONFIG.FIELD_BOTTOM - 20, y));

    for (let i = 0; i < CONFIG.METEOR.count; i++) {
      const ox = (state.rng() - 0.5) * 48;
      const oy = (state.rng() - 0.5) * 36;
      const landX = tx + ox;
      const landY = ty + oy;
      state.projectiles.push({
        kind: 'meteor',
        x: landX - 55,
        y: landY - 190,
        startX: landX - 55,
        startY: landY - 190,
        targetX: landX,
        targetY: landY,
        delay: i * 0.11,
        elapsed: 0,
        duration: CONFIG.METEOR.fallTime,
        dmg: CONFIG.METEOR.dmg,
        radius: CONFIG.METEOR.radius
      });
    }
    emitSfx(state, 'meteor');
    triggerShake(state, 3.5, 0.35);
    addToast(state, '☄️ 생선 유성우!', '#fb923c');
    return { ok: true };
  }

  function castReinforce(state, x, y) {
    if (state.status !== 'playing') return { ok: false };
    if (state.reinforceCooldown > 0) return { ok: false, reason: 'cooldown' };
    state.reinforceCooldown = CONFIG.REINFORCE.cooldown;
    state.aimMode = null;

    const pt = findClosestRoadPoint(state.pathData, x, y, 80);
    const offsets = [{ dx: -11, dy: -4 }, { dx: 11, dy: 4 }];
    for (const o of offsets) {
      state.reinforcements.push({
        uid: state.nextSoldierId++,
        alive: true,
        hp: CONFIG.REINFORCE.hp,
        maxHp: CONFIG.REINFORCE.hp,
        atkTimer: 0,
        targetId: null,
        anchorX: pt.x + o.dx,
        anchorY: pt.y + o.dy,
        x: pt.x + o.dx,
        y: pt.y + o.dy,
        ttl: CONFIG.REINFORCE.duration,
        swingAnim: 0
      });
    }

    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      state.particles.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(a) * 38,
        vy: Math.sin(a) * 38,
        r: 3,
        color: '#93c5fd',
        ttl: 0.32,
        maxTtl: 0.32
      });
    }
    emitSfx(state, 'reinforce');
    spawnBubble(state, pt.x, pt.y - 22, '지원 냥!');
    addToast(state, '🐾 냥이 지원군 출동! (15초)', '#60a5fa');
    return { ok: true };
  }

  function spawnEnemyFromItem(state, item) {
    const def = CONFIG.ENEMIES[item.type];
    const hp = Math.round(def.baseHp * item.hpMult);
    const pos = getPosOnPath(state.pathData, 0);
    state.enemies.push({
      id: state.nextEnemyId++,
      type: item.type,
      hp,
      maxHp: hp,
      speed: def.speed,
      gold: def.gold,
      livesCost: item.livesCost,
      atkDmg: def.atkDmg,
      radius: def.radius,
      dist: 0,
      x: pos.x,
      y: pos.y,
      slowTimer: 0,
      slowFactor: 0,
      burnTimer: 0,
      burnDps: 0,
      stunTimer: 0,
      hitFlash: 0,
      blockedBy: null,
      atkTimer: 0.4,
      animPhase: state.rng() * Math.PI * 2
    });
  }

  function damageEnemy(state, enemy, dmg, isBig) {
    if (enemy.hp <= 0) return;
    enemy.hp -= dmg;
    enemy.hitFlash = 0.11;
    if (isBig || state.rng() < 0.45) {
      addFloatText(
        state,
        enemy.x + (state.rng() - 0.5) * 10,
        enemy.y - enemy.radius - 4,
        `-${Math.round(dmg)}`,
        isBig ? '#fde047' : '#ffffff'
      );
    }
  }

  function updateTowerAttack(state, plotIdx, tower, dt) {
    if (tower.recoil > 0) tower.recoil = Math.max(0, tower.recoil - dt);
    if (tower.type === 'knight') return;

    if (tower.cooldown > 0) tower.cooldown = Math.max(0, tower.cooldown - dt);
    if (tower.cooldown > 0) return;

    const def = CONFIG.TOWERS[tower.type];
    const lvIdx = tower.level - 1;
    const range = def.range[lvIdx];
    const plotPos = state.stage.plots[plotIdx];

    let target = null;
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.hp <= 0) continue;
      const dx = e.x - plotPos.x;
      const dy = e.y - plotPos.y;
      if (dx * dx + dy * dy <= range * range) {
        if (!target || e.dist > target.dist) target = e;
      }
    }
    if (!target) return;

    tower.cooldown = def.interval[lvIdx];
    tower.recoil = 0.16;
    tower.angle = Math.atan2(target.y - plotPos.y, target.x - plotPos.x);

    const startY = plotPos.y - 14;
    if (tower.type === 'fire') {
      state.projectiles.push({
        kind: 'fireball',
        level: tower.level,
        x: plotPos.x,
        y: startY,
        targetId: target.id,
        lastX: target.x,
        lastY: target.y,
        speed: def.projSpeed,
        dmg: def.dmg[lvIdx],
        burnDps: def.burnDps[lvIdx],
        burnDur: def.burnDur
      });
      emitSfx(state, 'fire');
    } else if (tower.type === 'ice') {
      state.projectiles.push({
        kind: 'iceball',
        level: tower.level,
        x: plotPos.x,
        y: startY,
        targetId: target.id,
        lastX: target.x,
        lastY: target.y,
        speed: def.projSpeed,
        dmg: def.dmg[lvIdx],
        slowFactor: def.slowFactor[lvIdx],
        slowDur: def.slowDur[lvIdx],
        splashRadius: def.splashRadius[lvIdx],
        spin: 0
      });
      emitSfx(state, 'ice');
    } else if (tower.type === 'bomb') {
      state.projectiles.push({
        kind: 'bomb',
        level: tower.level,
        x: plotPos.x,
        y: startY,
        startX: plotPos.x,
        startY,
        targetX: target.x,
        targetY: target.y,
        elapsed: 0,
        duration: def.flightTime,
        arcHeight: def.arcHeight,
        dmg: def.dmg[lvIdx],
        splashRadius: def.splashRadius[lvIdx],
        stunDur: def.stunDur[lvIdx]
      });
    }

    emitMeow(state, tower.type, tower.level);
    spawnBubble(state, plotPos.x, plotPos.y - 28, tower.level >= 3 ? '냐옹!' : '냥!');
  }

  function updateSoldierUnit(state, s, anchorX, anchorY, dmg, interval, level, dt) {
    if (s.swingAnim > 0) s.swingAnim = Math.max(0, s.swingAnim - dt);
    if (s.atkTimer > 0) s.atkTimer = Math.max(0, s.atkTimer - dt);

    let target = null;
    if (s.targetId !== null) {
      target = state.enemies.find((e) => e.id === s.targetId && e.hp > 0);
      if (!target || Math.hypot(target.x - anchorX, target.y - anchorY) > 78) {
        if (target && target.blockedBy === s.uid) target.blockedBy = null;
        target = null;
        s.targetId = null;
      }
    }

    if (!target) {
      let best = null;
      for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - anchorX, e.y - anchorY) <= 46) {
          if (!best || (best.blockedBy !== null && e.blockedBy === null) || e.dist > best.dist) {
            best = e;
          }
        }
      }
      if (best) {
        target = best;
        s.targetId = best.id;
        if (best.blockedBy === null) best.blockedBy = s.uid;
      }
    }

    if (target) {
      const tx = target.x - 10;
      const ty = target.y;
      const dx = tx - s.x;
      const dy = ty - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const move = Math.min(dist, 95 * dt);
        s.x += (dx / dist) * move;
        s.y += (dy / dist) * move;
      } else if (s.atkTimer <= 0) {
        s.atkTimer = interval;
        s.swingAnim = 0.18;
        damageEnemy(state, target, dmg, false);
        emitMeow(state, 'knight', level);
        spawnBubble(state, s.x, s.y - 18, '냥!');
        state.particles.push({
          x: target.x,
          y: target.y,
          vx: 0,
          vy: -14,
          r: 5,
          color: '#fef08a',
          ttl: 0.18,
          maxTtl: 0.18
        });
      }
    } else {
      const dx = anchorX - s.x;
      const dy = anchorY - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 2) {
        const move = Math.min(dist, 75 * dt);
        s.x += (dx / dist) * move;
        s.y += (dy / dist) * move;
      }
      if (s.hp < s.maxHp) {
        s.hp = Math.min(s.maxHp, s.hp + s.maxHp * 0.15 * dt);
      }
    }
    return target;
  }

  function updateKnightBarracks(state, plotIdx, tower, dt) {
    const def = CONFIG.TOWERS.knight;
    const lvIdx = tower.level - 1;
    const dmg = def.dmg[lvIdx];
    const interval = def.interval[lvIdx];
    const respawnTime = def.respawn[lvIdx];
    const plotPos = state.stage.plots[plotIdx];
    const rally = tower.rally || findClosestRoadPoint(state.pathData, plotPos.x, plotPos.y, def.range[lvIdx]);
    tower.rally = rally;

    for (const s of tower.soldiers) {
      if (!s.alive) {
        s.respawnTimer -= dt;
        if (s.respawnTimer <= 0) {
          s.alive = true;
          s.hp = s.maxHp;
          s.targetId = null;
          s.x = plotPos.x;
          s.y = plotPos.y;
        }
        continue;
      }
      const target = updateSoldierUnit(state, s, rally.x + s.slotDx, rally.y + s.slotDy, dmg, interval, tower.level, dt);
      if (s.hp <= 0) {
        s.alive = false;
        s.respawnTimer = respawnTime;
        if (target && target.blockedBy === s.uid) target.blockedBy = null;
        s.targetId = null;
      }
    }
  }

  function updateReinforcements(state, dt) {
    for (let i = state.reinforcements.length - 1; i >= 0; i--) {
      const s = state.reinforcements[i];
      s.ttl -= dt;
      const target = updateSoldierUnit(
        state,
        s,
        s.anchorX,
        s.anchorY,
        CONFIG.REINFORCE.dmg,
        CONFIG.REINFORCE.interval,
        2,
        dt
      );
      if (s.hp <= 0 || s.ttl <= 0) {
        if (target && target.blockedBy === s.uid) target.blockedBy = null;
        state.reinforcements.splice(i, 1);
      }
    }
  }

  function spawnExplosion(state, x, y, radius, color, count) {
    state.particles.push({
      kind: 'ring',
      x,
      y,
      radius,
      color,
      ttl: 0.25,
      maxTtl: 0.25
    });
    for (let i = 0; i < count; i++) {
      const a = state.rng() * Math.PI * 2;
      const sp = 25 + state.rng() * 65;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 10,
        r: 2.5 + state.rng() * 3,
        color,
        ttl: 0.28 + state.rng() * 0.18,
        maxTtl: 0.46
      });
    }
  }

  function updateProjectiles(state, dt) {
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];

      if (p.kind === 'meteor') {
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        p.elapsed += dt;
        const t = Math.min(1, p.elapsed / p.duration);
        p.x = p.startX + (p.targetX - p.startX) * t;
        p.y = p.startY + (p.targetY - p.startY) * t;

        if (state.rng() < 0.7) {
          state.particles.push({
            x: p.x,
            y: p.y,
            vx: -10,
            vy: -25,
            r: 4,
            color: '#fb923c',
            ttl: 0.2,
            maxTtl: 0.2
          });
        }

        if (t >= 1) {
          for (const e of state.enemies) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - p.targetX, e.y - p.targetY) <= p.radius) {
              damageEnemy(state, e, p.dmg, true);
            }
          }
          spawnExplosion(state, p.targetX, p.targetY, p.radius, '#f97316', 12);
          triggerShake(state, 2.5, 0.14);
          state.projectiles.splice(i, 1);
        }
        continue;
      }

      if (p.kind === 'bomb') {
        p.elapsed += dt;
        const t = Math.min(1, p.elapsed / p.duration);
        p.x = p.startX + (p.targetX - p.startX) * t;
        p.groundY = p.startY + (p.targetY - p.startY) * t;
        p.y = p.groundY - Math.sin(Math.PI * t) * p.arcHeight;

        if (state.rng() < 0.55) {
          state.particles.push({
            x: p.x,
            y: p.y - 5,
            vx: (state.rng() - 0.5) * 20,
            vy: -18,
            r: 2,
            color: '#facc15',
            ttl: 0.16,
            maxTtl: 0.16
          });
        }

        if (t >= 1) {
          for (const e of state.enemies) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - p.targetX, e.y - p.targetY) <= p.splashRadius) {
              damageEnemy(state, e, p.dmg, p.level >= 2);
              if (p.stunDur > 0) e.stunTimer = Math.max(e.stunTimer, p.stunDur);
            }
          }
          spawnExplosion(state, p.targetX, p.targetY, p.splashRadius, '#fb923c', 14);
          triggerShake(state, 1.8, 0.12);
          emitSfx(state, 'bomb');
          state.projectiles.splice(i, 1);
        }
        continue;
      }

      const target = state.enemies.find((e) => e.id === p.targetId && e.hp > 0);
      if (target) {
        p.lastX = target.x;
        p.lastY = target.y;
      }
      const dx = p.lastX - p.x;
      const dy = p.lastY - p.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = p.speed * dt;
      if (p.kind === 'iceball') p.spin += dt * 10;

      if (state.rng() < 0.65) {
        state.particles.push({
          x: p.x,
          y: p.y,
          vx: (state.rng() - 0.5) * 18,
          vy: (state.rng() - 0.5) * 18,
          r: p.kind === 'fireball' ? 3 : 2.5,
          color: p.kind === 'fireball' ? '#fb923c' : '#bae6fd',
          ttl: 0.18,
          maxTtl: 0.18
        });
      }

      if (dist <= stepDist + 4) {
        if (p.kind === 'fireball') {
          if (target) {
            damageEnemy(state, target, p.dmg, p.level >= 3);
            if (p.burnDps > 0) {
              target.burnDps = Math.max(target.burnDps, p.burnDps);
              target.burnTimer = Math.max(target.burnTimer, p.burnDur);
            }
          }
          spawnExplosion(state, p.lastX, p.lastY, 16, '#fb923c', 7);
        } else if (p.kind === 'iceball') {
          if (p.splashRadius > 0) {
            for (const e of state.enemies) {
              if (e.hp <= 0) continue;
              if (Math.hypot(e.x - p.lastX, e.y - p.lastY) <= p.splashRadius) {
                damageEnemy(state, e, e.id === p.targetId ? p.dmg : p.dmg * 0.6, false);
                e.slowFactor = Math.max(e.slowFactor, p.slowFactor);
                e.slowTimer = Math.max(e.slowTimer, p.slowDur);
              }
            }
          } else if (target) {
            damageEnemy(state, target, p.dmg, false);
            target.slowFactor = Math.max(target.slowFactor, p.slowFactor);
            target.slowTimer = Math.max(target.slowTimer, p.slowDur);
          }
          spawnExplosion(state, p.lastX, p.lastY, p.splashRadius || 16, '#7dd3fc', 7);
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * stepDist;
        p.y += (dy / dist) * stepDist;
      }
    }
  }

  function step(state, rawDt) {
    if (state.screen !== 'playing' || state.status !== 'playing' || state.paused) return;
    const dt = Math.min(CONFIG.MAX_DT, Math.max(0, rawDt));
    if (dt <= 0) return;

    state.elapsed += dt;
    if (state.meteorCooldown > 0) state.meteorCooldown = Math.max(0, state.meteorCooldown - dt);
    if (state.reinforceCooldown > 0) state.reinforceCooldown = Math.max(0, state.reinforceCooldown - dt);
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - dt);
      if (state.shakeTime === 0) state.shakeMag = 0;
    }

    // 1. Wave spawn queue & countdown
    if (state.spawnQueue.length > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        const nextItem = state.spawnQueue.shift();
        spawnEnemyFromItem(state, nextItem);
        state.spawnTimer = state.spawnQueue.length > 0 ? state.spawnQueue[0].interval : 0;
        if (state.spawnQueue.length === 0 && state.wave < state.maxWave) {
          state.nextWaveWait = CONFIG.BETWEEN_WAVE_WAIT;
        }
      }
    } else if (state.wave < state.maxWave) {
      state.nextWaveWait -= dt;
      if (state.nextWaveWait <= 0) {
        callNextWave(state);
      }
    }

    // 2. Build soldier lookup for blocking (barracks + reinforcements)
    const soldierById = new Map();
    for (const t of state.plots) {
      if (t && t.type === 'knight') {
        for (const s of t.soldiers) {
          if (s.alive) soldierById.set(s.uid, s);
        }
      }
    }
    for (const r of state.reinforcements) {
      if (r.alive) soldierById.set(r.uid, r);
    }

    // 3. Update enemies
    const remainingEnemies = [];
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (e.hp <= 0) {
        state.gold += e.gold;
        addFloatText(state, e.x, e.y - 12, `+${e.gold}💰`, '#fcd34d');
        spawnExplosion(state, e.x, e.y, 14, '#fde047', 6);
        continue;
      }

      e.animPhase += dt * 8;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        if (e.slowTimer === 0) e.slowFactor = 0;
      }
      if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);
      if (e.burnTimer > 0) {
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        e.hp -= e.burnDps * dt;
        if (e.hp <= 0) {
          state.gold += e.gold;
          addFloatText(state, e.x, e.y - 12, `+${e.gold}💰`, '#fcd34d');
          spawnExplosion(state, e.x, e.y, 14, '#fb923c', 6);
          continue;
        }
      }

      let blocker = e.blockedBy !== null ? soldierById.get(e.blockedBy) : null;
      if (!blocker || blocker.targetId !== e.id) {
        e.blockedBy = null;
        blocker = null;
      }

      if (e.stunTimer > 0) {
        // Stunned
      } else if (blocker) {
        e.atkTimer -= dt;
        if (e.atkTimer <= 0) {
          e.atkTimer = 1.0;
          blocker.hp -= e.atkDmg;
        }
      } else {
        const effSpeed = e.speed * (1 - e.slowFactor);
        e.dist += effSpeed * dt;
        const pos = getPosOnPath(state.pathData, e.dist);
        e.x = pos.x;
        e.y = pos.y;
      }

      if (e.dist >= state.pathData.totalLen) {
        state.lives = Math.max(0, state.lives - e.livesCost);
        emitSfx(state, 'hurt');
        triggerShake(state, 4, 0.25);
        addToast(state, `생선 창고 피격! ❤️ -${e.livesCost}`, '#ef4444');
        if (state.lives <= 0) {
          state.status = 'lost';
          emitSfx(state, 'lose');
          return;
        }
        continue;
      }

      remainingEnemies.push(e);
    }
    state.enemies = remainingEnemies;

    // 4. Update towers, knights, reinforcements
    for (let i = 0; i < state.plots.length; i++) {
      const tower = state.plots[i];
      if (!tower) continue;
      if (tower.type === 'knight') {
        updateKnightBarracks(state, i, tower, dt);
      } else {
        updateTowerAttack(state, i, tower, dt);
      }
    }
    updateReinforcements(state, dt);

    // 5. Update projectiles
    updateProjectiles(state, dt);

    // 6. Update particles, floatTexts, bubbles, toasts
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.ttl -= dt;
      if (pt.kind !== 'ring') {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
      if (pt.ttl <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.ttl -= dt;
      ft.y -= 18 * dt;
      if (ft.ttl <= 0) state.floatTexts.splice(i, 1);
    }
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.ttl -= dt;
      b.y -= 14 * dt;
      if (b.ttl <= 0) state.bubbles.splice(i, 1);
    }
    for (let i = state.toasts.length - 1; i >= 0; i--) {
      state.toasts[i].ttl -= dt;
      if (state.toasts[i].ttl <= 0) state.toasts.splice(i, 1);
    }

    // 7. Victory check
    if (state.wave >= state.maxWave && state.spawnQueue.length === 0 && state.enemies.length === 0 && state.lives > 0) {
      state.status = 'won';
      emitSfx(state, 'win');
    }
  }

  // =========================================================================
  // Browser Canvas Rendering & Touch Input
  // =========================================================================
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
      const canvas = document.getElementById('game');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      let selectedTitleStage = 0;
      let state = createGame(Math.random, { stageIndex: 0, startImmediately: false });
      let titleClock = 0;

      function loadStageStars() {
        try {
          const raw = localStorage.getItem(CONFIG.STARS_STORAGE_KEY);
          if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr) && arr.length === CONFIG.STAGES.length) return arr;
          }
        } catch (_) {}
        return CONFIG.STAGES.map(() => 0);
      }

      let stageStars = loadStageStars();

      function saveStageStars() {
        if (state.status !== 'won') return;
        const stars = state.lives >= 18 ? 3 : state.lives >= 10 ? 2 : 1;
        if (stars > stageStars[state.stageIndex]) {
          stageStars[state.stageIndex] = stars;
          try {
            localStorage.setItem(CONFIG.STARS_STORAGE_KEY, JSON.stringify(stageStars));
          } catch (_) {}
        }
      }

      // CC0 Sprite Sheets
      const ASSETS = {
        town: new Image(),
        dungeon: new Image()
      };
      ASSETS.town.src = 'assets/tiny_town.png';
      ASSETS.dungeon.src = 'assets/tiny_dungeon.png';

      function drawSprite(sheet, col, row, dx, dy, dw, dh, opts) {
        const img = ASSETS[sheet];
        if (!img || !img.complete || img.naturalWidth === 0) return false;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (opts && (opts.rot || opts.flipX)) {
          ctx.translate(dx + dw / 2, dy + dh / 2);
          if (opts.rot) ctx.rotate(opts.rot);
          if (opts.flipX) ctx.scale(-1, 1);
          ctx.drawImage(img, col * 16, row * 16, 16, 16, -dw / 2, -dh / 2, dw, dh);
        } else {
          ctx.drawImage(img, col * 16, row * 16, 16, 16, dx, dy, dw, dh);
        }
        ctx.restore();
        return true;
      }

      function drawPixelCatEars(cx, topY, earColor, crownColor) {
        ctx.fillStyle = earColor;
        ctx.beginPath();
        ctx.moveTo(cx - 7, topY + 3);
        ctx.lineTo(cx - 8, topY - 4);
        ctx.lineTo(cx - 2, topY + 1);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx + 7, topY + 3);
        ctx.lineTo(cx + 8, topY - 4);
        ctx.lineTo(cx + 2, topY + 1);
        ctx.closePath();
        ctx.fill();

        if (crownColor) {
          ctx.fillStyle = crownColor;
          ctx.fillRect(cx - 4, topY - 3, 8, 2.5);
          ctx.fillRect(cx - 4, topY - 5, 2, 2);
          ctx.fillRect(cx - 1, topY - 6, 2, 3);
          ctx.fillRect(cx + 2, topY - 5, 2, 2);
        }
      }

      function resize() {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const scale = Math.min(vw / CONFIG.WIDTH, vh / CONFIG.HEIGHT);
        const cssW = Math.floor(CONFIG.WIDTH * scale);
        const cssH = Math.floor(CONFIG.HEIGHT * scale);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        canvas.style.width = cssW + 'px';
        canvas.style.height = cssH + 'px';
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        ctx.setTransform(canvas.width / CONFIG.WIDTH, 0, 0, canvas.height / CONFIG.HEIGHT, 0, 0);
      }

      window.addEventListener('resize', resize);
      resize();

      function toLogical(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) / rect.width) * CONFIG.WIDTH,
          y: ((clientY - rect.top) / rect.height) * CONFIG.HEIGHT
        };
      }

      function hitRect(x, y, r) {
        return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      }

      const BTN = {
        // Title screen buttons
        stageCards: [
          { x: 20, y: 214, w: 320, h: 90 },
          { x: 20, y: 314, w: 320, h: 90 },
          { x: 20, y: 414, w: 320, h: 90 }
        ],
        startBtn: { x: 40, y: 522, w: 280, h: 58 },

        // Top HUD
        speed: { x: 224, y: 15, w: 32, h: 30 },
        bgm: { x: 260, y: 15, w: 30, h: 30 },
        sfx: { x: 294, y: 15, w: 30, h: 30 },
        pause: { x: 328, y: 15, w: 26, h: 30 },

        // Bottom 3-split bar
        waveCall: { x: 10, y: 558, w: 132, h: 68 },
        meteor: { x: 148, y: 558, w: 98, h: 68 },
        reinforce: { x: 252, y: 558, w: 98, h: 68 },

        // Overlays
        resume: { x: 80, y: 285, w: 200, h: 48 },
        pauseStageSelect: { x: 80, y: 345, w: 200, h: 46 },
        restart: { x: 54, y: 360, w: 120, h: 48 },
        endStageSelect: { x: 186, y: 360, w: 120, h: 48 }
      };

      function getRadialButtons(plotIdx) {
        const p = state.stage.plots[plotIdx];
        const tower = state.plots[plotIdx];
        const clampX = (x) => Math.max(30, Math.min(CONFIG.WIDTH - 30, x));
        const clampY = (y) => Math.max(CONFIG.FIELD_TOP + 30, Math.min(CONFIG.FIELD_BOTTOM - 30, y));

        if (!tower) {
          const r = 46;
          return [
            { action: 'build', type: 'fire', x: clampX(p.x - r), y: clampY(p.y - r), rad: 23 },
            { action: 'build', type: 'ice', x: clampX(p.x + r), y: clampY(p.y - r), rad: 23 },
            { action: 'build', type: 'bomb', x: clampX(p.x - r), y: clampY(p.y + r), rad: 23 },
            { action: 'build', type: 'knight', x: clampX(p.x + r), y: clampY(p.y + r), rad: 23 }
          ];
        }

        const list = [
          { action: 'upgrade', x: clampX(p.x), y: clampY(p.y - 52), rad: 24 },
          { action: 'sell', x: clampX(p.x), y: clampY(p.y + 52), rad: 22 }
        ];
        if (tower.type === 'knight') {
          const rx = p.x < CONFIG.WIDTH / 2 ? p.x + 54 : p.x - 54;
          list.push({ action: 'rally', x: clampX(rx), y: clampY(p.y), rad: 22 });
        }
        return list;
      }

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (typeof window.NyangAudio !== 'undefined') {
          window.NyangAudio.unlock();
        }
        const pt = toLogical(e.clientX, e.clientY);
        const x = pt.x;
        const y = pt.y;

        // Title screen interactions
        if (state.screen === 'title') {
          for (let i = 0; i < BTN.stageCards.length; i++) {
            if (hitRect(x, y, BTN.stageCards[i])) {
              if (selectedTitleStage === i) {
                state = startStage(state, selectedTitleStage);
                emitSfx(state, 'wave');
              } else {
                selectedTitleStage = i;
                emitSfx(state, 'sell');
              }
              return;
            }
          }
          if (hitRect(x, y, BTN.startBtn)) {
            state = startStage(state, selectedTitleStage);
            emitSfx(state, 'wave');
          }
          return;
        }

        if (state.status !== 'playing') {
          if (hitRect(x, y, BTN.restart)) {
            state = startStage(state, state.stageIndex);
          } else if (hitRect(x, y, BTN.endStageSelect)) {
            state = createGame(Math.random, { stageIndex: state.stageIndex, startImmediately: false });
          }
          return;
        }

        if (state.paused) {
          if (hitRect(x, y, BTN.resume) || hitRect(x, y, BTN.pause)) {
            state.paused = false;
          } else if (hitRect(x, y, BTN.pauseStageSelect)) {
            state = createGame(Math.random, { stageIndex: state.stageIndex, startImmediately: false });
          }
          return;
        }

        // Top HUD buttons
        if (hitRect(x, y, BTN.speed)) {
          state.speedMult = state.speedMult === 1 ? 2 : 1;
          return;
        }
        if (hitRect(x, y, BTN.bgm) && window.NyangAudio) {
          const on = window.NyangAudio.toggleBGM();
          addToast(state, on ? '🎵 BGM 켜짐' : '🎵 BGM 꺼짐', '#93c5fd');
          return;
        }
        if (hitRect(x, y, BTN.sfx) && window.NyangAudio) {
          const on = window.NyangAudio.toggleSFX();
          addToast(state, on ? '🔊 효과음 켜짐' : '🔇 효과음 꺼짐', '#93c5fd');
          return;
        }
        if (hitRect(x, y, BTN.pause)) {
          state.paused = true;
          return;
        }

        // Bottom Bar
        if (hitRect(x, y, BTN.waveCall)) {
          callNextWave(state);
          return;
        }
        if (hitRect(x, y, BTN.meteor)) {
          if (state.meteorCooldown <= 0) {
            state.aimMode = state.aimMode === 'meteor' ? null : 'meteor';
            state.selectedPlot = null;
            state.rallyModePlot = null;
            if (state.aimMode === 'meteor') addToast(state, '유성우 낙하 지점을 탭하세요!', '#fb923c');
          } else {
            addToast(state, `유성우 대기: ${Math.ceil(state.meteorCooldown)}초`, '#94a3b8');
          }
          return;
        }
        if (hitRect(x, y, BTN.reinforce)) {
          if (state.reinforceCooldown <= 0) {
            state.aimMode = state.aimMode === 'reinforce' ? null : 'reinforce';
            state.selectedPlot = null;
            state.rallyModePlot = null;
            if (state.aimMode === 'reinforce') addToast(state, '지원군 배치할 길 위치를 탭하세요!', '#60a5fa');
          } else {
            addToast(state, `지원군 대기: ${Math.ceil(state.reinforceCooldown)}초`, '#94a3b8');
          }
          return;
        }

        // Skill targeting
        if (state.aimMode === 'meteor' && y >= CONFIG.FIELD_TOP && y <= CONFIG.FIELD_BOTTOM) {
          castMeteor(state, x, y);
          return;
        }
        if (state.aimMode === 'reinforce' && y >= CONFIG.FIELD_TOP && y <= CONFIG.FIELD_BOTTOM) {
          castReinforce(state, x, y);
          return;
        }

        // Knight rally targeting
        if (state.rallyModePlot !== null && y >= CONFIG.FIELD_TOP && y <= CONFIG.FIELD_BOTTOM) {
          setRally(state, state.rallyModePlot, x, y);
          return;
        }

        // Radial menu buttons
        if (state.selectedPlot !== null) {
          const radBtns = getRadialButtons(state.selectedPlot);
          for (const b of radBtns) {
            if (Math.hypot(x - b.x, y - b.y) <= b.rad + 4) {
              if (b.action === 'build') {
                buildTower(state, state.selectedPlot, b.type);
              } else if (b.action === 'upgrade') {
                upgradeTower(state, state.selectedPlot);
              } else if (b.action === 'sell') {
                sellTower(state, state.selectedPlot);
              } else if (b.action === 'rally') {
                state.rallyModePlot = state.selectedPlot;
                state.selectedPlot = null;
                addToast(state, '기사냥 집결 위치를 탭하세요!', '#facc15');
              }
              return;
            }
          }
        }

        // Plot tap
        for (let i = 0; i < state.stage.plots.length; i++) {
          const p = state.stage.plots[i];
          if (Math.hypot(x - p.x, y - p.y) <= 23) {
            state.selectedPlot = state.selectedPlot === i ? null : i;
            return;
          }
        }

        state.selectedPlot = null;
      });

      function roundRect(x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      }

      function drawButton(rect, bg, border, label, sublabel, disabled) {
        ctx.save();
        roundRect(rect.x, rect.y, rect.w, rect.h, 10);
        ctx.fillStyle = disabled ? '#334155' : bg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = disabled ? '#475569' : border;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = disabled ? '#64748b' : '#ffffff';
        if (sublabel) {
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 - 9);
          ctx.font = 'bold 10.5px sans-serif';
          ctx.fillStyle = disabled ? '#64748b' : '#fde68a';
          ctx.fillText(sublabel, rect.x + rect.w / 2, rect.y + rect.h / 2 + 10);
        } else {
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2);
        }
        ctx.restore();
      }

      function isPointNearRoad(px, py, pad) {
        const segs = state.pathData.segments;
        for (let i = 0; i < segs.length; i++) {
          const { a, b } = segs[i];
          const vx = b.x - a.x;
          const vy = b.y - a.y;
          const len2 = vx * vx + vy * vy;
          const t = len2 > 0 ? Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / len2)) : 0;
          const cx = a.x + vx * t;
          const cy = a.y + vy * t;
          if (Math.hypot(px - cx, py - cy) <= pad) return true;
        }
        return false;
      }

      const STAGE_SCENERY = {
        meadow: {
          trees: [
            { x: 36, y: 84, autumn: false }, { x: 318, y: 82, autumn: true },
            { x: 42, y: 204, autumn: false }, { x: 326, y: 314, autumn: true },
            { x: 38, y: 462, autumn: false }, { x: 185, y: 518, autumn: false }
          ],
          mushrooms: [{ x: 242, y: 90 }, { x: 44, y: 404 }, { x: 146, y: 516 }]
        },
        autumn: {
          trees: [
            { x: 24, y: 215, autumn: true }, { x: 326, y: 102, autumn: true },
            { x: 332, y: 245, autumn: false }, { x: 184, y: 280, autumn: true },
            { x: 32, y: 486, autumn: true }, { x: 282, y: 526, autumn: false }
          ],
          mushrooms: [{ x: 186, y: 132 }, { x: 182, y: 368 }, { x: 292, y: 374 }]
        },
        fortress: {
          trees: [],
          mushrooms: []
        }
      };

      function drawMap() {
        const theme = state.stage.theme;
        const path = state.stage.path;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, CONFIG.FIELD_TOP, CONFIG.WIDTH, CONFIG.FIELD_BOTTOM - CONFIG.FIELD_TOP);
        ctx.clip();

        ctx.fillStyle = theme === 'fortress' ? '#334155' : theme === 'autumn' ? '#5e7f34' : '#6abe30';
        ctx.fillRect(0, CONFIG.FIELD_TOP, CONFIG.WIDTH, CONFIG.FIELD_BOTTOM - CONFIG.FIELD_TOP);

        const tw = 20;
        const cols = 18;
        const rows = 25;
        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const tx = gx * tw;
            const ty = CONFIG.FIELD_TOP + gy * tw;
            const hash = (gx * 7 + gy * 13) % 11;
            if (theme === 'fortress') {
              const dRow = hash === 0 ? 2 : hash <= 2 ? 1 : 0;
              drawSprite('dungeon', 0, dRow, tx, ty, tw, tw);
              ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
              ctx.fillRect(tx, ty, tw, tw);
            } else {
              const grassCol = hash === 0 ? 2 : hash <= 3 ? 1 : 0;
              drawSprite('town', grassCol, 0, tx, ty, tw, tw);
              if (theme === 'autumn') {
                ctx.fillStyle = 'rgba(180, 83, 9, 0.20)';
                ctx.fillRect(tx, ty, tw, tw);
              }
            }
          }
        }

        // Road rendering
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = theme === 'fortress' ? '#1e293b' : '#4f6d31';
        ctx.lineWidth = 38;
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();

        ctx.strokeStyle = theme === 'fortress' ? '#475569' : '#b48050';
        ctx.lineWidth = 32;
        ctx.stroke();

        ctx.strokeStyle = theme === 'fortress' ? '#94a3b8' : '#d9a066';
        ctx.lineWidth = 26;
        ctx.stroke();

        for (let gy = 0; gy < rows; gy++) {
          for (let gx = 0; gx < cols; gx++) {
            const cx = gx * tw + tw / 2;
            const cy = CONFIG.FIELD_TOP + gy * tw + tw / 2;
            if (isPointNearRoad(cx, cy, 13)) {
              if (theme === 'fortress') {
                drawSprite('town', 1, 9, gx * tw, CONFIG.FIELD_TOP + gy * tw, tw, tw);
                ctx.fillStyle = 'rgba(71, 85, 105, 0.25)';
                ctx.fillRect(gx * tw, CONFIG.FIELD_TOP + gy * tw, tw, tw);
              } else {
                drawSprite('town', 1, 2, gx * tw, CONFIG.FIELD_TOP + gy * tw, tw, tw);
              }
              if ((gx + gy) % 4 === 0) {
                ctx.fillStyle = theme === 'fortress' ? 'rgba(30, 41, 59, 0.28)' : 'rgba(139, 94, 60, 0.28)';
                ctx.beginPath();
                ctx.arc(cx + 3, cy + 2, 2.5, 0, Math.PI * 2);
                ctx.arc(cx - 4, cy - 3, 1.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }

        // Theme scenery props
        if (theme === 'fortress') {
          // Red fortress banners & battlements on clear flanks
          drawSprite('dungeon', 5, 2, 16, 144, 20, 20);
          drawSprite('dungeon', 5, 2, 326, 238, 20, 20);
          drawSprite('dungeon', 5, 2, 16, 344, 20, 20);
          drawSprite('town', 6, 8, 150, 66, 20, 18);
          drawSprite('town', 6, 8, 170, 66, 20, 18);
          drawSprite('town', 6, 8, 190, 66, 20, 18);
        } else {
          const sc = STAGE_SCENERY[theme];
          for (const m of sc.mushrooms) {
            drawSprite('town', 5, 2, m.x - 9, m.y - 9, 18, 18);
          }
          for (const tr of sc.trees) {
            const col = tr.autumn ? 3 : 4;
            drawSprite('town', col, 0, tr.x - 10, tr.y - 22, 20, 20);
            drawSprite('town', col, 1, tr.x - 10, tr.y - 2, 20, 20);
          }
        }

        // Entrance gate at path[0]
        const startPt = path[0];
        drawSprite('town', 3, 9, 2, startPt.y - 24, 16, 16);
        drawSprite('town', 4, 9, 18, startPt.y - 24, 16, 16);
        drawSprite('town', 3, 10, 2, startPt.y - 8, 16, 16);
        drawSprite('town', 4, 10, 18, startPt.y - 8, 16, 16);

        // Exit Fish Warehouse Cottage at path[last]
        const endPt = path[path.length - 1];
        drawSprite('town', 4, 4, 316, endPt.y - 34, 20, 18);
        drawSprite('town', 6, 4, 336, endPt.y - 34, 20, 18);
        drawSprite('town', 4, 6, 316, endPt.y - 16, 20, 18);
        drawSprite('town', 5, 6, 336, endPt.y - 16, 20, 18);
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('🐟', 336, endPt.y + 12);

        ctx.restore();
      }

      function drawTower(plotIdx, tower) {
        const p = state.stage.plots[plotIdx];
        const lv = tower.level;
        const bounce = tower.recoil > 0 ? Math.sin((tower.recoil / 0.16) * Math.PI) * 4 : 0;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 16, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        if (lv === 3) {
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 14, 20, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (tower.type === 'knight') {
          if (lv === 1) {
            drawSprite('town', 1, 6, p.x - 14, p.y - 4, 28, 22);
            drawSprite('town', 8, 7, p.x - 16, p.y - 18, 32, 18);
          } else if (lv === 2) {
            drawSprite('dungeon', 5, 2, p.x - 15, p.y - 6, 30, 24);
            drawSprite('town', 8, 7, p.x - 17, p.y - 20, 34, 18);
          } else {
            drawSprite('town', 3, 9, p.x - 17, p.y - 10, 17, 14);
            drawSprite('town', 4, 9, p.x, p.y - 10, 17, 14);
            drawSprite('town', 3, 10, p.x - 17, p.y + 4, 17, 14);
            drawSprite('town', 4, 10, p.x, p.y + 4, 17, 14);
            drawSprite('dungeon', 5, 2, p.x - 9, p.y - 22, 18, 16);
          }
          drawSprite('dungeon', lv === 3 ? 11 : 5, 8, p.x - 6, p.y + 2, 12, 12);
        } else {
          if (lv === 1) {
            drawSprite('town', 1, 6, p.x - 14, p.y - 5, 28, 22);
          } else if (lv === 2) {
            drawSprite('town', 5, 6, p.x - 14, p.y - 3, 28, 20);
            drawSprite('town', 6, 8, p.x - 16, p.y - 13, 32, 14);
          } else {
            drawSprite('town', 3, 9, p.x - 16, p.y - 8, 16, 13);
            drawSprite('town', 4, 9, p.x, p.y - 8, 16, 13);
            drawSprite('town', 3, 10, p.x - 16, p.y + 5, 16, 13);
            drawSprite('town', 4, 10, p.x, p.y + 5, 16, 13);
            drawSprite('town', 6, 8, p.x - 17, p.y - 16, 34, 12);
          }

          const cy = (lv === 3 ? p.y - 30 : lv === 2 ? p.y - 26 : p.y - 22) - bounce;
          if (tower.type === 'fire') {
            const charCol = lv === 1 ? 3 : lv === 2 ? 0 : 3;
            const charRow = lv === 1 ? 9 : lv === 2 ? 7 : 9;
            drawSprite('dungeon', charCol, charRow, p.x - 11, cy, 22, 22);
            drawPixelCatEars(p.x, cy + 2, '#fb923c', lv === 3 ? '#facc15' : null);
            drawSprite('dungeon', 9, 10, p.x + 6, cy + 4, 13, 13);
          } else if (tower.type === 'ice') {
            const charCol = lv === 1 ? 3 : 4;
            drawSprite('dungeon', charCol, 8, p.x - 11, cy, 22, 22);
            drawPixelCatEars(p.x, cy + 2, '#bae6fd', lv === 3 ? '#38bdf8' : null);
            drawSprite('dungeon', 10, 10, p.x + 6, cy + 4, 13, 13);
          } else if (tower.type === 'bomb') {
            const charCol = lv === 1 ? 2 : 3;
            drawSprite('dungeon', charCol, 7, p.x - 11, cy, 22, 22);
            drawPixelCatEars(p.x, cy + 2, '#cbd5e1', lv === 3 ? '#facc15' : null);
            drawSprite('town', 9, 8, p.x + 7, cy + 6, 13, 13);
            if (lv === 3) {
              drawSprite('town', 9, 8, p.x - 20, cy + 6, 13, 13);
            }
          }

          if (lv === 3) {
            const orbCount = tower.type === 'ice' ? 3 : 2;
            for (let o = 0; o < orbCount; o++) {
              const ang = state.elapsed * 3.2 + (o * Math.PI * 2) / orbCount;
              const ox = p.x + Math.cos(ang) * 23 - 6;
              const oy = p.y - 6 + Math.sin(ang) * 9 - 6;
              if (tower.type === 'fire') drawSprite('dungeon', 7, 9, ox, oy, 12, 12);
              else if (tower.type === 'ice') drawSprite('dungeon', 8, 9, ox, oy, 12, 12);
              else drawSprite('town', 9, 8, ox, oy, 12, 12);
            }
          }
        }

        for (let s = 0; s < lv; s++) {
          const sx = p.x - ((lv - 1) * 7) / 2 + s * 7;
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(sx, p.y + 20, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      function drawPlotsAndTowers() {
        for (let i = 0; i < state.stage.plots.length; i++) {
          const p = state.stage.plots[i];
          const tower = state.plots[i];
          const isSel = state.selectedPlot === i;

          if (!tower) {
            if (state.stage.theme === 'fortress') {
              drawSprite('town', 1, 9, p.x - 13, p.y - 9, 26, 22);
            } else {
              drawSprite('town', 7, 3, p.x - 14, p.y - 10, 28, 24);
            }
            ctx.strokeStyle = isSel ? '#facc15' : '#fef08a';
            ctx.lineWidth = isSel ? 2.2 : 1.3;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 3, 17, 12, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#0f172a';
            ctx.fillText('+', p.x + 1, p.y + 4);
            ctx.fillStyle = '#fef08a';
            ctx.fillText('+', p.x, p.y + 3);
          } else {
            if (isSel || state.rallyModePlot === i) {
              const range = CONFIG.TOWERS[tower.type].range[tower.level - 1];
              ctx.save();
              ctx.beginPath();
              ctx.arc(p.x, p.y, range, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
              ctx.fill();
              ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
              ctx.lineWidth = 1.5;
              ctx.setLineDash([5, 4]);
              ctx.stroke();
              ctx.restore();
            }
            drawTower(i, tower);
          }
        }
      }

      function drawSoldierSprite(s, lv, isReinforce) {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 8, 7, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isReinforce) {
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(s.x, s.y + 6, 8, 3.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        const kCol = isReinforce ? 1 : lv === 1 ? 2 : lv === 2 ? 1 : 0;
        drawSprite('dungeon', kCol, 8, s.x - 9, s.y - 10, 18, 18);
        drawPixelCatEars(s.x, s.y - 9, isReinforce ? '#93c5fd' : lv === 3 ? '#fef08a' : '#e2e8f0', lv === 3 ? '#facc15' : null);

        if (s.swingAnim > 0) {
          drawSprite('dungeon', lv === 3 ? 11 : 8, 8, s.x + 2, s.y - 10, 13, 13, { rot: 0.65 });
        }

        const bw = 16;
        const ratio = Math.max(0, s.hp / s.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(s.x - bw / 2, s.y - 16, bw, 3);
        ctx.fillStyle = isReinforce ? '#60a5fa' : '#38bdf8';
        ctx.fillRect(s.x - bw / 2, s.y - 16, bw * ratio, 3);
      }

      function drawKnights() {
        for (const t of state.plots) {
          if (!t || t.type !== 'knight') continue;
          if (t.rally && state.selectedPlot !== null && state.plots[state.selectedPlot] === t) {
            ctx.font = '13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🚩', t.rally.x, t.rally.y - 12);
          }
          for (const s of t.soldiers) {
            if (s.alive) drawSoldierSprite(s, t.level, false);
          }
        }
        for (const r of state.reinforcements) {
          if (r.alive) drawSoldierSprite(r, 2, true);
        }
      }

      function drawEnemies() {
        for (const e of state.enemies) {
          const bounce = Math.abs(Math.sin(e.animPhase)) * 2.5;
          const r = e.radius;

          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.beginPath();
          ctx.ellipse(e.x, e.y + r * 0.7, r * 0.9, r * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();

          const ey = e.y - bounce;
          let drawn = false;
          if (e.type === 'rat') drawn = drawSprite('dungeon', 3, 10, e.x - 11, ey - 11, 22, 22);
          else if (e.type === 'bat') drawn = drawSprite('dungeon', 0, 10, e.x - 11, ey - 11, 22, 22);
          else if (e.type === 'slime') drawn = drawSprite('dungeon', 0, 9, e.x - 12, ey - 12, 24, 24);
          else if (e.type === 'knight_rat') {
            drawn = drawSprite('dungeon', 4, 10, e.x - 12, ey - 12, 24, 24);
            drawSprite('dungeon', 6, 8, e.x + 2, ey - 3, 11, 11);
          } else if (e.type === 'boss') {
            drawn = drawSprite('dungeon', 4, 10, e.x - 18, ey - 18, 36, 36);
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(e.x - 8, ey - 14);
            ctx.lineTo(e.x - 6, ey - 22);
            ctx.lineTo(e.x, ey - 17);
            ctx.lineTo(e.x + 6, ey - 22);
            ctx.lineTo(e.x + 8, ey - 14);
            ctx.closePath();
            ctx.fill();
          }

          if (!drawn) {
            ctx.fillStyle = e.type === 'boss' ? '#7e22ce' : '#9ca3af';
            ctx.beginPath();
            ctx.arc(e.x, ey, r, 0, Math.PI * 2);
            ctx.fill();
          }

          if (e.slowTimer > 0) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(e.x, ey, r + 1, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (e.burnTimer > 0) {
            ctx.fillStyle = '#fb923c';
            ctx.beginPath();
            ctx.arc(e.x + r * 0.55, ey - r * 0.45, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          if (e.hitFlash > 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.arc(e.x, ey, r, 0, Math.PI * 2);
            ctx.fill();
          }

          const bw = e.type === 'boss' ? 36 : 22;
          const by = ey - r - 7;
          const ratio = Math.max(0, Math.min(1, e.hp / e.maxHp));
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(e.x - bw / 2, by, bw, 4);
          ctx.fillStyle = e.type === 'boss' ? '#f43f5e' : '#22c55e';
          ctx.fillRect(e.x - bw / 2, by, bw * ratio, 4);
        }
      }

      function drawProjectilesAndParticles() {
        for (const p of state.projectiles) {
          if (p.kind === 'fireball') {
            const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 10);
            grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
            grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.65)');
            grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
            ctx.fill();
            drawSprite('dungeon', 7, 9, p.x - 8, p.y - 8, 16, 16);
          } else if (p.kind === 'iceball') {
            drawSprite('dungeon', 8, 9, p.x - 8, p.y - 8, 16, 16, { rot: p.spin });
          } else if (p.kind === 'bomb') {
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.groundY || p.y + 12, 6, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            drawSprite('town', 9, 8, p.x - 9, p.y - 9, 18, 18, { rot: (p.elapsed || 0) * 6 });
          } else if (p.kind === 'meteor') {
            if (p.delay > 0) continue;
            ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(p.targetX, p.targetY, 16, 0, Math.PI * 2);
            ctx.stroke();

            const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 15);
            grad.addColorStop(0, 'rgba(254, 249, 195, 0.9)');
            grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.7)');
            grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
            ctx.fill();
            drawSprite('dungeon', 7, 9, p.x - 11, p.y - 11, 22, 22);
          }
        }

        for (const pt of state.particles) {
          const alpha = Math.max(0, pt.ttl / pt.maxTtl);
          ctx.save();
          ctx.globalAlpha = alpha;
          if (pt.kind === 'ring') {
            const prog = 1 - alpha;
            ctx.strokeStyle = pt.color;
            ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.radius * (0.35 + 0.65 * prog), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Floating damage & gold numbers
        for (const ft of state.floatTexts) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (ft.ttl / ft.maxTtl) * 1.3);
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
          ctx.fillStyle = ft.color;
          ctx.fillText(ft.text, ft.x, ft.y);
          ctx.restore();
        }

        for (const b of state.bubbles) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (b.ttl / b.maxTtl) * 1.4);
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#0f172a';
          ctx.fillText(b.text, b.x + 1, b.y + 1);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(b.text, b.x, b.y);
          ctx.restore();
        }
      }

      function drawRadialMenu() {
        if (state.selectedPlot === null) return;
        const p = state.stage.plots[state.selectedPlot];
        const tower = state.plots[state.selectedPlot];
        const btns = getRadialButtons(state.selectedPlot);

        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 46, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        for (const b of btns) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);

          if (b.action === 'build') {
            const def = CONFIG.TOWERS[b.type];
            const cost = def.costs[0];
            const afford = state.gold >= cost;
            ctx.fillStyle = afford ? '#1e293b' : '#334155';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = afford ? def.color : '#64748b';
            ctx.stroke();

            if (b.type === 'fire') drawSprite('dungeon', 3, 9, b.x - 9, b.y - 15, 18, 18);
            else if (b.type === 'ice') drawSprite('dungeon', 3, 8, b.x - 9, b.y - 15, 18, 18);
            else if (b.type === 'bomb') drawSprite('town', 9, 8, b.x - 9, b.y - 15, 18, 18);
            else drawSprite('dungeon', 2, 8, b.x - 9, b.y - 15, 18, 18);

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillStyle = afford ? '#fde047' : '#94a3b8';
            ctx.fillText(`${cost}`, b.x, b.y + 12);
          } else if (b.action === 'upgrade') {
            const isMax = tower.level >= 3;
            const cost = getUpgradeCost(tower);
            const afford = !isMax && state.gold >= cost;
            ctx.fillStyle = isMax ? '#334155' : afford ? '#047857' : '#334155';
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = isMax ? '#94a3b8' : afford ? '#34d399' : '#64748b';
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(isMax ? 'MAX' : `⬆️Lv${tower.level + 1}`, b.x, b.y - 5);
            if (!isMax) {
              ctx.font = 'bold 10px sans-serif';
              ctx.fillStyle = afford ? '#fde047' : '#fca5a5';
              ctx.fillText(`${cost}💰`, b.x, b.y + 9);
            }
          } else if (b.action === 'sell') {
            const refund = getSellRefund(tower);
            ctx.fillStyle = '#9a3412';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#fb923c';
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('판매', b.x, b.y - 5);
            ctx.fillStyle = '#fde047';
            ctx.fillText(`+${refund}`, b.x, b.y + 8);
          } else if (b.action === 'rally') {
            ctx.fillStyle = '#1d4ed8';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#93c5fd';
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = '14px sans-serif';
            ctx.fillText('🚩', b.x, b.y - 4);
            ctx.font = 'bold 9px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('집결', b.x, b.y + 9);
          }
          ctx.restore();
        }
      }

      function drawFieldTopCard() {
        // Boss HP bar takes priority if a boss is alive
        const boss = state.enemies.find((e) => e.type === 'boss' && e.hp > 0);
        if (boss) {
          roundRect(24, 68, 312, 26, 8);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fill();
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#fecdd3';
          ctx.fillText('👑 쥐대왕', 34, 81);

          const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(100, 75, 224, 12);
          ctx.fillStyle = '#e11d48';
          ctx.fillRect(100, 75, 224 * ratio, 12);
          ctx.font = 'bold 9.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp}`, 212, 81);
          return;
        }

        // Tower detail info card when a built tower is selected
        if (state.selectedPlot !== null && state.plots[state.selectedPlot]) {
          const t = state.plots[state.selectedPlot];
          const def = CONFIG.TOWERS[t.type];
          const lv = t.level;
          const dmg = def.dmg[lv - 1];
          const nextDmg = lv < 3 ? ` → ${def.dmg[lv]}` : ' (MAX)';
          const rng = def.range[lv - 1];

          roundRect(14, 68, 332, 36, 9);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.fill();
          ctx.strokeStyle = def.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`${def.emoji} ${def.name} Lv.${lv}`, 24, 80);

          ctx.font = '10.5px sans-serif';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(`공격력 ${dmg}${nextDmg} · 사거리 ${rng} · ${def.desc}`, 24, 95);
        }
      }

      function drawHUD() {
        ctx.fillStyle = '#1e1b18';
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HUD_HEIGHT);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, CONFIG.HUD_HEIGHT);
        ctx.lineTo(CONFIG.WIDTH, CONFIG.HUD_HEIGHT);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillStyle = state.lives <= 5 ? '#f87171' : '#fca5a5';
        ctx.fillText(`❤️${state.lives}`, 10, 22);

        ctx.fillStyle = '#fcd34d';
        ctx.fillText(`💰${state.gold}`, 72, 22);

        ctx.fillStyle = '#f8fafc';
        ctx.fillText(`W ${state.wave}/${state.maxWave}`, 148, 22);

        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(`${state.stage.name}`, 12, 46);

        drawButton(BTN.speed, state.speedMult === 2 ? '#0284c7' : '#292524', '#38bdf8', `x${state.speedMult}`, null, false);
        const bgmOn = window.NyangAudio ? window.NyangAudio.bgmEnabled : true;
        const sfxOn = window.NyangAudio ? window.NyangAudio.sfxEnabled : true;
        drawButton(BTN.bgm, bgmOn ? '#047857' : '#292524', bgmOn ? '#34d399' : '#64748b', '🎵', null, false);
        drawButton(BTN.sfx, sfxOn ? '#047857' : '#292524', sfxOn ? '#34d399' : '#64748b', '🔊', null, false);
        drawButton(BTN.pause, '#292524', '#78716c', '⏸', null, false);
      }

      function getNextWavePreview() {
        if (state.wave >= state.maxWave) return '';
        const wDef = state.stage.waves[state.wave];
        const icons = new Set();
        for (const g of wDef.groups) icons.add(CONFIG.ENEMIES[g.type].icon);
        return Array.from(icons).join('');
      }

      function drawBottomBar() {
        ctx.fillStyle = '#1e1b18';
        ctx.fillRect(0, CONFIG.BOTTOM_TOP, CONFIG.WIDTH, CONFIG.HEIGHT - CONFIG.BOTTOM_TOP);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, CONFIG.BOTTOM_TOP);
        ctx.lineTo(CONFIG.WIDTH, CONFIG.BOTTOM_TOP);
        ctx.stroke();

        const canCall = state.wave < state.maxWave && state.spawnQueue.length === 0;
        const preview = getNextWavePreview();
        let wLabel = '⚔️ 다음 웨이브';
        let wSub = '';
        if (state.wave === 0) {
          wLabel = `⚔️ 1W 시작 ${preview}`;
          wSub = `${Math.ceil(state.nextWaveWait)}초 후 자동`;
        } else if (state.wave >= state.maxWave) {
          wLabel = '👑 최종 웨이브';
          wSub = `남은 적 ${state.enemies.length}`;
        } else if (!canCall) {
          wLabel = `⚔️ W${state.wave} 진행 중`;
          wSub = `대기 ${state.spawnQueue.length}기`;
        } else {
          const bonus = Math.max(5, Math.min(25, Math.round(state.nextWaveWait * 2)));
          wLabel = `⚔️ W${state.wave + 1} ${preview}`;
          wSub = `+${bonus}💰 (${Math.ceil(state.nextWaveWait)}s)`;
        }
        drawButton(BTN.waveCall, '#b45309', '#fbbf24', wLabel, wSub, !canCall && state.wave > 0);

        const mReady = state.meteorCooldown <= 0;
        drawButton(
          BTN.meteor,
          state.aimMode === 'meteor' ? '#ea580c' : mReady ? '#991b1b' : '#334155',
          state.aimMode === 'meteor' ? '#fde047' : '#f97316',
          state.aimMode === 'meteor' ? '🎯 위치 탭' : '☄️ 유성우',
          mReady ? '광역 화염' : `${Math.ceil(state.meteorCooldown)}s`,
          !mReady
        );

        const rReady = state.reinforceCooldown <= 0;
        drawButton(
          BTN.reinforce,
          state.aimMode === 'reinforce' ? '#2563eb' : rReady ? '#1e40af' : '#334155',
          state.aimMode === 'reinforce' ? '#fde047' : '#60a5fa',
          state.aimMode === 'reinforce' ? '🎯 길 탭' : '🐾 지원군',
          rReady ? '기사 2기' : `${Math.ceil(state.reinforceCooldown)}s`,
          !rReady
        );
      }

      function drawToasts() {
        for (let i = 0; i < state.toasts.length; i++) {
          const t = state.toasts[i];
          const y = 114 + i * 26;
          ctx.save();
          ctx.globalAlpha = Math.min(1, t.ttl * 1.5);
          roundRect(45, y - 12, 270, 22, 8);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
          ctx.fill();
          ctx.strokeStyle = t.color;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, CONFIG.WIDTH / 2, y - 1);
          ctx.restore();
        }
      }

      function drawTitleScreen() {
        // Sky & grass hero banner
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

        // Banner meadow & castle showcase (y 0..198)
        ctx.fillStyle = '#366934';
        ctx.fillRect(0, 0, CONFIG.WIDTH, 196);
        for (let gx = 0; gx < 18; gx++) {
          for (let gy = 0; gy < 7; gy++) {
            drawSprite('town', (gx + gy) % 3, 0, gx * 20, gy * 20, 20, 20);
          }
        }
        // Dirt strip
        for (let gx = 0; gx < 18; gx++) {
          drawSprite('town', 1, 2, gx * 20, 140, 20, 20);
        }
        // Center castle & 4 guardian cat heroes
        drawSprite('town', 3, 9, 146, 76, 34, 28);
        drawSprite('town', 4, 9, 180, 76, 34, 28);
        drawSprite('town', 3, 10, 146, 104, 34, 28);
        drawSprite('town', 4, 10, 180, 104, 34, 28);

        const bounce = Math.abs(Math.sin(titleClock * 3)) * 3;
        drawSprite('dungeon', 3, 9, 64, 114 - bounce, 28, 28);
        drawPixelCatEars(78, 116 - bounce, '#fb923c', '#facc15');
        drawSprite('dungeon', 4, 8, 116, 114 - bounce, 28, 28);
        drawPixelCatEars(130, 116 - bounce, '#bae6fd', '#38bdf8');
        drawSprite('dungeon', 3, 7, 214, 114 - bounce, 28, 28);
        drawPixelCatEars(228, 116 - bounce, '#cbd5e1', '#facc15');
        drawSprite('dungeon', 0, 8, 268, 114 - bounce, 28, 28);
        drawPixelCatEars(282, 116 - bounce, '#fef08a', '#facc15');

        // Title header card
        roundRect(24, 18, 312, 54, 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 21px sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText('👑 냥법사 왕국 디펜스', CONFIG.WIDTH / 2, 38);
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('Kingdom Rush Style · 3단 진화 & 젤다풍 마을 BGM', CONFIG.WIDTH / 2, 58);

        // Stage selection cards
        ctx.font = 'bold 13px sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('스테이지를 선택하세요', CONFIG.WIDTH / 2, 198);

        for (let i = 0; i < CONFIG.STAGES.length; i++) {
          const st = CONFIG.STAGES[i];
          const r = BTN.stageCards[i];
          const isSel = selectedTitleStage === i;
          const stars = stageStars[i] || 0;

          roundRect(r.x, r.y, r.w, r.h, 12);
          ctx.fillStyle = isSel ? '#1e293b' : '#162032';
          ctx.fill();
          ctx.lineWidth = isSel ? 2.5 : 1.5;
          ctx.strokeStyle = isSel ? '#facc15' : '#334155';
          ctx.stroke();

          // Stage icon preview
          if (st.theme === 'meadow') drawSprite('town', 4, 0, r.x + 14, r.y + 16, 26, 26), drawSprite('town', 4, 1, r.x + 14, r.y + 42, 26, 26);
          else if (st.theme === 'autumn') drawSprite('town', 3, 0, r.x + 14, r.y + 16, 26, 26), drawSprite('town', 3, 1, r.x + 14, r.y + 42, 26, 26);
          else drawSprite('dungeon', 5, 2, r.x + 12, r.y + 22, 34, 34);

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 15px sans-serif';
          ctx.fillStyle = isSel ? '#fde047' : '#f8fafc';
          ctx.fillText(`Stage ${i + 1}. ${st.name}`, r.x + 56, r.y + 28);

          ctx.font = '12px sans-serif';
          ctx.fillStyle = '#cbd5e1';
          ctx.fillText(`${st.subtitle} · ${st.waves.length} 웨이브`, r.x + 56, r.y + 52);

          ctx.font = '13px sans-serif';
          ctx.fillStyle = '#facc15';
          ctx.fillText('⭐'.repeat(stars) + '☆'.repeat(3 - stars), r.x + 56, r.y + 73);
        }

        drawButton(
          BTN.startBtn,
          '#b45309',
          '#fbbf24',
          `⚔️ Stage ${selectedTitleStage + 1} 출격하기!`,
          null,
          false
        );

        ctx.textAlign = 'center';
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('🎵 첫 화면 터치 시 마을풍 BGM & 냥냥 사운드가 재생됩니다', CONFIG.WIDTH / 2, 608);
      }

      function drawOverlays() {
        if (state.paused && state.status === 'playing') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
          ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 26px sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.fillText('일시정지', CONFIG.WIDTH / 2, 235);
          drawButton(BTN.resume, '#2563eb', '#60a5fa', '▶ 계속하기', null, false);
          drawButton(BTN.pauseStageSelect, '#475569', '#94a3b8', '🏠 스테이지 선택', null, false);
        }

        if (state.status !== 'playing') {
          saveStageStars();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

          roundRect(32, 180, 296, 255, 16);
          ctx.fillStyle = '#1e293b';
          ctx.fill();
          ctx.strokeStyle = state.status === 'won' ? '#f59e0b' : '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 23px sans-serif';
          ctx.fillStyle = state.status === 'won' ? '#fcd34d' : '#f87171';
          ctx.fillText(
            state.status === 'won' ? '🎉 생선 창고 사수!' : '😿 방어 실패...',
            CONFIG.WIDTH / 2,
            224
          );

          if (state.status === 'won') {
            const stars = state.lives >= 18 ? 3 : state.lives >= 10 ? 2 : 1;
            ctx.font = '26px sans-serif';
            ctx.fillText('⭐'.repeat(stars) + '☆'.repeat(3 - stars), CONFIG.WIDTH / 2, 264);
          }

          ctx.font = 'bold 15px sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(`${state.stage.name} · ${state.wave} / ${state.maxWave} 웨이브`, CONFIG.WIDTH / 2, 304);

          ctx.font = '13px sans-serif';
          ctx.fillStyle = '#fcd34d';
          ctx.fillText(`최고 별점: ${stageStars[state.stageIndex] || 0} / 3 ⭐`, CONFIG.WIDTH / 2, 332);

          drawButton(BTN.restart, '#b45309', '#fbbf24', '🔄 다시 도전', null, false);
          drawButton(BTN.endStageSelect, '#334155', '#94a3b8', '🏠 스테이지', null, false);
        }
      }

      function render() {
        ctx.clearRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
        if (state.screen === 'title') {
          drawTitleScreen();
          return;
        }

        ctx.save();
        if (state.shakeTime > 0 && state.shakeMag > 0) {
          const sx = (Math.random() - 0.5) * 2 * state.shakeMag;
          const sy = (Math.random() - 0.5) * 2 * state.shakeMag;
          ctx.translate(sx, sy);
        }
        drawMap();
        drawPlotsAndTowers();
        drawKnights();
        drawEnemies();
        drawProjectilesAndParticles();
        drawRadialMenu();
        ctx.restore();

        drawFieldTopCard();
        drawHUD();
        drawBottomBar();
        drawToasts();
        drawOverlays();
      }

      let lastTime = performance.now();
      function loop(now) {
        const rawDt = Math.min(CONFIG.MAX_DT, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;

        if (state.screen === 'title') {
          titleClock += rawDt;
        } else if (state.status === 'playing' && !state.paused) {
          for (let s = 0; s < state.speedMult; s++) {
            step(state, rawDt);
          }
        }
        render();
        requestAnimationFrame(loop);
      }

      requestAnimationFrame(loop);
    });
  }

  const exportsObj = {
    CONFIG,
    createGame,
    startStage,
    step,
    buildTower,
    upgradeTower,
    sellTower,
    setRally,
    callNextWave,
    castMeteor,
    castReinforce,
    getTowerCost,
    getUpgradeCost,
    getSellRefund
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  } else {
    root.NyangDefense = exportsObj;
  }
})(typeof window !== 'undefined' ? window : globalThis);

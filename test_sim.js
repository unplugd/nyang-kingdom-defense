'use strict';

(function () {
  const api =
    typeof require === 'function' && typeof module !== 'undefined'
      ? require('./game.js')
      : window.NyangDefense;

  const {
    CONFIG,
    createGame,
    step,
    buildTower,
    upgradeTower,
    castMeteor,
    castReinforce,
    getTowerCost,
    getUpgradeCost
  } = api;

  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  function log(line) {
    console.log(line);
    if (isBrowser) {
      const out = document.getElementById('out');
      if (out) {
        out.textContent += (out.textContent ? '\n' : '') + line;
      }
    }
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Strategic plot orders per stage
  const STAGE_PLANS = [
    [
      { plot: 5, type: 'knight' }, { plot: 1, type: 'fire' }, { plot: 6, type: 'bomb' },
      { plot: 0, type: 'ice' }, { plot: 8, type: 'fire' }, { plot: 7, type: 'knight' },
      { plot: 3, type: 'bomb' }, { plot: 2, type: 'ice' }, { plot: 4, type: 'fire' },
      { plot: 9, type: 'fire' }
    ],
    [
      { plot: 0, type: 'fire' }, { plot: 4, type: 'knight' }, { plot: 2, type: 'bomb' },
      { plot: 5, type: 'ice' }, { plot: 8, type: 'fire' }, { plot: 7, type: 'knight' },
      { plot: 3, type: 'bomb' }, { plot: 1, type: 'ice' }, { plot: 6, type: 'fire' },
      { plot: 9, type: 'fire' }
    ],
    [
      { plot: 2, type: 'knight' }, { plot: 3, type: 'fire' }, { plot: 4, type: 'bomb' },
      { plot: 5, type: 'ice' }, { plot: 0, type: 'fire' }, { plot: 6, type: 'knight' },
      { plot: 7, type: 'bomb' }, { plot: 1, type: 'ice' }, { plot: 8, type: 'fire' },
      { plot: 9, type: 'fire' }
    ]
  ];

  function runBotGame(stageIndex, seed) {
    const state = createGame(mulberry32(seed), {
      stageIndex,
      startImmediately: true,
      enableAudio: false
    });
    const plan = STAGE_PLANS[stageIndex];
    const dt = 0.05;
    const maxSimSeconds = 2000;
    let simTime = 0;

    while (state.status === 'playing' && simTime < maxSimSeconds) {
      if (state.enemies.length > 0) {
        let lead = state.enemies[0];
        for (const e of state.enemies) {
          if (e.dist > lead.dist) lead = e;
        }
        const hasBoss = state.enemies.some((e) => e.type === 'boss');
        if (state.meteorCooldown <= 0 && (hasBoss || state.enemies.length >= 4)) {
          castMeteor(state, lead.x, lead.y);
        }
        if (state.reinforceCooldown <= 0 && (hasBoss || state.enemies.length >= 3)) {
          castReinforce(state, lead.x, lead.y);
        }
      }

      const builtCount = state.plots.filter(Boolean).length;
      let didBuild = false;
      if (builtCount < 5 || builtCount < plan.length) {
        for (const item of plan) {
          if (!state.plots[item.plot]) {
            if (state.gold >= getTowerCost(item.type)) {
              buildTower(state, item.plot, item.type);
              didBuild = true;
            }
            break;
          }
        }
      }
      if (!didBuild && builtCount >= 5) {
        let bestIdx = -1;
        let bestLv = 99;
        for (let i = 0; i < state.plots.length; i++) {
          const t = state.plots[i];
          if (t && t.level < 3 && t.level < bestLv) {
            bestLv = t.level;
            bestIdx = i;
          }
        }
        if (bestIdx !== -1 && state.gold >= getUpgradeCost(state.plots[bestIdx])) {
          upgradeTower(state, bestIdx);
        }
      }

      step(state, dt);
      simTime += dt;
    }

    const lvCounts = [0, 0, 0];
    for (const t of state.plots) {
      if (t) lvCounts[t.level - 1] += 1;
    }

    return {
      stageIndex,
      stageName: state.stage.name,
      maxWave: state.maxWave,
      seed,
      status: state.status,
      wave: state.wave,
      lives: state.lives,
      gold: state.gold,
      lvCounts,
      simTime: Math.round(simTime)
    };
  }

  function runAll() {
    try {
      if (isBrowser) {
        const out = document.getElementById('out');
        if (out) out.textContent = '';
      }

      const seeds = [101, 202, 303];
      log('=== 냥법사 왕국 디펜스 3개 스테이지 시뮬레이션 (총 9판) ===');
      let totalClear = 0;
      let totalGames = 0;

      for (let sIdx = 0; sIdx < CONFIG.STAGES.length; sIdx++) {
        let sumWave = 0;
        for (const seed of seeds) {
          const r = runBotGame(sIdx, seed);
          totalGames++;
          sumWave += r.wave;
          if (r.status === 'won') totalClear++;
          log(
            `[S${sIdx + 1}:${r.stageName} | Seed ${r.seed}] 결과=${r.status} | 웨이브=${r.wave}/${r.maxWave} | 라이프=${r.lives} | 타워(Lv1/2/3)=${r.lvCounts.join('/')} | ${r.simTime}s`
          );
        }
        log(`-> Stage ${sIdx + 1} 평균 도달 웨이브: ${(sumWave / seeds.length).toFixed(2)} / ${CONFIG.STAGES[sIdx].waves.length}`);
      }

      log(`SIM_DONE cleared=${totalClear}/${totalGames}`);
    } catch (e) {
      log('SIM_ERROR ' + (e && e.stack ? e.stack : String(e)));
      if (typeof process !== 'undefined' && process.exit) process.exit(1);
    }
  }

  if (isBrowser) {
    window.addEventListener('load', () => setTimeout(runAll, 50));
  } else {
    runAll();
  }
})();

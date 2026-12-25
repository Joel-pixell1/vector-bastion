/* One plain sentence per thing: what it does. Load after data.js, names and the tree extension.
   Fills .d on upgrades, ultimate weapons, cards and stats (D.EFF). Rules in D.EFF already carry their own sentence in .t.
   LKUI.explain(effects, level) returns the sentences for a tree node or card. */
window.LKUI = window.LKUI || {};
(() => {
  const D = LK.D, put = (o, list) => { for (const k in o) if (list[k]) list[k].d = o[k]; };
  put({
    dmg: 'Damage of each shot.', aspd: 'Shots fired per second.', critC: 'Chance that a shot is critical.', critD: 'Damage multiplier of a critical shot.', range: 'How far the tower can shoot.', dpm: 'Extra damage for every meter to the target.',
    multiC: 'Chance to fire at several targets at once.', multiN: 'Extra targets per multishot.', rapidC: 'Chance to start firing four times as fast.', rapidT: 'How long rapid fire lasts.', bounceC: 'Chance that a shot bounces to another enemy.', bounceN: 'How often one shot can bounce.',
    bossD: 'Extra damage to bosses and titans.', superC: 'Chance that a critical shot becomes super critical.', superD: 'Extra multiplier on a super critical shot.', rendC: 'Chance that a hit tears armor, so later hits hurt more.', rendD: 'Extra damage per tear, up to 20 tears.',
    hp: 'Damage the tower can take.', regen: 'Health recovered per second.', defP: 'Share of incoming damage that is blocked.', defA: 'Fixed amount removed from every hit.', thorn: 'Share of their health attackers lose per hit.', steal: 'Share of your damage returned as health.',
    kbC: 'Chance that a hit pushes an enemy back.', kbF: 'How far enemies are pushed back.', orbs: 'Orbs that circle the tower and hit enemies.', orbD: 'Orb damage, as a multiple of your damage.', shockS: 'How far a shockwave pushes enemies away.', shockF: 'Seconds between two shockwaves.',
    mineC: 'Chance that a killed enemy leaves a mine.', mineD: 'Mine damage, as a multiple of your damage.', defy: 'Chance to survive a fatal hit.', wall: 'A wall around the tower, as a share of your health.', wallR: 'Share of the wall restored per second.',
    cash: 'Multiplies all cash you earn.', cashW: 'Cash earned at the end of each wave.', coins: 'Multiplies all coins you earn.', coinW: 'Coins earned at the end of each wave.', freeA: 'Chance per wave of a free attack upgrade.', freeD: 'Chance per wave of a free defense upgrade.', freeU: 'Chance per wave of a free utility upgrade.',
    interest: 'Interest on your cash after each wave.', pkgC: 'Chance per wave of a recovery package.', pkgA: 'Share of health a package restores.', skipA: 'Chance that enemy attack does not grow this wave.', skipH: 'Chance that enemy health does not grow this wave.'
  }, D.UP);
  put({
    chain: 'Shots can release lightning that jumps between enemies.', missile: 'Missiles seek out the strongest enemies and explode.', wave: 'A wave hits everything on the field and earns extra coins.', gold: 'Enemies give far more cash and coins for a short time.', chrono: 'Slows every enemy within range.',
    poison: 'A cloud that keeps damaging enemies inside it.', hole: 'Pulls enemies in, holds them and drains their health.', spot: 'A turning beam. Enemies in it take more damage and give more coins.', dome: 'A dome that absorbs hits, then bursts into shards.'
  }, D.UW);
  put({
    dmg: 'Every shot deals more damage.', aspd: 'The tower fires faster.', critC: 'Shots are critical more often.', critD: 'Critical shots deal more damage.', superC: 'Critical shots become super critical more often.', superD: 'Super critical shots deal more damage.', range: 'The tower shoots farther.', dpm: 'Shots deal more damage to distant enemies.',
    rendD: 'Torn armor adds more damage to every later hit.', bossD: 'Bosses and titans take more damage.', multiC: 'The tower fires at several targets more often.', multiN: 'A multishot hits more targets.', rapidC: 'Rapid fire starts more often.', bounceC: 'Shots bounce to another enemy more often.', bounceN: 'Shots can bounce more times.',
    hp: 'The tower can take more damage.', regen: 'Health recovers faster.', defP: 'A larger share of incoming damage is blocked.', defA: 'A larger fixed amount is removed from every hit.', thorn: 'Attackers lose more health when they hit you.', steal: 'More of your damage returns as health.', wall: 'The wall around the tower holds longer.',
    orbs: 'More orbs circle the tower.', orbD: 'Orbs deal more damage.', mineD: 'Mines deal more damage.', defy: 'Fatal hits are survived more often.', revive: 'The tower stands up again after it falls.', pkgA: 'Recovery packages restore more health.',
    cash: 'You earn more cash in battle.', coins: 'You earn more coins.', interest: 'Unspent cash earns more interest.', freeA: 'Free attack upgrades come more often.', freeD: 'Free defense upgrades come more often.', freeU: 'Free utility upgrades come more often.', gems: 'Battles give more gems.', stones: 'Battles give more Power Cells.', shards: 'You find more Alloy.',
    uwD: 'Ultimate weapons deal more damage.', uwCd: 'Ultimate weapons recharge faster.', uwT: 'Ultimate weapons stay active longer.', eHp: 'Enemies have less health.', eAtk: 'Enemies hit less hard.', eSpd: 'Enemies move slower.',
    lab: 'Research finishes sooner.', dust: 'Each Ascension gives more Ascension Points.', dark: 'Each Transcendence gives more Transcendence Points.', eon: 'Each Omega gives more Omega Points.', wsCost: 'Workshop upgrades cost less.', runCost: 'Upgrades in battle cost less.', labCost: 'Research costs less.',
    off: 'You earn a little more while the game is closed, up to 10% of your normal income.', offH: 'The game keeps earning for more hours while closed.', cardP: 'All cards are stronger.', cardS: 'You can use more cards at once.', modP: 'All modules are stronger.', perkN: 'You get more perks to choose from.', perkW: 'Perks come after fewer waves.', perkP: 'All perks are stronger.',
    skip: 'Enemies skip a step of growth more often.', waveSkip: 'Waves are skipped more often.', speed: 'The game can run at a higher speed.', rush: 'The next wave starts as soon as the field is clear.', start: 'Battle upgrades start at a higher level.', startW: 'Battles start at a later wave.', keepWs: 'You keep part of your workshop levels after Ascension.',
    aRun: 'Upgrades in battle are bought for you.', aWs: 'Workshop upgrades are bought for you.', aPerk: 'Perks are chosen for you.', aLab: 'New research starts by itself.', aNova: 'Ascension happens by itself.', aSing: 'Transcendence happens by itself.'
  }, D.EFF);
  const n2 = v => Number((Math.abs(v) < 10 ? v.toFixed(2) : v.toFixed(1))).toLocaleString('en-US');
  LKUI.explain = (eff, level = 1) => Object.entries(eff).map(([k, v]) => { const e = D.EFF[k]; if (!e.t) return e.d; const x = Math.min(e.cap || Infinity, v * Math.max(1, level)); return e.t.replace('{v}', n2(e.p ? x * 100 : x)); });

})();

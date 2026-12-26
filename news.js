/* What is new, shown once per player (S.news = the last number seen). New players start at the newest. Newest first; keep it to a few short lines. */
(() => {
  const NEWS = [
    { n: 61, t: 'Three new enemies', l: ['Scavenger from wave 40, Sweeper from 108 and Splicer from 145.'] },
    { n: 60, t: 'New event: Tug of War', l: ['From wave 19. Pull the cargo to your tower before the enemy drags it away.'] },
    { n: 59, t: 'New tower: Grapnel', l: ['Opens at 12 marks. Its hook catches an enemy and swings it through the others.'] },
    { n: 58, t: 'New mode: Perimeter', l: ['Opens at level 21. Four posts hold back enemies and fire at them. Tap a post to shield it.'] },
    { n: 57, t: 'New enemies: Champions', l: ['One large opponent on wave 6 and one on wave 16, different each battle.'] },
    { n: 56, t: 'New battlefield: Turntable', l: ['Opens at level 16. Turning rings carry enemies through the Grinders.'] },
    { n: 55, t: 'Titans change their attacks', l: ['They start each battle differently, and have a new attack: Clamp.'] },
    { n: 54, t: 'New boss: Pendulum', l: ['It swings on an arm and comes closer each time. First on wave 30.'] },
    { n: 53, t: 'New enemy tactics', l: ['Pincer from wave 14, Spearhead from 27 and Encirclement from 64.'] },
    { n: 52, t: 'New tower: Monolith', l: ['Opens at 2 marks. It grows with every wave. Choose it under Operations.'] },
    { n: 51, t: 'New event: Dreadnought', l: ['From wave 44. Destroy its four guns, then its core.'] },
    { n: 50, t: 'New mode: Momentum', l: ['From level 15. Plates around your tower light up as you destroy enemies and go out when it is hit. Choose it under Operations.'] },
    { n: 49, t: 'Captured bosses', l: ['Defeated bosses now fight for you, until you capture the next one.'] },
    { n: 48, t: 'New battlefield: Power Grid', l: ['From level 13. The floor itself fires. Choose it under Operations.'] },
    { n: 47, t: 'Three new special waves', l: ['Spiral, Echo and Magnetic.'] },
    { n: 46, t: 'Openings', l: ['From level 4, choose one of three advantages at the start of every battle.'] },
    { n: 45, t: 'Smoother on slower phones', l: ['On a phone that cannot keep up, the battlefield is drawn a little less sharp so that it keeps running smoothly.'] },
    { n: 44, t: 'New mode: Assault', l: ['From level 18, an enemy stronghold stands at the edge of your range. Tap it to attack it. Choose it under Operations.'] },
    { n: 43, t: 'New: Charges', l: ['From level 5, tap an empty spot in battle to place an explosive charge. Three more kinds follow at higher levels.'] },
    { n: 42, t: 'New mode: Rover', l: ['From level 20, command an armored vehicle. Tap the field to send it there. Choose it under Operations.'] },
    { n: 41, t: 'Turret forms', l: ['From level 16, a turret at its highest level can take one of two forms. Tap the turret to choose.'] },
    { n: 40, t: 'New event: Circuit', l: ['From wave 22. Tap four nodes in time and the whole field discharges.'] },
    { n: 39, t: 'Bosses in a new order', l: ['Bosses you have met now appear in a different order in every battle.'] },
    { n: 38, t: 'New tower: Sickle', l: ['Opens at 14 marks. Its blades fly out in a wide curve and return.', 'Nexus and Solaris are stronger, Vulcan is a little weaker.'] },
    { n: 37, t: 'Smuggler, Snare and Pacer', l: ['The Smuggler carries cash past your tower (wave 4), the Snare hooks onto it (wave 57) and the Pacer drives others forward (wave 82).'] },
    { n: 36, t: 'New mode: Collapse', l: ['From level 17. A field closes in on your tower. Destroy enemies to push it back. Choose it under Operations.'] },
    { n: 35, t: 'Every battle differs', l: ['Attacks now come from new directions and in a new order in every battle.'] },
    { n: 34, t: 'Three new turrets', l: ['Mender repairs your tower (level 10), Arc throws lightning (level 13) and Amplifier makes enemies take more damage (level 18).'] },
    { n: 33, t: 'New boss: Serpent', l: ['At wave 90. Break its body piece by piece, and watch out for its bite.'] },
    { n: 32, t: 'Special waves', l: ['From wave 12: Stampede, Golden, Linked, Iron and Shatter. Clear one in time for bonus coins.'] },
    { n: 31, t: 'New battlefield: Turning Gate', l: ['From level 15. A turning ring surrounds your tower. Enemies can only get in through its openings.'] },
    { n: 30, t: 'New mode: Garrison', l: ['From level 12. Your tower is weaker, but six turrets do the work. Choose it under Operations.'] },
    { n: 29, t: 'New: Turrets', l: ['From level 7, tap a marked spot on the battlefield to build a Gunner, Frost or Collector.', 'From wave 28, the Saboteur goes for your turrets and shuts them down. Destroy it first.'] },
    { n: 28, t: 'New tower: Howitzer', l: ['Opens at 7 marks. Its shells land where most enemies are. Tap an enemy to aim there.'] },
    { n: 27, t: 'Smoother battles', l: ['Every battle now has its own order of events, and bosses that shoot keep their distance.'] },
    { n: 26, t: 'New battlefield: Rail Yard', l: ['From level 18. Trains run down everything on their track. Watch for the blinking signal.'] },
    { n: 25, t: 'New mode: Countdown', l: ['From level 14, choose Countdown under Operations. Destroy bosses to keep the clock running.'] },
    { n: 24, t: 'New Titan attack: Mirror Image', l: ['From wave 100, a Titan can split into three. Tap the one with the solid core to stun it.'] },
    { n: 23, t: 'New weekly rules', l: ['Three new rules can come up in the Weekly Operation: Chain Reaction, Long Watch and Open Sky.'] },
    { n: 22, t: 'New event: Lost Escort', l: ['From wave 12, tap the drifting ship. It circles your tower and fights for you until its energy runs out.'] },
    { n: 21, t: 'New event: Supply Drop', l: ['From wave 9, two pods bring you supplies. Tap the one you want; the other leaves.'] },
    { n: 20, t: 'Three new early enemies', l: ['The Hopper leaps, the Buckler blocks your shots, and the Kindred comes in pairs.'] },
    { n: 19, t: 'Weak points', l: ['From wave 20, bosses and Titans open up after each phase. Tap the weak point in time to stun them and deal more damage.'] },
    { n: 18, t: 'New battlefield: Old Rampart', l: ['A broken wall holds enemies back until they break through. Watch out for the Wrecker and the Battering Ram.'] },
    { n: 17, t: 'Pacts and two new towers', l: ['New mode, Pact: after every boss, accept a pact that makes the battle harder and pays you for it.', 'Solaris burns one enemy with a growing beam. Reprisal strikes back when it is hit.'] },
    { n: 16, t: 'Battlefield events', l: ['Every battlefield now has its own event. Destroy the object in time and the battlefield works for you.', 'Some battlefields pay slightly fewer coins.'] },
    { n: 15, t: 'Four new enemies', l: ['Lodestar, Tunneler, Rewinder and Executioner wait beyond wave 200.', 'Expedition: Strongholds offer a harder route for a triple reward.', 'Marks: from the 21st on, each mark gives half the bonus. Unlocks stay the same.'] },
    { n: 14, app: 1, t: 'Save online, now easier', l: ['Set it up once from the title screen and make one bookmark. It opens your game anywhere, also in an incognito window.'] },
    { n: 13, t: 'Tower forms', l: ['Every special tower has two new forms. Earn 3 and 6 marks with a tower to unlock them.'] },
    { n: 12, t: 'New Titan attacks', l: ['From wave 150 Titans launch Seekers, plant Suppressors or drain your health. Keep your Core Burst ready.', 'Two new bosses: Arbalest and Harbinger.'] },
    { n: 11, t: 'Expedition', l: ['A new mode: travel to another battlefield every ten waves and choose your own route. From level 24.', 'New battlefields: Twin Wells and Focus Field.'] },
    { n: 10, t: 'Weekly Operation', l: ['Every week a new battle with its own rules and three goals. See Operations on the title screen.', 'Core Burst: choose from five kinds. Earn marks to unlock them.'] },
    { n: 9, t: 'Enemy Mastery', l: ['Destroy an enemy often and you deal more damage to it. See Quests, Enemies.', 'Titan Relics: every new Titan you defeat makes your tower permanently stronger. Earlier victories count.'] },
    { n: 8, t: 'Late events and elites', l: ['Siege Line from wave 52, Rival Tower from 66 and Supply Convoy from 82.', 'Elites from wave 35: marked enemies with an extra attack and three times the reward.'] },
    { n: 7, t: 'Special towers', l: ['Marks now open five towers: Vulcan, Lancer, Citadel, Nexus and Reaver. Choose one under Operations.'] },
    { n: 6, t: 'Operations', l: ['From level 11 you choose a mode and a battlefield for every battle, above the Battle button.', 'Five modes, five battlefields and five new enemies.', 'Go deeper to earn marks: permanent damage, health and coins.'] },
    { n: 5, app: 1, t: 'The same progress everywhere', l: ['Play on your phone and your computer with one save: Settings, Save data, Set up sync.'] },
    { n: 4, t: 'Events in battle', l: ['Bounty from wave 16: tap the golden ship and destroy it before it escapes.', 'Meteor Storm from wave 28: tap a rock to blow it up among the enemies.', 'Rift from wave 38: enemies keep coming until you destroy its anchor.'] },
    { n: 3, t: 'Calmer battles', l: ['Effects are softer when the screen gets busy. Your tower and bosses stay bright.', 'Fewer damage numbers, and notices appear one at a time.'] },
    { n: 2, t: 'New in battle', l: ['Core Burst: when the ring around your tower is full, tap the tower. Enemies are thrown back and you deal double damage for 5 seconds.', 'Titans announce themselves, and new records are celebrated.', 'Swipe a notice sideways or up to remove it.'] },
    { n: 1, t: 'What is new', l: ['x10 speed: in battle, tap + until it says x10. Tap - to go back.', 'Attack chances add less per level. Some can be upgraded further, and several cost less.', 'Defense % is cheaper. Health Regen and Defense Absolute now grow with all your Health bonuses.', 'Enemies in higher tiers hit less hard, so Health stays useful.', 'Your progress is saved online. Use the same link on your phone and your computer.'] }
  ];
  const G = LK.G, top = NEWS[0].n; if (G.S.news === undefined && !G.S.st.runs) G.S.news = top;
  const imp = G.imp; G.imp = t => { const s = G.S.news || 0; imp(t); G.S.news = Math.max(s, G.S.news || 0); };
  const t0 = Date.now(), t = setInterval(() => {
    if ((G.S.news || 0) >= top) { clearInterval(t); return; }
    if (Date.now() - t0 < 2500 || !document.getElementById('modal').hidden || document.querySelector('.opening,.fusing') || document.getElementById('vbmsg')) return;
    const l = NEWS.filter(x => x.n > (G.S.news || 0)); clearInterval(t); G.S.news = top; G.save(true);
    LK.ui.modal(l.map(x => `<h2>${x.t}</h2>${x.l.map(p => `<p>${p}</p>`).join('')}`).join('') + '<div class="acts"><button class="btn go" data-act="close">Continue</button></div>');
  }, 400);
})();

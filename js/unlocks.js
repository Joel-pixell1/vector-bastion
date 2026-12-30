/* Texts for everything the player unlocks. Data only, keyed by the ids of D.SYS, plus perks, card, sing and eter.
   what:  one or two short sentences for the level-up screen: what it is and why you want it.
   intro: shown once on the first visit to the screen, and again from the info button there. Leave it out when there is no screen.
   Load after icons.js. */
window.LKUI = window.LKUI || {};
(() => {
  LKUI.UNLOCK = {
    cards: { name: 'Cards', icon: 'cards', what: 'Each card you equip makes the tower stronger. Your Level Up Packs are filled with them.',
      intro: ['Only cards in your active slots work. Click a card to see what it does and to equip it.', 'Copies of the same card raise its level. Packs come from levels, quests and gems.'] },
    quests: { name: 'Quests', icon: 'quests', what: 'Goals that you complete while you play. They pay gems, XP and card packs.',
      intro: ['Every quest counts while you play.', 'One quest always pays a card pack. Swap a quest if it does not suit you.', 'A speed quest is short and easy. There is always one active.'] },
    speed15: { name: 'Game speed x1.5', icon: 'speed', what: 'Battles can run one and a half times as fast. Change the speed at the bottom right of the battlefield.' },
    lab: { name: 'Lab', icon: 'lab', what: 'Permanent upgrades that take time instead of attention. Research continues while the game is closed.',
      intro: ['Pay coins to start a research. It finishes by itself, also while the game is closed.', 'Every slot runs one research, so try to keep them all filled.'] },
    auto: { name: 'Auto battle upgrades', menu: 'Automation', icon: 'auto', what: 'Can buy battle upgrades for you. It is off until you turn it on in the Automation menu during a battle.',
      intro: ['Choose what the game does by itself. You can turn each part off at any time.', 'More options appear here as your level rises.'] },
    bulk: { name: 'Bulk buying', icon: 'plus', what: 'Buy 10, 100 or as many levels as you can afford with one click. Choose the amount above the upgrades.' },
    autoNext: { name: 'Auto battle', icon: 'auto', what: 'Can start the next battle for you. Turn it on in the Automation menu during a battle.' },
    autoPerk: { name: 'Auto perks', icon: 'auto', what: 'Can choose perks for you during a battle. Turn it on in the Automation menu.' },
    autoWs: { name: 'Auto Workshop', icon: 'auto', what: 'Can spend your coins on Workshop upgrades. Turn it on in the Automation menu.' },
    autoLab: { name: 'Auto Lab', icon: 'auto', what: 'Can start new research when a slot is free. Turn it on in the Automation menu.' },
    speed2: { name: 'Game speed x2', icon: 'speed', what: 'Battles can run twice as fast. Research in the Lab raises the limit further.' },
    modules: { name: 'Modules', icon: 'module', what: 'Equipment for the four slots of your tower. Every module has a main bonus and its own sub-effects.',
      intro: ['Equip one module of each type. Alloy raises its level or rerolls its sub-effects.', 'Merge three modules of the same type and rarity into one of a higher rarity.'] },
    uw: { name: 'Ultimate Weapons', icon: 'missile', what: 'Powerful weapons that work by themselves in every battle. You buy them with Power Cells.',
      intro: ['Choose a weapon and pay with Power Cells, which you earn at wave milestones.', 'Each new weapon costs more than the last. Upgrades make the ones you own stronger.'] },
    tree: { name: 'Skill Tree and Ascension', icon: 'tree', what: 'Ascend to start over with Ascension Points. Spend them in the Skill Tree on bonuses that make every next climb faster.',
      intro: ['Ascending resets your coins and Workshop. Your level, cards, Lab and modules stay.', 'Spend the points you get on nodes. Each node opens the ones connected to it.'] },
    daily: { name: 'Daily Contracts', icon: 'check', what: 'Three new tasks every day for gems, and a card pack for all three. You find them under Quests.' },
    siege: { name: 'Siege', icon: 'siege', what: 'You are the monster. Send your army at enemy towers and take their power for your own.',
      intro: ['Unlock monsters and they attack the tower, which shoots back. Every fallen monster and every hit on the tower pays Spoils.', 'Buy more and stronger monsters until the tower falls. Fallen towers strengthen yours, and every tenth gives a special shot.'] },
    react: { name: 'Reactions', icon: 'uw', what: 'Two effects on the same enemy now react. Combine your weapon, cards and Ultimate Weapons to find them all.' },
    packb: { name: 'Pack Battles', icon: 'pack', what: 'Short boss fights with a twist. Win a card pack with every stage. You find them under Quests.',
      intro: ['Each stage is one short fight, without battle upgrades. Your normal battle waits and continues afterwards.', 'Each route has its own card rule. Stuck on one? Fight on another. Losing costs nothing.'] },
    ops: { name: 'Special Towers', icon: 'battle', what: 'Choose a special tower for your next battle, each with its own way of fighting. The first one is Monolith, more follow with your level. You find them under Loadout, above the Battle button.' },
    fieldperks: { name: 'Field Perks', icon: 'uw', what: 'Every perk choice in battle now has one extra option, with a green edge. It changes something on the battlefield.' },
    marks: { name: 'Marks', icon: 'trophy', what: 'Go deep in an area or with a special tower to earn marks. Each one makes your tower permanently stronger.' },
    trial: { name: 'Challenges', icon: 'trial', what: 'Battles with one strict rule. Win one for a permanent bonus.',
      intro: ['Reach the target wave while the rule is active. Starting one ends your current battle.', 'Each win gives a permanent bonus and gems. Higher levels add twists and end in a Final Stand.'] },
    // not tied to a level
    perks: { name: 'Perks', icon: 'blessing', what: 'A bonus that you choose during a battle. It lasts until that battle ends.',
      intro: ['Choose one perk. It works until this battle ends, and the battle continues while you decide.', 'Some perks are a trade: a large bonus with a drawback.'] },
    card: { name: 'New card', icon: 'cards', what: 'It can now appear in your packs.' },
    sing: { name: 'Transcendence', icon: 'dark', what: 'A deeper reset with its own skill tree. Its bonuses reach further than those of Ascension.',
      intro: ['Transcending also resets your Ascension Points and the Ascension tree.', 'You get Transcendence Points in return. This tree stays when you ascend again.'] },
    eter: { name: 'Omega', icon: 'eons', what: 'The deepest reset, with the strongest bonuses in the game.',
      intro: ['Omega also resets your Transcendence Points and the Transcendence tree.', 'Omega Points and their tree are never reset.'] }
  };
  // text under a card that a new level makes available; text = what the card does
  LKUI.cardUnlock = text => `${text}. ${LKUI.UNLOCK.card.what}`;
  // The intro sits in the page, above the content. It covers nothing and stops nothing. Your game keeps which ids were closed.
  LKUI.introHTML = id => { const u = LKUI.UNLOCK[id]; return u?.intro ? `<div class="intro" role="note" data-introbox="${id}">${LKUI.icon(u.icon)}<div>${u.intro.map(t => `<p>${t}</p>`).join('')}</div><button class="btn quiet" data-introclose="${id}">Got it</button></div>` : ''; };
  LKUI.infoHTML = id => LKUI.UNLOCK[id]?.intro ? `<button class="icon info" data-introopen="${id}" aria-label="About ${(LKUI.UNLOCK[id].menu || LKUI.UNLOCK[id].name)}">${LKUI.icon('info')}</button>` : '';
})();

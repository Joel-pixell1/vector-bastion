/* VECTOR BASTION - uitleg bij het vrijspelen van wapens, trees, extra Weapon-tegels en combines. Alleen gegevens.
   Zelfde vorm als unlocks.js: what = tekst bij het vrijspelen, intro = eenmalig bij het eerste bezoek. Laden na unlocks.js en weapon-combine-trees.js.
   Wanneer: weapon    eerste wapenkaart uit een pakket          (LK.WP.LIST.some(w => G.cardLv(w.card)))
            wtree     eerste punt voor een wapen                (WP.points(id) > 0)
            wattack   eerste tegel-stap in een tree gekocht    (node.tile bestaat)
            combine   twee wapens mogen samen                   (WP.fuseOpen(a, b))
            ctree     gezamenlijke tree gaat open               (WP.nodes van beide wapens >= WP.FUSE_NODES) */
window.LKUI = window.LKUI || {};
(() => {
  const N = LK.WP.FUSE_NODES;
  LKUI.UNLOCK = Object.assign(LKUI.UNLOCK || {}, {
    weapon: { name: 'Special Weapons', icon: 'c_wtesla', what: 'You found a special weapon. Put it in your tower on the Cards screen.',
      intro: ['Equip one special weapon at a time. It does not use a card slot.', 'Its upgrades are in the Weapon tab. They are kept when you switch to another weapon.'] },
    wtree: { name: 'Weapon Skill Tree', icon: 'tree', what: 'Your weapon has its own Skill Tree. Each weapon level gives one point.',
      intro: ['A weapon gains experience from every wave you clear with it. Higher tiers give more.', 'Each step builds on the ones before it. Nothing excludes anything, so you can own the whole tree.'] },
    wattack: { name: 'Skill Tree Upgrades', icon: 'tree', what: 'This step adds a new upgrade to the Weapon tab.',
      intro: ['Upgrades from a Skill Tree work while that weapon is in the tower.', 'Their levels are kept when you switch weapons.'] },
    combine: { name: 'Combines', icon: 'c_wdrone', what: 'Two special weapons can now fuse into one core with an attack of its own.',
      intro: ['Choose a second weapon to combine it with the one in your tower. Both keep their upgrades.', 'Every pair is different. A combine gains its own experience while you use it.'] },
    ctree: { name: 'Shared Skill Tree', icon: 'tree', what: 'The two Skill Trees of this combine now grow together into a shared part.',
      intro: [`It opens with ${N} steps in the tree of each weapon.`, 'Shared steps work only while these two weapons are combined. Everything you bought stays yours.'] }
  });
})();

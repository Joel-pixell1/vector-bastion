/* Lichtkern icon set. Every icon is path data on a 24x24 grid, in two layers:
   f = soft fill (tone), s = line. The same data feeds the DOM (LKUI.icon) and canvas (LKUI.drawIcon). */
window.LKUI = window.LKUI || {};
(() => {
  const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const I = {
    /* modi */
    fission: { f: 'M10 4L4 7.500v9L10 20zM14 4l6 3.500v9L14 20z', s: 'M10 4L4 7.500v9L10 20zM14 4l6 3.500v9L14 20z' },
    deflect: { f: 'M12 9l3 1.700v3.500L12 16l-3-1.800v-3.500z', s: 'M12 9l3 1.700v3.500L12 16l-3-1.800v-3.500zM4 9l4-5.500h8L20 9' },
    garrison: { f: 'M6 11h12v9H6z', s: 'M6 11h12v9H6zM12 11V3M8.500 3h7M3 20h18' },
    stronghold: { f: 'M5 9h14v11H5z', s: 'M5 20V5h3v3h2.500V5h3v3H16V5h3v15zM10 20v-6h4v6' },
    shuffle: { f: 'M9.500 9.500h5v5h-5z', s: 'M9.500 9.500h5v5h-5zM4 10V4h10M11 1l3 3-3 3M20 14v6H10M13 23l-3-3 3-3' },
    // stats: attack
    damage: { f: 'M12 2l2.6 6.4L21 6l-2.4 6.4L22 18l-6.600-.6L12 22l-3.400-4.600L2 18l3.400-5.600L3 6l6.400 2.400z', s: 'M12 2l2.600 6.400L21 6l-2.400 6.400L22 18l-6.600-.6L12 22l-3.400-4.600L2 18l3.400-5.600L3 6l6.400 2.400z' },
    level: { f: `M5 14l7-7 7 7v5l-7-7-7 7z`, s: `M5 13l7-7 7 7M5 19l7-7 7 7` },
    xp: { f: `M12 3l7.500 4.500v9L12 21l-7.500-4.500v-9z`, s: `M12 3l7.500 4.500v9L12 21l-7.500-4.500v-9zM8.500 13.500L12 10l3.500 3.500` },
    speed: { f: c(12, 13, 8), s: `${c(12, 13, 8)}M12 13l4-4M10 2h4M12 2v3` },
    crit: { f: c(12, 12, 4), s: `${c(12, 12, 7.5)}M12 1.500v6M12 16.500v6M1.500 12h6M16.500 12h6` },
    critx: { f: 'M12 3l9 9-9 9-9-9z', s: 'M12 3l9 9-9 9-9-9zM9 9l6 6M15 9l-6 6' },
    range: { f: 'M12 20L3 7a16 16 0 0 1 18 0z', s: `M12 20L3 7a16 16 0 0 1 18 0zM7.500 13.500a8 8 0 0 1 9 0` },
    distance: { f: 'M3 15h18v5H3z', s: 'M3 15h18v5H3zM7 15v2.500M11 15v2.500M15 15v2.500M4 8h15M15.500 4.500L19 8l-3.500 3.500' },
    multishot: { f: 'M4 12l5-3v6z', s: 'M9 12h12M18 9l3 3-3 3M8 8l9-5M13.500 2.500L17 3l-1.500 3M8 16l9 5M15.500 18l1.500 3-3.500.5M4 12l5-3v6z' },
    targets: { f: `${c(6, 7, 3)}${c(18, 7, 3)}${c(12, 17, 3)}`, s: `${c(6, 7, 3)}${c(18, 7, 3)}${c(12, 17, 3)}` },
    rapid: { f: 'M3 5l7 7-7 7z', s: 'M3 5l7 7-7 7zM12 5l7 7-7 7M21.500 5v14' },
    bounce: { f: c(19, 7, 2.5), s: `${c(19, 7, 2.5)}M2 6l6 12 5-9 3.500-1.200M2 20h12` },
    pierce: { f: 'M10 4h4v16h-4z', s: 'M10 4h4v16h-4zM1.500 12H7M17 12h5.500M19 8.500l3.500 3.500-3.500 3.500' },
    // stats: defence
    health: { f: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', s: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
    regen: { f: 'M10.5 8h3v2.500H16v3h-2.500V16h-3v-2.500H8v-3h2.500z', s: 'M20.500 9A9 9 0 1 0 21 13M21 4v5h-5M12 9v6M9 12h6' },
    shield: { f: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z', s: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM12 2.500v19' },
    armor: { f: 'M3 5h8v6H3zM13 5h8v6h-8zM3 13h4v6H3zM9 13h6v6H9zM17 13h4v6h-4z', s: 'M3 5h8v6H3zM13 5h8v6h-8zM3 13h4v6H3zM9 13h6v6H9zM17 13h4v6h-4z' },
    thorns: { f: c(12, 12, 5), s: `${c(12, 12, 5)}M12 1.500V7M12 17v5.500M1.500 12H7M17 12h5.500M4.500 4.500l4 4M15.500 15.500l4 4M19.500 4.500l-4 4M8.500 15.500l-4 4` },
    lifesteal: { f: 'M12 2.500l9.500 9.500-9.500 9.500L2.500 12z', s: 'M12 2.500l9.500 9.500-9.500 9.500L2.500 12zM12 8v8M8 12h8' },
    knockback: { f: 'M14 6h7v12h-7z', s: 'M14 6h7v12h-7zM11 12H2M5.500 8.500L2 12l3.500 3.500' },
    orb: { f: c(12, 12, 3.2), s: `${c(12, 12, 3.2)}${c(20, 7, 2)}${c(4, 17, 2)}M5 13.500A7.500 7.500 0 0 1 18 7.500M19 10.500A7.500 7.500 0 0 1 6 16.500` },
    wave: { f: 'M2 17c3-4 5-4 7-1s5 3 7 0 4-3 6-1v6H2z', s: 'M2 17c3-4 5-4 7-1s5 3 7 0 4-3 6-1M5 11a9.500 9.500 0 0 1 14 0M8.500 7a11 11 0 0 1 7 0' },
    mine: { f: 'M12 6l6 6-6 6-6-6z', s: 'M12 6l6 6-6 6-6-6zM12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500M10 12h4M12 10v4' },
    revive: { f: 'M12 13c3 2.500 4 4 4 5.500a4 4 0 0 1-8 0c0-1.500 1-3 4-5.500z', s: 'M12 2c5.500 5.500 7.500 9 7.500 12.500a7.500 7.500 0 0 1-15 0C4.500 12 6 10 8 8c.5 2 1.500 3 2.500 3C12.500 9 12.500 5 12 2z' },
    wall: { f: 'M3 9h18v11H3z', s: 'M3 9V4h4v3h3V4h4v3h3V4h4v16H3V9M3 13.500h18M9 9v4.500M15 13.500V20' },
    // stats: utility
    cash: { f: 'M2.500 6h19v12h-19z', s: `M2.500 6h19v12h-19z${c(12, 12, 3)}M5.500 9v.1M18.500 15v.1` },
    coin: { f: c(12, 12, 9), s: `${c(12, 12, 9)}M12 6.500l3 5.500-3 5.500L9 12z` },
    gem: { f: 'M7 3.500h10l4.500 6L12 21 2.500 9.500z', s: 'M7 3.500h10l4.500 6L12 21 2.500 9.500zM2.500 9.500h19M8.500 9.500L12 21l3.500-11.500L12 3.500z' },
    interest: { f: `${c(7, 7, 3)}${c(17, 17, 3)}`, s: `${c(7, 7, 3)}${c(17, 17, 3)}M19 5L5 19` },
    free: { f: 'M12 5l6 6H6z', s: 'M5 12l7-7 7 7M5 19l7-7 7 7' },
    skip: { f: 'M4 5l9 7-9 7z', s: 'M4 5l9 7-9 7zM13 5l7 7-7 7M21 5v14' },
    light: { f: 'M8 8h8v8H8z', s: 'M8 8h8v8H8zM12 1.500V5M12 19v3.500M1.500 12H5M19 12h3.500M4.500 4.500L6.500 6.500M17.500 17.500l2 2M19.500 4.500l-2 2M6.500 17.500l-2 2' },
    // ultimates
    bolt: { f: 'M13.500 2L4.500 13.500H11L9.500 22l10-12.500H13z', s: 'M13.500 2L4.500 13.500H11L9.500 22l10-12.500H13z' },
    missile: { f: 'M12 2l3.500 6v10h-7V8z', s: 'M12 2l3.500 6v10h-7V8zM8.500 12L4 16.500V21l4.500-3M15.500 12l4.500 4.500V21l-4.500-3M12 18v4' },
    hole: { f: c(12, 12, 3.5), s: `${c(12, 12, 3.5)}M21.500 10A10 10 0 0 0 4 7M2.500 14A10 10 0 0 0 20 17M18 12a6 6 0 0 0-9-5.200M6 12a6 6 0 0 0 9 5.200` },
    clock: { f: c(12, 12, 9), s: `${c(12, 12, 9)}M12 6.500V12l4 2.500` },
    swamp: { f: 'M2 16c3-2 5-2 7 0s5 2 7 0 4-1.500 6 0v5H2z', s: `M2 16c3-2 5-2 7 0s5 2 7 0 4-1.500 6 0${c(8, 8, 3)}${c(16, 6, 2)}${c(15, 11.500, 1)}` },
    ultimate: { f: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z', s: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z' },
    // interface
    // one drawing per card for the cards that change how a battle plays
    c_opening: { f: 'M13 7h8v10h-8z', s: 'M13 7h8v10h-8zM2 12h8M7 9l3 3-3 3' },
    c_close: { f: c(12, 12, 4.5), s: `${c(12, 12, 9.5)}${c(12, 12, 4.5)}M12 11v2M11 12h2` },
    c_long: { f: `${c(12, 12, 9.5)}`, s: `${c(12, 12, 9.5)}${c(12, 12, 7)}M12 11v2M11 12h2` },
    c_repair: { f: 'M3 16h5v4H3z', s: 'M3 16h18v4H3zM8 16v4M12 13V3.500M8 7.500l4-4 4 4' },
    c_salvage: { f: 'M3 3h8v5l-4 3H3z', s: 'M3 3h8v5l-4 3H3zM14 3h7v7h-5l-2-3zM3 14h5l3 3v4H3zM14 13.500l7 1V21h-7z' },
    c_charged: { f: 'M18.500 4H22v14h-3.500z', s: 'M2 14v4M5 14v4M8 14v4M11 14v4M14 14v4M18.500 4H22v14h-3.500z' },
    c_ricochet: { f: 'M2 3h5v5H2zM17 9h5v5h-5zM2 16h5v5H2z', s: 'M2 3h5v5H2zM17 9h5v5h-5zM2 16h5v5H2zM7 6l10 4.500M17 12.500L7 17.500' },
    c_shock: { f: c(12, 12, 3.5), s: `${c(12, 12, 3.5)}${c(12, 12, 7)}M2 6V2h4M18 2h4v4M22 18v4h-4M6 22H2v-4` },
    c_field: { f: 'M9.500 9.500h5v5h-5z', s: 'M9.500 9.500h5v5h-5zM12 1.500l2 2-2 2-2-2zM12 18.500l2 2-2 2-2-2zM4 5.500l2 2-2 2-2-2zM20 5.500l2 2-2 2-2-2zM4 14.500l2 2-2 2-2-2zM20 14.500l2 2-2 2-2-2z' },
    c_deploy: { f: 'M4 8l4 4-4 4z', s: 'M2 4h20M2 20h20M4 8l4 4-4 4M10 8l4 4-4 4M19 8v8' },
    c_bounty: { f: 'M6 6h12v12H6z', s: 'M6 6h12v12H6zM12 2v7M12 15v7M2 12h7M15 12h7' },
    c_stasis: { f: 'M13 7h9v10h-9z', s: 'M13 7h9v10h-9zM2 9h8M5 12h5M2 15h8' },
    c_overdrive: { f: c(12, 13, 2), s: `M4.500 19A9.500 9.500 0 1 1 19.500 19M13.500 11.700L18.500 7.500${c(12, 13, 2)}M12 3.500V6M2.500 13H5M19 13h2.500` },
    c_net: { f: 'M7 7h10v10H7z', s: 'M2 7h20M2 12h5M17 12h5M2 17h20M7 2v20M12 2v5M12 17v5M17 2v20' },
    c_retaliate: { f: 'M2 9h6v9H2z', s: 'M2 9h6v9H2zM21 5h-9M14.500 2.500L12 5l2.500 2.500M11 15.500h11M17.500 11l4.500 4.500-4.500 4.500' },
    c_barrier: { f: 'M9 9h6v6H9z', s: 'M9 9h6v6H9zM13 2l6.500 3.800M21 8v8M19.500 18.200L13 22M11 22l-6.500-3.800M3 16V8M4.500 5.800L11 2' },
    c_rail: { f: 'M5 7h4v10H5zM11 7h4v10h-4zM17 7h4v10h-4z', s: 'M5 7h4v10H5zM11 7h4v10h-4zM17 7h4v10h-4zM1 12h22' },
    c_echo: { f: 'M9 4l7 7-7 7-7-7z', s: 'M9 4l7 7-7 7-7-7zM13.500 5.500L15 4l7 7-7 7-1.500-1.500M9 9v4M7 11h4' },
    c_exec: { f: 'M4 19h3v3H4z', s: 'M4 2h16v13H4zM8.500 5l7 7M15.500 5l-7 7M4 18.500h16V22H4zM7 18.500V22' },
    c_purge: { f: c(12, 12, 3), s: `${c(12, 12, 3)}${c(12, 12, 10)}M12 7.500v-3M12 16.500v3M7.500 12h-3M16.500 12h3M8.800 8.800L6.700 6.700M15.200 8.800l2.100-2.100M15.200 15.200l2.100 2.100M8.800 15.200l-2.100 2.100` },
    c_failsafe: { f: 'M7 7h10v10H7z', s: `${c(12, 12, 10)}M7 7h10v10H7zM12.500 7l-2 4 3.500 2-2.500 4` },
    c_transfer: { f: 'M16 7h6v10h-6z', s: 'M2 7h6v3l-2 2 2 2v3H2zM8.500 12h5M11.500 9.500L14 12l-2.500 2.500M16 7h6v10h-6z' },
    c_capacitor: { f: 'M10 4h4v16h-4z', s: 'M9 4v16M15 4v16M2 12h7M15 12h7M12 5.500l-1 3h2l-1 3M12 12.500l-1 3h2l-1 3' },
    c_twin: { f: 'M3 5h11v5H3zM3 14h11v5H3z', s: 'M3 5h11v5H3zM3 14h11v5H3zM17 7.500h5M17 16.500h5' },
    c_halo: { f: c(12, 12, 2.5), s: `${c(12, 12, 2.5)}M12 2.500A9.500 9.500 0 0 1 21.500 12M12 6A6 6 0 0 1 18 12M12 2.500V6M21.500 12H18M3.500 16A9.500 9.500 0 0 0 8 20.600` },
    c_sentry: { f: 'M13 3h7v7h-7z', s: `${c(8, 16, 5)}M13 3h7v7h-7zM16.500 3V1M20 6.500h2.500M12 12l2-2` },
    pack: { f: 'M6 2h12v20H6z', s: 'M6 2h12v20H6zM6 5.500h12M6 19h12M12 8.500l3 3.700-3 3.700-3-3.700z' },
    unlock: { f: 'M5 11h14v10H5z', s: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.500-2' },
    // modules: type + version
    gun0: { f: 'M3 9h7v6H3z', s: 'M3 9h7v6H3zM10 12h12M10 9.500l5 2.500-5 2.500' }, gun1: { f: 'M3 8h6v8H3z', s: 'M3 8h6v8H3zM9 12h12M9 10l11-6M9 14l11 6' }, gun2: { f: 'M3 8h5v8H3z', s: 'M3 8h5v8H3zM11 8v8M14.500 6v12M18 4v16M21.500 9v6' },
    armor0: { f: 'M4 4h16v9l-8 8-8-8z', s: 'M4 4h16v9l-8 8-8-8zM8 8h8v4l-4 4-4-4z' }, armor1: { f: 'M7 7h10v10H7z', s: 'M7 7h10v10H7zM9.500 7L12 2l2.500 5M9.500 17l2.500 5 2.500-5M7 9.500L2 12l5 2.500M17 9.500l5 2.500-5 2.500' }, armor2: { f: 'M4 4h16v16H4z', s: 'M4 4h16v16H4zM12 8v8M8 12h8' },
    gen0: { f: 'M7 12l5-5 5 5-5 5z', s: 'M3 3h18M3 21h18M7 12l5-5 5 5-5 5zM12 3v4M12 17v4' }, gen1: { f: 'M4 6l6 6-6 6z', s: 'M4 6l6 6-6 6zM11 6l6 6-6 6M20 6v12' }, gen2: { f: 'M3 6h18v12H3z', s: 'M3 6h18v12H3zM13 8.500L9.500 12.500h5L11 15.500' },
    core0: { f: c(12, 12, 4), s: `${c(12, 12, 4)}M12 2l8.700 5v10L12 22l-8.700-5V7z` }, core1: { f: 'M9 9h6v6H9z', s: 'M9 9h6v6H9zM5.500 5.500h13v13h-13zM2 2h20v20H2z' }, core2: { f: 'M12 8l4 4-4 4-4-4z', s: 'M12 8l4 4-4 4-4-4zM3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6' },
    quests: { f: 'M4 3h16v18H4z', s: 'M4 3h16v18H4zM7.500 8.500l1.500 1.500 2.500-3M13.500 8.500h3.500M7.500 15.500l1.500 1.500 2.500-3M13.500 15.500h3.500' },
    battle: { f: 'M12 9l2.600 1.500v3L12 15l-2.600-1.500v-3z', s: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM12 9l2.600 1.500v3L12 15l-2.600-1.500v-3zM12 2.500V9M20.200 16.750L14.600 13.500M3.800 16.750l5.600-3.250' },
    workshop: { f: 'M6 4.500h4v5H6zM14 14.500h4v5h-4z', s: 'M2 7h4M10 7h12M6 4.500h4v5H6zM2 17h12M18 17h4M14 14.500h4v5h-4z' },
    cards: { f: 'M9 4.500l10.500 2.800-3.600 13.200L5.500 17.700z', s: 'M9 4.500l10.500 2.800-3.600 13.200L5.500 17.700zM6 6L3 7l1.500 7M12.500 9.500l2 3.500-3.500 2-2-3.500z' },
    tree: { f: `${c(12, 12, 3)}`, s: `${c(12, 12, 3)}${c(4.500, 5, 2)}${c(19.500, 5, 2)}${c(4.500, 19, 2)}${c(19.500, 19, 2)}M10 10L6 6.500M14 10l4-3.500M10 14l-4 3.500M14 14l4 3.500` },
    pause: { f: 'M6 4h4v16H6zM14 4h4v16h-4z', s: 'M6 4h4v16H6zM14 4h4v16h-4z' },
    play: { f: 'M6 3.500l14 8.500-14 8.500z', s: 'M6 3.500l14 8.500-14 8.500z' },
    menu: { f: '', s: 'M4 6h16M4 12h16M4 18h16' },
    lock: { f: 'M4.500 11h15v10h-15z', s: 'M4.500 11h15v10h-15zM8 11V7.500a4 4 0 0 1 8 0V11M12 15v2.500' },
    plus: { f: '', s: 'M12 4v16M4 12h16' },
    info: { f: '', s: 'M4 4h16v16H4zM12 11v5.500M12 7v1.800' },
    minus: { f: '', s: 'M4 12h16' },
    left: { f: '', s: 'M15 4l-8 8 8 8' },
    right: { f: '', s: 'M9 4l8 8-8 8' },
    close: { f: '', s: 'M5 5l14 14M19 5L5 19' },
    search: { f: c(10, 10, 6.5), s: `${c(10, 10, 6.5)}M15 15l6.500 6.500` },
    fit: { f: '', s: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5' },
    check: { f: '', s: 'M4 12.500l5.500 5.500L20 6.500' },
    // enemies, for wave previews and stat strips
    stones: { f: 'M9 2.500h6L20 9l-3 12.500H7L4 9z', s: 'M9 2.500h6L20 9l-3 12.500H7L4 9zM4 9l8 3 8-3M12 12v9.500M9 2.500l3 9.500 3-9.500' },
    shards: { f: 'M7 3l5 7-3 11L3 13z', s: 'M7 3l5 7-3 11L3 13zM17 2l4 6-4 5-3-6zM17.500 16l3 2.500-2.500 3-2.500-2.500z' },
    dust: { f: 'M10 5l2 5.500L17.500 13 12 15.500 10 21l-2-5.500L2.500 13 8 10.500z', s: `M10 5l2 5.500L17.500 13 12 15.500 10 21l-2-5.500L2.500 13 8 10.500zM19 2.500v5M16.500 5h5${c(20, 19, 1.2)}` },
    dark: { f: c(12, 12, 5), s: `${c(12, 12, 5)}M3 15.500C-.5 19 5 20.500 12 16s12-10.500 9-12.500c-1.500-1-4 0-6.500 1.500M3 15.500c1-1.500 2.500-3 4-4.200` },
    eons: { f: 'M5 3h14c0 5-4 6.500-4 9s4 4 4 9H5c0-5 4-6.500 4-9S5 8 5 3z', s: 'M3.500 3h17M3.500 21h17M5 3c0 5 4 6.500 4 9s-4 4-4 9M19 3c0 5-4 6.500-4 9s4 4 4 9M8 18.500h8M9 6.500h6' },
    route: { f: c(5, 19, 2.6) + c(19, 5, 2.6), s: `${c(5, 19, 2.6)}${c(19, 5, 2.6)}M7.600 19H15l3-4-12-5 3-5h7.400` },
    nova: { f: c(12, 12, 4), s: `${c(12, 12, 4)}M12 1.500V5M12 19v3.500M1.500 12H5M19 12h3.500M4.600 4.600L7 7M17 17l2.400 2.400M19.400 4.600L17 7M7 17l-2.400 2.400` },
    lab: { f: 'M7 15h10l3 6H4z', s: 'M9 2.500h6M10 2.500V9L4 21h16L14 9V2.500M7 15h10M11 18v.1M14 17.500v.1' },
    rend: { f: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z', s: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM13 3l-3 5.500 4 3-4 4 2.500 5.500' },
    crown: { f: 'M12 7l5 5-5 5-5-5z', s: 'M8 2.500h8L21.500 8v8L16 21.500H8L2.500 16V8zM12 7l5 5-5 5-5-5z' },
    eye: { f: c(12, 12, 3.5), s: `M1.500 12C5 6.500 8.500 4.500 12 4.500S19 6.500 22.500 12C19 17.500 15.500 19.500 12 19.500S5 17.500 1.500 12z${c(12, 12, 3.5)}` },
    prism: { f: 'M12 4l8 14H4z', s: 'M12 4l8 14H4zM1 13l6.500-1M16.500 11l6-2M17.500 13.500l5.500.5M12 4v0' },
    book: { f: 'M3 5c3.500-1.500 6.500-1 9 1 2.500-2 5.500-2.500 9-1v14c-3.500-1.500-6.500-1-9 1-2.500-2-5.500-2.500-9-1z', s: 'M3 5c3.500-1.500 6.500-1 9 1 2.500-2 5.500-2.500 9-1v14c-3.500-1.500-6.500-1-9 1-2.500-2-5.500-2.500-9-1zM12 6v14' },
    moon: { f: 'M19.500 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 11z', s: 'M19.500 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 11zM18 3v4M16 5h4' },
    slow: { f: 'M12 13l6-6H6z', s: 'M5 5l7 7 7-7M5 12l7 7 7-7' },
    phoenix: { f: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500z', s: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM12 17V8M8.500 11.500L12 8l3.500 3.500' },
    auto: { f: c(12, 12, 3.2), s: `${c(12, 12, 3.2)}M20.500 11A8.700 8.700 0 0 0 5 7M3.500 13A8.700 8.700 0 0 0 19 17M5 2.500V7h4.500M19 21.500V17h-4.500` },
    module: { f: 'M7 7h10v10H7z', s: 'M7 7h10v10H7zM9.500 7V3M14.500 7V3M9.500 21v-4M14.500 21v-4M7 9.500H3M7 14.500H3M21 9.500h-4M21 14.500h-4' },
    blessing: { f: 'M12 7l5 5-5 5-5-5z', s: 'M12 7l5 5-5 5-5-5zM12 1.500V4M12 20v2.500M1.500 12H4M20 12h2.500M4.500 4.500l2 2M19.500 4.500l-2 2M4.500 19.500l2-2M19.500 19.500l-2-2' },
    trial: { f: 'M4 3h16v9c0 4-4 7-8 9-4-2-8-5-8-9z', s: 'M6 4l12 14M18 4L6 18M4 16l4 4M20 16l-4 4M6 4v3M6 4h3M18 4v3M18 4h-3' },
    trophy: { f: 'M7 3h10v7a5 5 0 0 1-10 0z', s: 'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3c0 4 1.500 6 4.500 6M17 5h4c0 4-1.500 6-4.500 6M12 15v4M8 21h8' },
    settings: { f: c(12, 12, 3), s: `${c(12, 12, 3)}M4 7h4M12 7h8M4 17h9M17 17h3${c(10, 7, 2)}${c(15, 17, 2)}`.replace(c(12, 12, 3), '') },
    dome: { f: 'M3 17a9 9 0 0 1 18 0z', s: 'M3 17a9 9 0 0 1 18 0zM8 17c0-4 1.500-7 4-9 2.500 2 4 5 4 9M1.500 20.500h21' },
    keystone: { f: 'M5 4h14l-3 16H8z', s: 'M5 4h14l-3 16H8zM6 10h12' },
    chain: { f: '', s: `M2 5l5 3-2 3 6 2-2 3 6 2M15 18l7 3${c(19, 6, 2.5)}M9 7l7-.5` },
    enemy: { f: 'M9 9h6v6H9z', s: 'M4 4h16v16H4zM9 9h6v6H9z' },
    skull: { f: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500z', s: 'M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM12 7v9M8 12l4 4 4-4' }
  };
  /* Which icon belongs to which id in data.js: effects, upgrades, currencies, cards, weapons, modules, navigation. */
  LKUI.iconMap = {
    dmg: 'damage', aspd: 'speed', critD: 'critx', critC: 'crit', superC: 'ultimate', superD: 'critx', dpm: 'distance', rendD: 'rend', rendC: 'rend', bossD: 'crown', multiC: 'multishot', multiN: 'targets', rapidC: 'rapid', rapidT: 'clock', bounceC: 'bounce', bounceN: 'bounce',
    hp: 'health', thorn: 'thorns', defA: 'armor', defP: 'shield', steal: 'lifesteal', kbC: 'knockback', kbF: 'knockback', orbs: 'orb', orbD: 'orb', shockS: 'wave', shockF: 'wave', mineC: 'mine', mineD: 'mine', defy: 'revive', wallR: 'wall',
    cashW: 'cash', coins: 'coin', coinW: 'coin', gems: 'gem', freeA: 'free', freeD: 'free', freeU: 'free', pkgC: 'free', pkgA: 'free', skipA: 'shield', skipH: 'health', waveSkip: 'skip', startW: 'skip', rush: 'skip', start: 'plus',
    uwD: 'missile', uwCd: 'clock', uwT: 'clock', eHp: 'skull', eAtk: 'skull', eSpd: 'slow', eon: 'eons', wsCost: 'workshop', runCost: 'cash', labCost: 'lab', off: 'moon', offH: 'moon', cardP: 'cards', cardS: 'cards', modP: 'module', perkN: 'blessing', perkW: 'blessing', perkP: 'blessing', keepWs: 'workshop',
    aRun: 'auto', aWs: 'auto', aPerk: 'auto', aLab: 'auto', aNova: 'auto', aSing: 'auto',
    c_dmg: 'damage', c_hp: 'health', c_aspd: 'speed', c_regen: 'regen', c_cash: 'cash', c_coin: 'coin', c_range: 'range', c_defA: 'armor', c_crit: 'crit', c_steal: 'lifesteal', c_free: 'free', c_boss: 'crown', c_orb: 'orb', c_slow: 'slow', c_multi: 'prism', c_mine: 'mine', c_defP: 'wall', c_super: 'critx', c_perk: 'blessing', c_uw: 'missile', c_skip: 'clock', c_lab: 'lab', c_weak: 'skull', c_phoenix: 'phoenix', c_midas: 'interest', c_wrath: 'bolt', c_haste: 'rapid', c_star: 'dust',
    missile: 'missile', gold: 'coin', chrono: 'clock', poison: 'swamp', spot: 'light', gun: 'missile', armor: 'armor', gen: 'auto', core: 'module', sing: 'hole', eter: 'eons'
  };
  LKUI.iconFor = id => LKUI.iconMap[id] || (I[id] ? id : LKUI.iconMap[window.LK?.D?.EFF[id]?.as] || 'ultimate');   // rules use the icon of their stat
  LKUI.icons = I;
  LKUI.icon = (n, cls = '') => {
    const i = I[n] || I.ultimate;
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="${i.f}"/><path class="s" d="${i.s}"/></svg>`;
  };
  const cache = {};
  LKUI.drawIcon = (g, n, x, y, size, line, fill) => {
    const i = I[n] || I.ultimate, p = cache[n] || (cache[n] = [new Path2D(i.f), new Path2D(i.s)]);
    g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24);
    if (fill) { g.fillStyle = fill; g.fill(p[0]); }
    g.strokeStyle = line; g.lineWidth = 1.4; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.stroke(p[1]); g.restore();
  };
})();

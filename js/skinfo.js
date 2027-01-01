// WANDERING PRINCE 2 — what every skill does to one enemy, measured in the game itself on six dummies (tools/test/skinfo.js, v0.4.0).
// a..b = one hit as a multiple of attack power, n = hits, t = all of them together, s = one hit of a summoned soldier, al = soldiers, b2 = buffs
'use strict';
const SKI={
 prince:{Z:{a:16,b:16,n:1,t:16},X:{a:10.4,b:10.4,n:1,t:10.4},C:{a:6.4,b:6.4,n:1,t:6.4,b2:[{k:'atk',t:8,v:0.35}]},V:{a:0.96,b:27.2,n:7,t:32.96}},
 swordsman:{Z:{a:10.5,b:10.5,n:3,t:31.5},X:{a:16.8,b:16.8,n:1,t:16.8},C:{a:2.56,b:2.56,n:12,t:30.72,b2:[{k:'guard',t:3,v:0.65}]},V:{a:41.6,b:41.6,n:1,t:41.6}},
 sword_saint:{X:{a:9.6,b:27.2,n:2,t:36.8},C:{a:9.2,b:9.2,n:3,t:27.6},V:{a:3.6,b:43.2,n:10,t:75.6}},
 berserker:{X:{a:5.6,b:5.6,n:1,t:5.6,b2:[{k:'rage',t:8,v:0.4}]},C:{a:23.2,b:23.2,n:1,t:23.2},V:{a:0.96,b:25.6,n:21,t:98.56,b2:[{k:'rage',t:5,v:0.5}]}},
 spellblade:{X:{b2:[{k:'enchant',t:10,v:0.2}]},C:{a:0.96,b:16,n:8,t:34.56},V:{a:0.96,b:10.8,n:18,t:111.28}},
 mage:{Z:{a:9.5,b:9.5,n:3,t:28.5},X:{a:0.96,b:19.2,n:7,t:24.96},C:{a:11.2,b:11.2,n:1,t:11.2},V:{a:8,b:8,n:10,t:80}},
 archmage:{X:{a:4,b:4,n:4,t:16},C:{a:12,b:12,n:1,t:12},V:{a:0.96,b:17.6,n:12,t:59.68}},
 astromancer:{X:{a:2.72,b:15.2,n:10,t:39.68},C:{a:7.6,b:7.6,n:6,t:45.6},V:{a:0.96,b:49.6,n:7,t:55.36}},
 chronomancer:{X:{a:8,b:8,n:1,t:8},C:{a:12.8,b:12.8,n:1,t:12.8},V:{a:2.8,b:40,n:11,t:68}},
 necromancer:{Z:{a:13.5,b:13.5,n:2,t:27},X:{s:2.2,al:3},C:{a:11.2,b:13.6,n:2,t:24.8},V:{a:4.2,b:4.2,n:11,t:46.2}},
 death_lord:{X:{s:3.74,al:5},C:{a:12.8,b:12.8,n:1,t:12.8,b2:[{k:'command',t:8,v:0.5}]},V:{a:15.2,b:15.2,n:3,t:45.6}},
 lich:{X:{a:1.12,b:2.88,n:25,t:45.6},C:{a:3.36,b:3.36,n:7,t:23.52},V:{a:1.12,b:26.4,n:12,t:67.68}},
 soul_reaper:{X:{a:16,b:16,n:1,t:16},C:{a:8.8,b:8.8,n:1,t:8.8},V:{a:28.8,b:28.8,n:1,t:28.8}},
 assassin:{Z:{a:7.2,b:7.2,n:5,t:36},X:{a:24,b:24,n:1,t:24},C:{a:4.8,b:4.8,n:1,t:4.8},V:{a:4.4,b:36.8,n:9,t:72}},
 phantom:{X:{b2:[{k:'stealth',t:5.0,v:2},{k:'haste',t:5.0,v:0.35}]},C:{a:8.4,b:8.4,n:4,t:33.6},V:{a:9.6,b:14.4,n:5,t:56.4}},
 blade_dancer:{X:{a:4.4,b:4.4,n:8,t:35.2},C:{a:5.6,b:5.6,n:4,t:22.4},V:{a:2.88,b:25.6,n:21,t:83.2}},
 poison_king:{X:{a:0.44,b:3.96,n:26,t:65.88},C:{a:4.4,b:6.72,n:13,t:59.52},V:{a:0.88,b:36,n:32,t:132.88}},
 fighter:{Z:{a:4.2,b:4.2,n:6,t:25.2},X:{a:8,b:12,n:2,t:20},C:{a:13.6,b:13.6,n:1,t:13.6},V:{a:12,b:12,n:3,t:36,b2:[{k:'haste',t:8,v:0.5},{k:'atk',t:8,v:0.25}]}},
 fist_saint:{X:{a:28.8,b:28.8,n:1,t:28.8},C:{a:20.8,b:20.8,n:1,t:20.8},V:{a:68.8,b:68.8,n:1,t:68.8}},
 qi_master:{X:{a:4.96,b:4.96,n:8,t:39.68},C:{a:8.8,b:8.8,n:5,t:44},V:{a:64,b:64,n:1,t:64}},
 war_god:{X:{a:0.96,b:9.6,n:24,t:45.28,b2:[{k:'atk',t:10,v:0.45},{k:'haste',t:10,v:0.4},{k:'burnaura',t:10,v:1}]},C:{a:0.96,b:16,n:20,t:60.64},V:{a:0.96,b:25.6,n:17,t:87.44,b2:[{k:'atk',t:8,v:0.3}]}}
};

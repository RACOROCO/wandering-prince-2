// WANDERING PRINCE 2 — data. Names and stories of the classes follow the approved class document v1.0 word for word.
// Every number below (damage, cooldown, levels, drops) is a TRIAL value: change it here, no code needed.
'use strict';
const VER='0.2.0';
const RULE={adv1:10,adv2:30,cap:60,restMaxH:24,restLv:3,restMinM:10,trialLv:30,skillPow:2,cdMul:.5,boxEvery:3,ultCharge:100}; // class levels 10 / 30 are candidates, not final
const CLS={
 prince:{n:'왕자',tier:0,p:null,s:'잃어버린 왕국으로 돌아가는 길 위에 선 왕자',st:'기본 직업',res:'의지',c:'#ffd27a',ic:'crown',hp:1,atk:1,spd:1,rng:1.55},
 swordsman:{n:'검사',tier:1,p:'prince',s:'신도합일의 경지를 위해 검과의 인연을 택한 왕자',st:'검술·검기',res:'검기',c:'#ffc45a',ic:'sword',hp:1.15,atk:1.08,spd:1,rng:1.8},
 mage:{n:'마법사',tier:1,p:'prince',s:'자연과 우주의 힘으로 권능을 사용하는 마법사',st:'마력·원소',res:'마나',c:'#6ab8ff',ic:'rune',hp:.85,atk:1.2,spd:.96,rng:7},
 necromancer:{n:'네크로맨서',tier:1,p:'prince',s:'죽음의 경계 어딘가에서 힘을 불러오는 군주',st:'사령·소환',res:'영혼',c:'#b46cff',ic:'skull',hp:.95,atk:1.05,spd:.96,rng:6.5},
 assassin:{n:'암살자',tier:1,p:'prince',s:'빛이 닿지 않는 세계에서 적의 운명을 결정하는 자',st:'은신·암살·속도',res:'살기',c:'#c04a78',ic:'dagger',hp:.92,atk:1.12,spd:1.16,rng:1.5},
 fighter:{n:'격투가',tier:1,p:'prince',s:'어떠한 무기에도 의존하지 않고 자신의 육체를 초월하는 자',st:'체술·기공·각성',res:'투기',c:'#ff9a3c',ic:'fist',hp:1.2,atk:1.05,spd:1.06,rng:1.4},
 sword_saint:{n:'검성',tier:2,p:'swordsman',s:'검의 극의에 도달하여 공간마저 베는 자',st:'발도·검기·단일 폭딜',c:'#ffe08a',ic:'moon',hp:1.15,atk:1.32,spd:1.02,rng:2.1},
 berserker:{n:'광전사',tier:2,p:'swordsman',s:'끝없는 투쟁과 분노로 한계를 초월하는 전사',st:'분노·흡혈·폭주',c:'#ff4a34',ic:'burst',hp:1.42,atk:1.28,spd:1.04,rng:2.0},
 spellblade:{n:'마검사',tier:2,p:'swordsman',s:'검술과 마력을 융합하여 새로운 무의 경지를 개척한 자',st:'속성 검기·마력 부여',c:'#7a9cff',ic:'sword',hp:1.12,atk:1.27,spd:1.03,rng:2.0},
 archmage:{n:'대마법사',tier:2,p:'mage',s:'모든 원소의 법칙을 이해하고 지배하는 자',st:'원소 조합·광역 마법',c:'#ff9a4a',ic:'flame',hp:.9,atk:1.42,spd:.97,rng:7.5},
 astromancer:{n:'천체술사',tier:2,p:'mage',s:'별과 중력, 우주의 권능을 전장에 구현하는 자',st:'메테오·중력장',c:'#a88aff',ic:'star',hp:.9,atk:1.44,spd:.96,rng:7.5},
 chronomancer:{n:'시공술사',tier:2,p:'mage',s:'시간과 공간의 질서를 자신의 의지로 재편하는 자',st:'시간 제어·순간이동',c:'#7ae8f4',ic:'clock',hp:.95,atk:1.34,spd:1.08,rng:7},
 death_lord:{n:'사령군주',tier:2,p:'necromancer',s:'죽은 자들의 군단을 통솔하는 불멸의 지배자',st:'언데드 군단·소환 강화',c:'#a060ff',ic:'crown',hp:1.2,atk:1.22,spd:.96,rng:5},
 lich:{n:'리치',tier:2,p:'necromancer',s:'육체의 한계를 버리고 영원한 마력을 얻은 존재',st:'암흑 마법·지속 피해',c:'#5ae0e8',ic:'eye',hp:1,atk:1.36,spd:.95,rng:7},
 soul_reaper:{n:'영혼수확자',tier:2,p:'necromancer',s:'적의 영혼을 거두어 자신의 힘으로 축적하는 자',st:'영혼 축적·처형',c:'#c87aff',ic:'scythe',hp:1.1,atk:1.34,spd:1.05,rng:2.3},
 phantom:{n:'팬텀',tier:2,p:'assassin',s:'존재와 기척을 지워 누구도 인식할 수 없는 암살자',st:'은신·급소 공격',c:'#a45cff',ic:'ghost',hp:.95,atk:1.42,spd:1.2,rng:1.6},
 blade_dancer:{n:'블레이드 댄서',tier:2,p:'assassin',s:'수많은 칼날과 초고속 연격으로 전장을 휩쓰는 자',st:'쌍검·연격·기동',c:'#ff6aa0',ic:'petal',hp:1,atk:1.32,spd:1.2,rng:1.8},
 poison_king:{n:'독왕',tier:2,p:'assassin',s:'극독과 상태이상으로 강대한 적마저 무너뜨리는 자',st:'독 중첩·확산',c:'#7aea4a',ic:'drop',hp:1.05,atk:1.24,spd:1.12,rng:1.6},
 fist_saint:{n:'권성',tier:2,p:'fighter',s:'단 한 번의 주먹으로 산과 대지를 무너뜨리는 자',st:'강타·충격파',c:'#ffd050',ic:'fist',hp:1.3,atk:1.36,spd:1.02,rng:1.6},
 qi_master:{n:'기공사',tier:2,p:'fighter',s:'내면의 기운을 응축하여 파괴적인 에너지로 방출하는 자',st:'기탄·기공 폭발',c:'#5ac8ff',ic:'orb',hp:1.1,atk:1.34,spd:1.04,rng:6},
 war_god:{n:'투신',tier:2,p:'fighter',s:'육체의 모든 제한을 해방하여 전투 자체를 초월한 자',st:'콤보·각성·한계 해방',c:'#ff7a2a',ic:'burst',hp:1.38,atk:1.3,spd:1.12,rng:1.6},
};
const TIER1=Object.keys(CLS).filter(k=>CLS[k].tier===1), KIDS=k=>Object.keys(CLS).filter(q=>CLS[q].p===k);
const resOf=k=>CLS[k].res||CLS[CLS[k].p].res;
// a class may only be taken from its own parent
const canAdvance=(from,to)=>!!CLS[to]&&CLS[to].p===from;
const MOB={
 soldier:{n:'해골 병사',hp:62,atk:9,exp:20,gold:[4,9],spd:1.9,rng:1.35,ai:'melee',s:.94,r:.42,h:1.75,act:'slashR',wind:.5,cd:1.7},
 archer:{n:'해골 궁수',hp:46,atk:10,exp:23,gold:[5,10],spd:1.7,rng:6.2,ai:'range',s:.92,r:.4,h:1.8,act:'shoot',wind:.75,cd:2.4},
 boar:{n:'어린 멧돼지',hp:84,atk:11,exp:26,gold:[5,12],spd:2.3,rng:4.2,ai:'charge',s:.92,r:.55,h:1.15,act:'paw',wind:.7,cd:3,quad:1},
 captain:{n:'해골 대장',hp:560,atk:19,exp:190,gold:[60,90],spd:1.75,rng:2.1,ai:'captain',s:1.28,r:.62,h:2.55,act:'chop',wind:.85,cd:2.3,elite:1},
 boss:{n:'붉은 갈기',title:'노을 황야의 폭군',hp:6000,atk:26,exp:900,gold:[300,420],spd:2.7,rng:3,ai:'boss',s:2.0,r:1.55,h:3.2,quad:1,boss:1},
 dummy:{n:'허수아비',hp:1e9,atk:0,exp:0,gold:[0,0],spd:0,rng:0,ai:'none',s:1,r:.45,h:1.8,dummy:1},
};
const CAMPS=[['soldier',31,-14.5,3],['soldier',36,-20.5,3],['boar',40,-13.4,2],['archer',45,-20.2,3],['boar',50.5,-10.8,3],['soldier',54.5,-16.6,3],['archer',59,-20.6,2],['boar',47.5,-26.6,2],['captain',61.4,-13.6,1]];
const GRADE=[{n:'일반',c:'#c8c0b4',m:1},{n:'희귀',c:'#5ab0ff',m:1.45},{n:'영웅',c:'#c070ff',m:2.1},{n:'전설',c:'#ffb03a',m:3.1}];
const SLOT={weapon:{n:'무기',ic:'sword',atk:4.2},armor:{n:'갑옷',ic:'shield',hp:30,def:1.5},cape:{n:'망토',ic:'wing',hp:18,crit:1.2},neck:{n:'목걸이',ic:'drop',hp:14,atk:1.1},ring:{n:'반지',ic:'ring',atk:1.6,crit:.8},ear:{n:'귀걸이',ic:'star',atk:1.0,crit:1.4}};
const BASE={weapon:['낡은 순례자의 무기','노을 강철 무기','대장의 전장 무기','왕가의 유산 무기'],armor:['누빈 가죽 갑옷','황야 사냥꾼 갑옷','해골 대장의 판금','왕실 근위 갑옷'],cape:['바랜 여행 망토','노을빛 망토','전장의 붉은 망토','왕자의 귀환 망토']};
const SETS={mane:{n:'붉은 갈기 세트',items:{weapon:'붉은 갈기의 무기',neck:'송곳니 목걸이',ring:'갈기 매듭 반지',ear:'불씨 귀걸이'},b2:'공격력 +10%',b4:'돌진(회피) 뒤 3초 동안 피해 +35%'}};
const expNeed=l=>Math.round(38*Math.pow(l,1.52)+12);
const QUESTS=[
 {id:'q1',by:'priest',n:'돌아온 왕자',t:'마을 밖 해골 병사가 길을 막고 있어요. 돌아오신 걸 모두가 보게 해 주세요.',go:[['kill','soldier',5]],exp:70,gold:60},
 {id:'q2',by:'smith',n:'빈손의 왕자',t:'그 검으로 왕국을 되찾겠다고? 이걸 받아라. 가방을 열어 장비를 착용하고 와라.',go:[['equip',null,1]],exp:60,gold:40,give:['weapon',1]},
 {id:'q3',by:'priest',n:'황야의 소리',t:'밤마다 화살 소리와 울음소리가 들려요. 궁수와 멧돼지를 줄여 주세요.',go:[['kill','archer',4],['kill','boar',4]],exp:210,gold:120},
 {id:'q4',by:'smith',n:'옛 근위대장',t:'해골 대장은 한때 왕실 근위대장이었다. 이제 쉬게 해 다오.',go:[['kill','captain',1]],exp:330,gold:200,give:['armor',2]},
 {id:'q5',by:'priest',n:'다섯 갈래의 길',t:'Lv.10이 되면 당신의 길을 고르세요. 그 힘으로 황야의 폭군, 붉은 갈기를 쓰러뜨려 주세요.',go:[['class',null,1],['kill','boss',1]],exp:600,gold:500,give:['cape',3]},
 {id:'q6',by:'rest',n:'재가 내리는 숲',t:'황야 남쪽 숲에서 밤마다 불티가 날아와. 늑대와 도적 때문에 아무도 못 들어가지. 네가 길을 열어 줄래?',go:[['kill','wolf',6],['kill','bandit',5]],exp:3000,gold:400,give:['weapon',2]},
 {id:'q7',by:'smith',n:'달이 멈춘 폐허',t:'숲 동쪽 폐허의 쇠는 밤하늘 색이 난다더군. Lv.20이 되거든 망령과 석상을 치우고 와라.',go:[['kill','wraith',8],['kill','sentry',4]],exp:7000,gold:900,give:['armor',2]},
 {id:'q8',by:'priest',n:'마지막 고개',t:'폐허 너머 눈 덮인 고개를 지나야 옛 왕국이 보여요. Lv.30의 힘이라면 건널 수 있을 거예요.',go:[['kill','fwolf',8],['kill','icegol',4]],exp:13000,gold:1600,give:['cape',2]},
 {id:'q9',by:'rest',n:'시련의 문',t:'불씨가 셋을 비추고 있어. 거신, 기사, 그리고 겨울. 그중 하나라도 쓰러뜨릴 수 있겠어?',go:[['trial',null,1]],exp:16000,gold:2500,give:['weapon',3]},
];

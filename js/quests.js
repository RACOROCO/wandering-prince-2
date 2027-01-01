// WANDERING PRINCE 2 — v0.4.0: the story told through errands. One main line from Lv.1 to Lv.100, and a repeatable errand from every helper.
// go: ['kill',monster,count] · ['equip'] · ['class'] · ['trial',boss or null,count] · ['go',region]
'use strict';
const NPCN={priest:'태양 사제 리에나',smith:'대장장이 도르간',rest:'불씨지기 노아',rowen:'망명 기사 로웬',mira:'떠돌이 상인 미라',selen:'별점술사 셀렌',nur:'대장장이 누르',kairen:'국경 수비대장 카이렌'};
const NPCL={priest:0,smith:0,rest:0,rowen:1,mira:1,selen:2,nur:2,kairen:2};
// lv: level the reward is made for · rq: level needed to take it · f: experience as a share of one level · st: upgrade stones · sc: scrolls
const QUESTS=[
 {id:'q1',by:'priest',n:'돌아온 왕자',lv:3,rq:1,f:1.2,gold:300,st:5,t:'마을 밖 해골 병사가 길을 막고 있어요. 돌아오신 걸 모두가 알 수 있게, 그 길을 완전히 비워 주세요.',go:[['kill','soldier',100]],th:'고마워요. 사람들이 다시 문을 열기 시작했어요.'},
 {id:'q2',by:'smith',n:'빈손의 왕자',lv:3,rq:1,f:.5,gold:200,st:10,give:['weapon',1],t:'그 검으로 왕국을 되찾겠다고? 이걸 받아라. 가방을 열어 장비를 착용하고 와라.',go:[['equip',null,1]],th:'그래, 이제야 왕자답군.'},
 {id:'q3',by:'priest',n:'황야의 소리',lv:6,rq:3,f:1.1,gold:600,st:8,sc:2,t:'밤마다 화살 소리와 울음소리가 들려요. 궁수와 멧돼지가 너무 많아졌어요.',go:[['kill','archer',60],['kill','boar',60]],th:'어젯밤엔 처음으로 조용했어요.'},
 {id:'q4',by:'smith',n:'옛 근위대장',lv:8,rq:5,f:1.2,gold:900,st:12,give:['armor',2],t:'해골 대장은 한때 왕실 근위대장이었다. 부하 백 명과 함께, 이제 쉬게 해 다오.',go:[['kill','captain',2],['kill','soldier',100]],th:'…편히 쉬게. 자네도 고생했네.'},
 {id:'q5',by:'priest',n:'다섯 갈래의 길',lv:10,rq:8,f:2,gold:1500,st:15,give:['cape',3],boss:1,t:'Lv.10이 되면 당신의 길을 고르세요. 그 힘으로 황야의 폭군, 붉은 갈기를 쓰러뜨려 주세요.',go:[['class',null,1],['kill','boss',1]],th:'황야가 조용해졌어요. 이제 정말, 돌아오신 거군요.'},
 {id:'q6',by:'rest',n:'재가 내리는 숲',lv:13,rq:10,f:1,gold:1800,st:12,sc:2,give:['weapon',2],t:'황야 남쪽 숲에서 밤마다 불티가 날아와. 늑대와 도적 때문에 아무도 못 들어가지. 네가 길을 열어 줄래?',go:[['kill','wolf',80],['kill','bandit',70]],th:'숲의 불티가 잦아들었어. 고마워.'},
 {id:'a1',by:'smith',n:'우두머리의 울음',lv:17,rq:14,f:1.1,gold:2400,st:18,sc:2,t:'늑대는 우두머리를 따른다. 우두머리 셋이 번갈아 무리를 이끈다더군. 무리째 흩어 놓고 와라.',go:[['kill','alpha',3],['kill','wolf',110]],th:'이제 나무꾼들이 숲에 들어갈 수 있겠군.'},
 {id:'q7',by:'smith',n:'달이 멈춘 폐허',lv:21,rq:19,f:1,gold:3200,st:20,sc:2,give:['armor',2],t:'숲 동쪽 폐허의 쇠는 밤하늘 색이 난다더군. Lv.20이 되거든 망령과 석상을 치우고 와라.',go:[['kill','wraith',90],['kill','sentry',40]],th:'이 쇳빛… 정말 밤하늘이군. 잘 다녀왔다.'},
 {id:'a2',by:'priest',n:'꺼지지 않는 달빛',lv:26,rq:23,f:1.1,gold:4200,st:22,sc:3,t:'폐허의 술사들이 달을 붙잡아 두고 있어요. 감시자까지 쓰러뜨려야 아침이 돌아와요.',go:[['kill','cult',120],['kill','warden',3]],th:'보세요, 폐허 쪽 하늘이 밝아졌어요.'},
 {id:'q8',by:'priest',n:'마지막 고개',lv:31,rq:29,f:1,gold:5200,st:25,sc:3,give:['cape',2],t:'폐허 너머 눈 덮인 고개를 지나야 옛 왕국이 보여요. Lv.30의 힘이라면 건널 수 있을 거예요.',go:[['kill','fwolf',100],['kill','icegol',40]],th:'고개 너머로 탑이 보였다고요? 그곳이 옛 왕국이에요.'},
 {id:'q9',by:'rest',n:'시련의 문',lv:32,rq:30,f:1.8,gold:6000,st:30,sc:4,dim:2,give:['weapon',3],boss:1,t:'불씨가 셋을 비추고 있어. 거신, 기사, 그리고 겨울. 그중 하나라도 쓰러뜨릴 수 있겠어?',go:[['trial',null,1]],th:'불씨가 웃고 있어. 너라면 정말 해낼 것 같아.'},
 {id:'a3',by:'smith',n:'얼어붙은 근위대',lv:35,rq:32,f:1,gold:6800,st:30,sc:3,t:'고개에서 얼어 죽은 병사들은 왕성의 근위대였다. 갑옷에 새겨진 이름이라도 거두어 다오.',go:[['kill','frostsk',90],['kill','fsham',70]],th:'…아는 이름이 셋이나 있군. 고맙다.'},
 {id:'a4',by:'rest',n:'이름을 잃은 검',lv:36,rq:35,f:1.8,gold:7600,st:35,sc:4,dim:2,boss:1,t:'망각의 기사 베인. 네 아버지의 검이었던 사람이야. 이름을 돌려주고 와.',go:[['trial','vein',1]],th:'이제 그 사람도 집으로 돌아갔겠지.'},
 {id:'a5',by:'priest',n:'서리 군주의 깃발',lv:39,rq:37,f:1.1,gold:8600,st:36,sc:4,t:'고개 끝의 서리 군주가 옛 왕국으로 가는 문을 얼려 두었어요. 늑대 떼와 함께 물리쳐 주세요.',go:[['kill','jarl',3],['kill','fwolf',130]],th:'문이 녹기 시작했어요. 이제 정말로 돌아갈 수 있어요.'},
 {id:'a6',by:'rest',n:'고개를 삼킨 겨울',lv:40,rq:40,f:1.8,gold:9500,st:40,sc:4,dim:3,boss:1,t:'마지막으로 하나 남았어. 서리엄니 라그. 그 겨울을 끝내야 문 너머에도 봄이 와.',go:[['trial','rag',1]],th:'불씨가 네 쪽으로 기울어. 떠날 때가 된 거야.'},
 // ---- the old kingdom
 {id:'b1',by:'priest',n:'왕국으로',lv:40,rq:40,f:.8,gold:10000,st:40,sc:3,t:'고개 끝의 문을 지나면 망명자들의 야영지가 있어요. 그곳 사람들에게 불씨가 살아 있다고 전해 주세요.',go:[['go','camp',1]],th:'보였나요? 그 사람들, 아직도 기다리고 있었군요.'},
 {id:'b2',by:'rowen',n:'닫힌 성문',lv:42,rq:40,f:1,gold:11000,st:42,sc:3,t:'전하…? 정말 전하십니까. 성문은 안에서 잠겼습니다. 명령을 잊은 근위병부터 재워 주십시오.',go:[['kill','gsol',110],['kill','garch',60]],th:'제 부하들이었습니다. 이제야 교대해 줄 수 있었군요.'},
 {id:'b3',by:'mira',n:'사슬 소리',lv:46,rq:44,f:1,gold:12500,st:45,sc:4,t:'내 짐마차를 부순 게 그 사냥개들이야! 성문 골렘도 길을 막고. 치워 주면 좋은 물건을 내줄게.',go:[['kill','ghound',100],['kill','ggol',45]],th:'이제 장사할 맛이 나네. 자, 약속한 거.'},
 {id:'b4',by:'rowen',n:'문지기의 마지막 밤',lv:50,rq:49,f:1.8,gold:14000,st:50,sc:5,dim:3,give:['armor',3],boss:1,t:'성문장 바르도. 나라가 무너진 날에도 문을 열지 않은 분입니다. 문을 열어 달라고, 검으로 청하십시오.',go:[['trial','bardo',1],['kill','gcap',2]],th:'…문이 열렸습니다. 스승님, 편히 쉬십시오.'},
 {id:'b5',by:'mira',n:'유리로 핀 꽃',lv:53,rq:51,f:1,gold:15500,st:50,sc:4,t:'성문 너머 평원은 꽃이 전부 유리야. 예쁘다고 다가갔다간 딱정벌레에게 먹혀. 꽃씨 좀 모으게 벌레부터 줄여 줘.',go:[['kill','beetle',160]],th:'이 꽃씨, 밤에도 빛나. 어디에 심을까?'},
 {id:'b6',by:'rowen',n:'꽃밭의 주술사',lv:57,rq:55,f:1,gold:17000,st:54,sc:4,t:'평원을 유리로 만든 자들이 아직 남아 있습니다. 백성들이 그 안에 갇혀 있습니다.',go:[['kill','glmage',110],['kill','glgol',50]],th:'유리 속에서 몇 사람이 눈을 떴습니다. 기적입니다.'},
 {id:'b7',by:'mira',n:'유리뿔 여왕',lv:60,rq:58,f:1.2,gold:18500,st:58,sc:5,give:['weapon',3],t:'여왕벌레의 뿔은 부르는 게 값이야. 셋만 잡아 줘. 무기도 하나 얹어 줄게.',go:[['kill','gqueen',3],['kill','beetle',120]],th:'와… 진짜 해냈네. 너 정말 왕자 맞구나?'},
 {id:'b8',by:'rowen',n:'왕성의 발소리',lv:62,rq:60,f:1,gold:20000,st:60,sc:4,t:'왕성입니다. 복도마다 기사들이 아직 순찰을 돕니다. 전하의 발소리로 그들을 깨워 주십시오.',go:[['kill','kkn',120],['kill','karch',60]],th:'동쪽 회랑이 조용해졌습니다. 거의 다 왔습니다.'},
 {id:'b9',by:'rowen',n:'빈 왕좌',lv:66,rq:65,f:1.8,gold:22000,st:64,sc:5,dim:4,boss:1,t:'왕좌는 비어 있는데 명령은 계속 내려옵니다. 섭정을 끌어내리십시오. 그 자리는 전하의 것입니다.',go:[['trial','regen',1]],th:'왕좌에 앉지 않으셨다고요? …그래서 저희가 전하를 따르는 겁니다.'},
 {id:'b10',by:'mira',n:'왕성의 책장',lv:69,rq:66,f:1.1,gold:24000,st:66,sc:6,give:['cape',3],t:'궁정 마도사들이 지키는 책장에 별나라로 가는 길이 적혀 있대. 공작도 그걸 찾고 있어. 먼저 가져와!',go:[['kill','comage',130],['kill','kduke',3],['kill','kgar',40]],th:'“해가 뜨지 않는 나라, 베스페라”. 왕성 끝의 문이야!'},
 // ---- Vespera
 {id:'c1',by:'rowen',n:'밤하늘의 나라로',lv:70,rq:70,f:.8,gold:25000,st:70,sc:4,t:'왕국을 무너뜨린 밤은 베스페라에서 왔습니다. 왕성 끝의 문을 지나 그 나라를 찾아가십시오.',go:[['go','vtown',1]],th:'별빛으로 사는 도시라… 살아서 다시 뵙겠습니다, 전하.'},
 {id:'c2',by:'selen',n:'별이 떨어지는 해안',lv:72,rq:70,f:1,gold:26500,st:72,sc:4,t:'당신이 올 거라고 별이 말했어요. 해안에 떨어진 별을 갑충들이 먹고 있어요. 별이 다 사라지기 전에 부탁해요.',go:[['kill','stcrab',170]],th:'오늘 밤은 별이 열두 개 늘었어요. 당신 덕분이에요.'},
 {id:'c3',by:'nur',n:'은빛 가죽',lv:76,rq:73,f:1,gold:28500,st:76,sc:5,t:'도르간의 제자라고? 아니, 그 망치질이 눈에 익어서. 은빛 늑대와 약탈자를 치우면 밤하늘 쇠를 내주지.',go:[['kill','silwolf',110],['kill','shband',80]],th:'좋은 물건이군. 스승님도 기뻐하셨을 거다.'},
 {id:'c4',by:'kairen',n:'조수의 파수꾼',lv:79,rq:77,f:1.2,gold:30500,st:80,sc:5,give:['armor',3],t:'밀물 때마다 거대한 파수꾼이 올라온다. 수비대로는 막을 수 없다. 도와주겠나?',go:[['kill','tide',3],['kill','stcrab',130]],th:'수비대가 오랜만에 잠을 잤다. 빚을 졌군.'},
 {id:'c5',by:'selen',n:'권능의 문턱',lv:80,rq:80,f:1.9,gold:33000,st:85,sc:6,dim:4,boss:1,t:'각 길의 끝에 닿은 사람은 세계의 법칙에 간섭하기 시작해요. 천둥날개를 이기면, 당신의 권능이 눈을 뜰 거예요.',go:[['trial','volk',1]],th:'느껴지나요? 당신 안에서 무언가 깨어나고 있어요. 그 이름은 곧 알게 될 거예요.'},
 {id:'c6',by:'nur',n:'비룡의 비늘',lv:83,rq:81,f:1,gold:35000,st:88,sc:5,t:'천둥 비룡의 비늘은 번개를 먹는다. 골렘의 뇌석과 함께 녹이면 세상에 없던 쇠가 되지.',go:[['kill','drake',130],['kill','thgol',50]],th:'들리나? 쇠가 천둥 소리를 낸다.'},
 {id:'c7',by:'kairen',n:'폭풍을 부르는 자들',lv:87,rq:84,f:1,gold:37500,st:92,sc:5,t:'고원의 폭풍은 자연이 아니다. 주술사들이 공허의 문을 열려고 번개를 모으고 있다.',go:[['kill','tsham',140]],th:'하늘이 갰다. 그런데… 저 너머가 더 어둡군.'},
 {id:'c8',by:'selen',n:'고원의 주인',lv:90,rq:88,f:1.2,gold:40000,st:96,sc:6,give:['weapon',3],t:'우두머리 비룡이 공허로 가는 길목에 둥지를 틀었어요. 길을 열어야 해요.',go:[['kill','eldrake',3],['kill','drake',150]],th:'길이 열렸어요. 이 앞은, 별도 읽을 수 없는 곳이에요.'},
 {id:'c9',by:'kairen',n:'공허의 군대',lv:93,rq:90,f:1,gold:43000,st:100,sc:6,t:'왕좌 앞에 군대가 모여 있다. 네 왕국을 무너뜨린 바로 그 군대다.',go:[['kill','vkn',130],['kill','vwolf',70]],th:'선봉이 무너졌다. 이제 왕좌만 남았다.'},
 {id:'c10',by:'nur',n:'마지막 망치질',lv:95,rq:93,f:1,gold:46000,st:110,sc:7,t:'공허석과 사제들의 봉인. 그것만 있으면 네 무기에 마지막 망치질을 할 수 있다.',go:[['kill','vcult',110],['kill','vgol',60]],th:'다 됐다. 이건 내 평생의 쇠다.'},
 {id:'c11',by:'selen',n:'밤을 삼킨 자',lv:96,rq:95,f:2,gold:52000,st:130,sc:8,dim:6,boss:1,t:'별이 꺼진 자리에 그가 앉아 있어요. 모든 밤이 시작된 곳. 당신의 불씨로 아침을 데려와 주세요.',go:[['trial','night',1]],th:'보이나요…? 베스페라에 처음으로 새벽이 오고 있어요.'},
 {id:'c12',by:'kairen',n:'돌아가는 길',lv:99,rq:97,f:1.2,gold:60000,st:150,sc:8,dim:5,give:['cape',3],t:'남은 기사단장들이 달아나고 있다. 그들을 놓치면 밤은 다시 온다. 함께 끝내자.',go:[['kill','vcap',4],['kill','vkn',180]],th:'끝났다. 왕자여, 이제 어디로 가겠나? …아니, 묻지 않아도 알겠군.'},
];
const qExp=q=>Math.round(expNeed(Math.min(q.lv,RULE.cap-1))*q.f/10)*10;
const curQ=()=>QUESTS[P.q.i]||null, qReady=()=>{ const q=curQ(); return !!q&&P.lv>=q.rq; };
const goN=g=>g[0]==='kill'?MOB[g[1]].n+' 처치':g[0]==='equip'?'장비 착용':g[0]==='trial'?(g[1]?MOB[g[1]].n:'시련의 보스')+' 토벌':g[0]==='go'?REG[g[1]].n+' 도착':'Lv.10 전직';
/* ---------- repeatable errands: hunting for most, a boss outing for the fire keeper, the knight and the captain ---------- */
const SIDEB={rest:1,rowen:1,kairen:1};
function sideOffer(id){ const a=[]; for(let i=0;i<3;i++) for(const c of LANDS[i].camps) if(!MOB[c[0]].elite&&!MOB[c[0]].boss) a.push([c[0],c[4]||campLv(c[1])]); const l=P.lv,N=(P.sn=P.sn||{})[id]||0; if(SIDEB[id]&&N%2===0){ const t=TRIALS.filter(q=>P.lv>=q.lv).pop(); if(t) return {t:'trial',k:t.k,n:1,p:0,lv:l,f:.8}; } const near=a.filter(q=>Math.abs(q[1]-l)<=3),L=(near.length?near:a.sort((x,y)=>Math.abs(x[1]-l)-Math.abs(y[1]-l)).slice(0,3)),ks=[...new Set(L.map(q=>q[0]))],k=ks[(N+id.length)%ks.length]; return {t:'kill',k,n:150,p:0,lv:l,f:.45}; }
const sideN=s=>s.t==='trial'?`${MOB[s.k].n} 토벌`:`${MOB[s.k].n} 처치`;
const sideRw=s=>({exp:Math.round(expNeed(Math.min(s.lv,RULE.cap-1))*s.f/10)*10,gold:Math.round((120+60*s.lv)*(s.t==='trial'?2.2:1)),st:Math.round((8+s.lv*.4)*(s.t==='trial'?1.6:1)),sc:s.t==='trial'?3:1});
function sideTake(id){ P.side[id]=sideOffer(id); UI.quest(); save(); }
function sideDone(id){ const s=P.side[id]; if(!s||s.p<s.n) return null; const r=sideRw(s); delete P.side[id]; (P.sn=P.sn||{})[id]=(P.sn[id]||0)+1; P.gold+=r.gold; P.stone+=r.st; r.got=giveScr(r.sc); SFX.coin(); gainExp(r.exp); UI.quest(); UI.hud(1); save(); return r; }
function giveScr(n){ const a=[]; for(let i=0;i<n;i++){ const q=rollScr(P.lv); gainScr(q); a.push(q); } return a; }
/* ---------- progress ---------- */
function quest(ev,k){ if(LAB) return; let ch=0; for(const id in P.side){ const s=P.side[id]; if(s.t===ev&&s.k===k&&s.p<s.n){ s.p++; ch=1; if(s.p>=s.n){ SFX.skLearn(); toast(`부탁 완료! ${NPCN[id]}에게 알려 주세요`,'#a8f0c8'); } } } const q=curQ(); if(q&&P.q.s===1){ q.go.forEach((g,i)=>{ if(g[0]===ev&&(g[1]===k||g[1]==null)&&P.q.p[i]<g[2]){ P.q.p[i]++; ch=1; } }); questChk(); } if(ch) UI.quest(); }
function questChk(){ const q=curQ(); if(!q||P.q.s!==1) return; q.go.forEach((g,i)=>{ if(g[0]==='class'&&CLS[P.cls].tier>=1) P.q.p[i]=1; if(g[0]==='equip'&&Object.values(P.eq).some(Boolean)) P.q.p[i]=1; if(g[0]==='go'&&P.seen['z_'+g[1]]) P.q.p[i]=1; }); if(q.go.every((g,i)=>P.q.p[i]>=g[2])){ P.q.s=2; SFX.skLearn(); toast('의뢰 완료! '+NPCN[q.by]+'에게 돌아가세요','#ffe08a'); } }
function questTake(){ const q=curQ(); if(!q||P.lv<q.rq) return; P.q.s=1; P.q.p=q.go.map(()=>0); if(q.give&&q.go[0][0]==='equip') gainItem(mkItem(q.give[0],q.give[1])); questChk(); UI.quest(); save(); }
function questDone(){ const q=curQ(); if(!q||P.q.s!==2) return; P.gold+=q.gold; P.stone+=q.st||0; if(q.dim) P.dim+=q.dim; const sc=giveScr(q.sc||0); if(q.give&&q.go[0][0]!=='equip') gainItem(mkItem(q.give[0],q.give[1],null,Math.min(q.lv,P.lv))); const n=curQ.n=QUESTS[P.q.i+1]; P.q={i:P.q.i+1,id:n?n.id:'end',s:0,p:[]}; SFX.coin(); toast([`골드 +${q.gold.toLocaleString()}`,q.st?`강화석 +${q.st}`:'',q.dim?`차원석 +${q.dim}`:'',sc.length?`주문서 +${sc.length}`:''].filter(Boolean).join(' · '),'#ffe0a0'); gainExp(qExp(q)); UI.quest(); UI.hud(1); save(); if(!n) after(1,()=>UI.ending()); }
// saves keep the name of the errand, so new ones can be put in between; older saves only knew its number (q1–q9)
function fixQ(q){ q=q||{i:0,s:0,p:[]}; let i=-1; if(q.id) i=q.id==='end'?QUESTS.length:QUESTS.findIndex(z=>z.id===q.id); else i=q.i>=9?QUESTS.findIndex(z=>z.id==='a3'):QUESTS.findIndex(z=>z.id==='q'+((q.i|0)+1)); if(i<0) i=0; const z=QUESTS[i],o={i,id:z?z.id:'end',s:q.s|0,p:[]}; if(z){ o.p=z.go.map((g,j)=>Math.min(g[2],q.p&&q.p[j]|0)); if(o.s===2&&!z.go.every((g,j)=>o.p[j]>=g[2])) o.s=1; } return o; }
// where to walk next: [x,z] in this country, or the gate that leads towards it
function wayTo(l,f){ if(l===land) return f(); const g=GATES.find(q=>q.land===land&&(l>land?q.to>land:q.to<land)); return g?[g.x,g.z+1.6,'gate']:null; }
function goalOf(t,k){ if(t==='kill'){ if(k==='boss') return wayTo(0,()=>[74,-34]); return wayTo(campLand(k),()=>{ let b=null,bd=1e9; for(const c of CAMPS) if(c[0]===k){ const d=hyp(c[1]-P.x,c[2]-P.z); if(d<bd){ bd=d; b=[c[1],c[2]]; } } return b; }); } if(t==='go') return wayTo(regLand(k),()=>REG[k].way); return null; }
const npcAt=id=>wayTo(NPCL[id],()=>W0.npc[id]);

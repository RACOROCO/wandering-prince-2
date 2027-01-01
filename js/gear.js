// WANDERING PRINCE 2 — v0.3.0: what a piece of gear can do. Random lines, sets, scrolls, dimension stars, sorting, salvage.
// All numbers are TRIAL values.
'use strict';
/* ---------- abilities ----------  v = value of one line on a common stage-1 piece · w = worth of one point, for the total score · a/d = attack or defence kind */
const ST={atk:{n:'추가 공격력',v:17.6,w:1.25,f:1,k:'a'},atkP:{n:'공격력',v:2.0,w:17,p:1,k:'a'},crit:{n:'치명타 확률',v:1.6,w:14,p:1,k:'a'},critd:{n:'치명타 피해',v:4.5,w:6,p:1,k:'a'},pen:{n:'방어력 관통',v:3.0,w:8,p:1,k:'a'},dmg:{n:'피해량 증가',v:1.8,w:19,p:1,k:'a'},boss:{n:'보스 피해',v:3.2,w:7,p:1,k:'a'},
 hp:{n:'추가 체력',v:22,w:1.0,f:1,k:'d'},hpP:{n:'체력',v:2.8,w:11,p:1,k:'d'},def:{n:'추가 방어력',v:1.5,w:12,f:1,k:'d'},defP:{n:'방어력',v:4.0,w:5,p:1,k:'d'},cdr:{n:'재사용 시간 감소',v:1.1,w:20,p:1,k:'a'}};
const STK=Object.keys(ST), LINES=3;
const stTxt=(k,v)=>'+'+(ST[k]&&ST[k].f?(k==='def'?v.toFixed(1):Math.round(v).toLocaleString()):v.toFixed(1)+'%');
const PCT=[1,1.5,2.2,3.2]; // percent lines grow more slowly with grade than flat ones (GRADE.m)
const lineBase=(k,g,lv,set)=>ST[k].v*(ST[k].f?GRADE[g].m*(1+lv*.035)*(1+.06*(tierOf(lv)-1)):PCT[g]*(1+.08*(tierOf(lv)-1)))*(set?1.12:1);
// the weapon always carries attack and the armour always carries health or defence; everything else is luck
function rollLines(s,g,set,lv,keep=[]){ const o=keep.slice(0,LINES),has=new Set(o.map(q=>q[0])); const add=k=>{ if(has.has(k)||o.length>=LINES) return; has.add(k); const q=+rnd(.7,1.3).toFixed(3); let v=lineBase(k,g,lv,set)*q*(s==='weapon'&&k==='atk'?1.9:s==='armor'&&ST[k].k==='d'?1.35:1); o.push([k,+(k==='hp'||k==='atk'?Math.round(v):v.toFixed(2)),q]); }; if(s==='weapon') add('atk'); if(s==='armor') add(Math.random()<.5?'hp':'def'); while(o.length<LINES) add(STK[Math.floor(rnd(STK.length))]); return o; }
function mkItem(s,g,set,lv){ lv=Math.max(1,Math.round(lv||P.lv)); return {id:uid(),s,g,n:set?SETS[set].items[s]:TIER[tierOf(lv)].n+' '+SLOT[s].n,o:rollLines(s,g,set,lv),plus:0,set:set||null,nw:1,lv,t:tierOf(lv),sc:[],dim:0,lk:0,at:Date.now()}; }
// pieces from v0.1–0.2 had fixed abilities: keep those, then fill up to three lines
function oldItem(it){ if(!it||!SLOT[it.s]||!GRADE[it.g]) return null; if(!Array.isArray(it.o)){ it.lv=it.lv||1; it.t=it.t||1; const keep=Object.keys(it.st||{}).filter(k=>ST[k]&&it.st[k]>0).map(k=>[k,+it.st[k],1]); it.o=rollLines(it.s,it.g,it.set,it.lv,keep); delete it.st; } it.sc=Array.isArray(it.sc)?it.sc:[]; it.dim=clamp(it.dim|0,0,10); it.plus=clamp(it.plus|0,0,10); return it; }
const PLUS=.08, DIMB=[0,.04,.08,.13,.19,.26,.34,.44,.56,.70,.90]; // share added to the three base lines
const mulOf=it=>1+it.plus*PLUS+DIMB[it.dim||0];
function itemSum(it){ const r={},k=mulOf(it); for(const [q,v] of it.o) r[q]=(r[q]||0)+v*k; for(const z of it.sc) if(z) r[z[0]]=(r[z[0]]||0)+z[1]; return r; }
const power=it=>{ const s=itemSum(it); let n=it.set?16:0; for(const k in s) n+=s[k]*ST[k].w; return Math.round(n); };
/* ---------- sets ---------- */
const SETFX={
 t1:{n:'순례자 세트',all:6,st:[[2,{hpP:5},'체력 +5% · 골드 획득 +10%',{gold:10}],[4,{atkP:6},'공격력 +6%'],[6,{dmg:8},'피해량 +8% · 골드 획득 +25%',{gold:25}]]},
 t2:{n:'재의 숲 세트',all:6,st:[[2,{atkP:6},'공격력 +6%'],[4,{crit:4},'때릴 때 12% 확률로 불붙임 · 치명타 확률 +4%',{burn:12}],[6,{dmg:12},'피해량 +12% · 불붙일 확률 +12%',{burn:12}]]},
 t3:{n:'달그늘 세트',all:6,st:[[2,{crit:5},'치명타 확률 +5%'],[4,{critd:22},'치명타 피해 +22%'],[6,{critd:30,pen:10},'치명타 피해 +30% · 방어력 관통 +10%']]},
 t4:{n:'서리송곳니 세트',all:6,st:[[2,{defP:14},'방어력 +14%'],[4,{hpP:10},'체력 +10% · 때릴 때 15% 확률로 느려짐',{slow:15}],[6,{boss:22},'보스 피해 +22% · 받는 피해 −10%',{guard:10}]]},
 t5:{n:'새벽왕가 세트',all:6,st:[[2,{atkP:10},'공격력 +10%'],[4,{cdr:8},'스킬 피해 +15% · 재사용 시간 −8%',{skill:15}],[6,{dmg:20,critd:20},'피해량 +20% · 치명타 피해 +20%']]},
 mane:{n:'붉은 갈기 세트',all:4,st:[[2,{atkP:10},'공격력 +10%'],[4,{},'회피 뒤 3초 동안 피해 +35%',{dash:35}]]},
 orgn:{n:'거신의 잔재 세트',all:4,st:[[2,{atkP:12},'공격력 +12%'],[4,{hpP:10},'받는 피해 −15% · 체력 +10%',{guard:15}]]},
 vein:{n:'잊힌 맹세 세트',all:4,st:[[2,{atkP:14},'공격력 +14%'],[4,{critd:40},'치명타 피해 +40%']]},
 rag:{n:'첫 겨울 세트',all:4,st:[[2,{atkP:16},'공격력 +16%'],[4,{cdr:15},'스킬 재사용 시간 −15%']]}};
const setOf=it=>it.set||'t'+itT(it), setCount=eq=>{ const n={}; for(const s in eq) if(eq[s]){ const k=setOf(eq[s]); n[k]=(n[k]||0)+1; } return n; };
/* ---------- everything added up ---------- */
const CAPS={crit:75,pen:70,cdr:40};
// pure: what the prince would be with these pieces on, so that a change can be shown before it is made
function calcOf(eq){ const C=CLS[P.cls],G={},S={},X={gold:0,burn:0,slow:0,skill:0,guard:0,dash:0},N=setCount(eq); const add=(o,a)=>{ for(const k in a) o[k]=(o[k]||0)+a[k]; }; for(const s in eq) if(eq[s]) add(G,itemSum(eq[s])); for(const k in N) for(const [n,a,,x] of SETFX[k].st) if(N[k]>=n){ add(S,a); x&&add(X,x); }
 const t=k=>(G[k]||0)+(S[k]||0),b={atk:(11+2.3*P.lv)*RULE.atkX*C.atk,hp:(130+17*P.lv)*C.hp,def:2+P.lv*.6,crit:6,critd:70,pen:0,dmg:0,boss:0,cdr:0}; 
 return {base:b,gear:G,setv:S,sets:N,tr:X,st:{atk:(b.atk+(t('atk'))*C.atk)*(1+t('atkP')/100),hp:Math.round((b.hp+t('hp')*C.hp)*(1+t('hpP')/100)),def:(b.def+t('def'))*(1+t('defP')/100),crit:Math.min(CAPS.crit,b.crit+t('crit')),critd:b.critd+t('critd'),pen:Math.min(CAPS.pen,t('pen')),dmg:t('dmg'),boss:t('boss'),cdr:Math.min(CAPS.cdr,t('cdr')),spd:4.7*C.spd}}; }
function calc(){ Object.assign(P,calcOf(P.eq)); P.hp=Math.min(P.hp,P.st.hp); P.mesh=gearMesh(P.cls,P.eq); }
const fightPower=(s=P.st)=>{ return Math.round(s.atk*(1+s.crit/100*s.critd/100)*(1+s.dmg/100)*(1+s.pen/250)*(1+s.boss/400)*(1+s.cdr/150)*6+s.hp*1.2+s.def*9); };
const powIf=it=>P.eq[it.s]===it?0:fightPower(calcOf({...P.eq,[it.s]:it}).st)-fightPower();
// monsters have armour now, so that piercing it matters
const mobDef=m=>m.D.dummy?0:m.lv*(m.D.boss?1.1:m.D.elite?1.0:.8);
const armorCut=m=>100/(100+mobDef(m)*(m.dfT>0?1-m.dfV:1)*(1-Math.min(100,P.st.pen+(P.buffs.lib?50:0))/100));
/* ---------- scrolls and artifacts ---------- */
const SCR={atkP:{v:1.4},atk:{v:26},critd:{v:3.5},pen:{v:2.0},dmg:{v:1.3},hpP:{v:2.0},hp:{v:28},defP:{v:3.0},def:{v:2.2}}, SCRK=Object.keys(SCR), SCRR=['하급','중급','상급'], SCRM=[1,1.7,2.8], SCRC=['#c8c0b4','#5ab0ff','#ffb03a'];
const scrN=id=>{ const [k,r]=id.split('|'); return `${SCRR[r]} ${ST[k].k==='a'?'주문서':'아티팩트'} · ${ST[k].n}`; };
const scrV=id=>{ const [k,r]=id.split('|'); return SCR[k].v*SCRM[r]; };
const scrSlots=it=>it.g+1;
const rollScr=lv=>{ const r=lv<15?0:lv<28?(Math.random()<.25?1:0):(Math.random()<.18?2:1); return SCRK[Math.floor(rnd(SCRK.length))]+'|'+r; };
function gainScr(id,n=1){ P.scr[id]=(P.scr[id]||0)+n; }
const scrCost=it=>150+it.lv*40+it.g*200;
// every scroll works; the value is rolled between 80 and 120 percent. A used place can be overwritten.
function useScr(it,id,i){ if(!it||!(P.scr[id]>0)) return null; const [k]=id.split('|'),n=scrSlots(it); if(i==null){ i=0; while(i<n&&it.sc[i]) i++; } if(i<0||i>=n) return null; const c=scrCost(it); if(P.gold<c) return null; P.gold-=c; if(!--P.scr[id]) delete P.scr[id]; const v=scrV(id)*rnd(.8,1.2); while(it.sc.length<n) it.sc.push(null); it.sc[i]=[k,+(k==='hp'||k==='atk'?Math.round(v):v.toFixed(2)),+id.split('|')[1]]; calc(); save(); return it.sc[i]; }
/* ---------- dimension stars ----------  p = success, d = chance to lose one star when it fails (only from six stars on, so never below five) */
const DIM=[{p:95,c:1},{p:85,c:1},{p:75,c:1},{p:62,c:2},{p:50,c:2},{p:38,c:3},{p:28,c:3,d:20},{p:19,c:4,d:25},{p:12,c:5,d:30},{p:7,c:6,d:35}];
const DIMDROP=[0,.35,.45,.55,.65,.80]; // chance that a trial boss leaves dimension stones, by stage
const dimGold=it=>Math.round((400+it.lv*90)*(1+it.dim*.6)), DIMPITY=.25; // each failure adds a quarter of the base chance to the next try on this piece
const dimP=(it,o={})=>{ const q=DIM[it.dim]; return q?Math.min(100,q.p*(1+(it.df||0)*DIMPITY)+(o.luck||0)):0; };
// o.luck / o.guard are open places for later items (see the plan); the game itself never passes them today
function dimTry(it,o={}){ const q=DIM[it.dim]; if(!q||P.dim<q.c||P.gold<dimGold(it)) return null; P.gold-=dimGold(it); P.dim-=q.c; let r; if(Math.random()*100<dimP(it,o)){ it.dim++; it.df=0; r='up'; } else { it.df=(it.df||0)+1; r=q.d&&!o.guard&&Math.random()*100<q.d?'down':'stay'; if(r==='down') it.dim--; } calc(); save(); return r; }
/* ---------- upgrade, salvage, lock ---------- */
const allItems=()=>[...Object.values(P.eq).filter(Boolean),...P.inv], itemBy=id=>allItems().find(q=>q.id===id);
const upCost=it=>({st:2+it.plus*2+it.g*2,g:40+it.plus*45+it.g*40});
function upgrade(x){ const it=typeof x==='string'?P.eq[x]||itemBy(x):x; if(!it||it.plus>=10) return false; const c=upCost(it); if(P.stone<c.st||P.gold<c.g) return false; P.stone-=c.st; P.gold-=c.g; it.plus++; calc(); SFX.clang(); SFX.skLearn(); save(); return true; }
const SALV=[1,3,8,20], salvGet=it=>SALV[it.g]+it.plus*2+(it.dim||0)*4;
function salvage(ids){ let n=0; for(const id of ids){ const i=P.inv.findIndex(q=>q.id===id); if(i<0||P.inv[i].lk) continue; n+=salvGet(P.inv[i]); P.inv.splice(i,1); } P.stone+=n; if(n){ SFX.clang(); save(); } return n; }
// which pieces the grade switches would take apart; worked-on pieces and better ones can be spared
const salvPick=()=>{ const o=OPT.sv; return P.inv.filter(q=>!q.lk&&o.g[q.g]&&!(o.work&&(q.plus||q.dim||q.sc.some(Boolean)))&&!(o.better&&P.lv>=TIER[itT(q)].lv-5&&powIf(q)>0)); };
/* ---------- order of the bag ---------- */
const SORTS={power:['종합 점수',power],lv:['레벨',it=>itT(it)*100+it.lv],g:['희귀도',it=>it.g*1e5+power(it)],set:['세트',it=>SETK.indexOf(setOf(it))*1e5+Object.keys(SLOT).indexOf(it.s)*1e4-0+it.g*1e3],slot:['부위',it=>-Object.keys(SLOT).indexOf(it.s)*1e6+power(it)],at:['얻은 순서',it=>it.at||0]};
const sorted=a=>{ const f=SORTS[OPT.sort[0]]||SORTS.power,d=OPT.sort[1]?1:-1; return [...a].sort((x,y)=>(f[1](x)-f[1](y))*d||power(y)-power(x)); };
/* ---------- pictures ----------  painted by the operator's design tool, cut out of the concept sheets */
const artOf=(it,cls)=>it.set||itT(it)>5||it.s==='weapon'&&!(LOOKS[cls||P.cls].wR&&SWORDS[LOOKS[cls||P.cls].wR.t])?null:`art/t${itT(it)}_${it.s}.webp`;
const skArt=(c,k)=>{ const o=SK[c]&&SK[c][k]?c:CLS[c].p; return `art/s/${o}_${k}.webp`; };
/* ---------- experience ----------
   minutes of fully automatic hunting per level in the right hunting ground. Level 50 takes twenty minutes: that post was set by the operator, the others follow it. */
const XPMIN=[[1,.8],[5,2],[10,4],[20,8],[30,12],[40,16],[50,20],[60,24],[70,28],[80,33],[90,39],[100,46]], XPKPM=95;
const postAt=(T,l)=>{ let i=0; while(i<T.length-2&&l>=T[i+1][0]) i++; const [a,p]=T[i],[b,q]=T[i+1]; return lerp(p,q,clamp((l-a)/(b-a),0,1)); };
const mobExp=l=>20+1.15*l, lvGain=l=>1+.13*(l-1); // what one ordinary monster of that level is worth
const expNeed=l=>Math.round(postAt(XPMIN,l)*XPKPM*mobExp(l)*lvGain(l)/10)*10;
// the curve of v0.3.0, only used to carry the progress bar of an older save over
const XPM=[[1,1.4],[5,2.5],[10,6],[20,22],[30,60],[40,150],[50,330],[60,600]], expOld=l=>{ let i=0; while(i<XPM.length-2&&l>=XPM[i+1][0]) i++; const [a,p]=XPM[i],[b,q]=XPM[i+1],m=p*Math.pow(q/p,clamp((l-a)/(b-a),0,1)); return Math.round((38*Math.pow(l,1.52)+12)*m/5)*5; };

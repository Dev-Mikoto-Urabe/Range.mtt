const fs=require('fs');
const {labs,E,W}=JSON.parse(fs.readFileSync('mat.json'));
const OPS=JSON.parse(fs.readFileSync('opensets.json'));
const n=169,L2I={};labs.forEach((l,i)=>L2I[l]=i);
const comb=l=>l.length===2?6:l[2]==='s'?4:12;
const RK='AKQJT98765432';
// --- forces de base
const S0=labs.map((l,g)=>{let a=0,b=0;for(let h=0;h<n;h++){a+=W[g*n+h]*E[g*n+h];b+=W[g*n+h]}return a/b});
const isP=l=>l.length===2;
const suited=l=>l.length===3&&l[2]==='s';
const gap=l=>Math.abs(RK.indexOf(l[0])-RK.indexOf(l[1]))-1;
const v2=l=>12-RK.indexOf(l[1]);
const callScore=l=>{const s=S0[L2I[l]]*100;if(isP(l))return s+8;
  const conn=gap(l)<=0?3.5:gap(l)===1?2.5:gap(l)===2?1.2:0;
  if(suited(l))return s+6+conn-Math.max(0,5-v2(l))*0.5;
  return s+conn*0.6-Math.max(0,7-v2(l))*1.3};
const VAL=['AA','KK','QQ','AKs','JJ','AKo','TT','AQs','99','AQo','KQs','AJs','88','ATs','KJs','AJo','77','KQo','QJs','JTs','KTs','66','ATo','KJo'];
const BLUF=['A5s','A4s','A3s','A2s','76s','87s','65s','K9s','K8s','K7s','K6s','K5s','98s','Q9s','54s','A6s','K4s','K3s','K2s','J9s','T9s','A7s','A8s','Q8s','J8s','T8s','A5o','A4o','A3o','A2o'];
const byS0=labs.slice().sort((a,b)=>S0[L2I[b]]-S0[L2I[a]]);
const VALORD=[...VAL,...byS0.filter(l=>!VAL.includes(l))];
const CALLORD=labs.slice().sort((a,b)=>callScore(b)-callScore(a));
const C3P=['QQ','JJ','AKo','TT','AQs','99','AJs','KQs','88','77','ATs','AQo','KJs','66','55','A9s','KTs','QJs','JTs','AJo','44','33','22'];const CALL3ORD=[...C3P,...labs.filter(l=>!C3P.includes(l)).sort((a,b)=>S0[L2I[b]]-S0[L2I[a]])];
const mix=s=>[...s].map(c=>c);
// remplit jusqu'à une cible en combos (règle du plus proche)
function take(res,code,order,pool,targetCombos){let cum=0;for(const l of order){if(res[l]||!pool.has(l))continue;const c=comb(l);if(cum>=targetCombos)break;if(Math.abs(cum+c-targetCombos)<=Math.abs(cum-targetCombos)){res[l]=code;cum+=c}else break}return cum}
const poolCombos=p=>[...p].reduce((s,l)=>s+comb(l),0);
const ALL=new Set(labs);
function build({v=0,b=0,c=0,pool=ALL,base=null,corder=CALLORD,vorder=VALORD,borders=BLUF}){
  const B=base||poolCombos(pool);const res={};
  take(res,'v',vorder,pool,v/100*B);take(res,'b',borders,pool,b/100*B);take(res,'c',corder,pool,c/100*B);return res}
const enc=(res)=>labs.map(l=>res[l]||'f').join('');
const pct=(res,code)=>Math.round(Object.keys(res).filter(l=>res[l]===code).reduce((s,l)=>s+comb(l),0)/1326*1000)/10;
// --- ouvreurs par table
const OPN={'UTG':{'9':'UTG+1','6':'UTG'},'HJ':{'9':'HJ','6':'HJ'},'CO':{'9':'CO','6':'CO'},'BTN':{'9':'BTN','6':'BTN'},'SB':{'9':'SB','6':'SB'}};
const SEAT_ORDER=['UTG','HJ','CO','BTN','SB','BB'];
const openSet=(t,sk,v)=>new Set(OPS[t][sk][OPN[v][t]].open);
const openPct=(t,sk,v)=>OPS[t][sk][OPN[v][t]].pct;
const f9=(t,sk,v)=>t==='6'?1:Math.pow(openPct('9',sk,v)/openPct('6',sk,v),0.6);
// cibles 6 joueurs (sources : voir README)
const T={
 '100':{
  bb:{UTG:[2.8,1.7,34],HJ:[3.5,2.3,39],CO:[4,3.5,44],BTN:[5,5,55],SB:[10,10,35]},
  sb:{UTG:[4.5,2.4,0],HJ:[5.5,2.6,0],CO:[6.5,3.8,0],BTN:[8,6.5,0]},
  ip:{'BTN|UTG':[5.5,1.5,9],'BTN|HJ':[6.5,2.2,9.5],'BTN|CO':[8,3.5,10],'CO|UTG':[6,1.5,5],'CO|HJ':[7.5,2,6],'HJ|UTG':[6,1,3]},
  v3:{UTG:[6,0,24],HJ:[6,2,20],CO:[6,3,21],BTN:[6.5,3.5,27],SB:[7,4,24]},
  sq:{'BTN':[5,1.5,8],'SB':[6,3,0],'BB':[6,2.5,35]}},
 '40':{
  bb:{UTG:[2.8,1.2,27],HJ:[3.2,1.6,32],CO:[4,2.5,37],BTN:[5,4,46],SB:[8.5,6.5,30]},
  sb:{UTG:[4,1,0],HJ:[4.5,1.5,0],CO:[5.5,2.5,0],BTN:[7,5.5,0]},
  ip:{'BTN|UTG':[4.5,.5,4],'BTN|HJ':[5,1,5],'BTN|CO':[6,2,6],'CO|UTG':[5,.5,3],'CO|HJ':[5.5,1,4],'HJ|UTG':[5,0,2]},
  v3:{UTG:[5,0,13],HJ:[5,1,12],CO:[5,2,12],BTN:[5.5,3,14],SB:[6,3,12]},
  sq:{'BTN':[4.5,1,4],'SB':[5,2,0],'BB':[5,1.5,24]}}};
const OUT=[];
const SQV={'BTN':['HJ','CO'],'SB':['CO','BTN'],'BB':['CO','BTN']}; // [ouvreur, payeur]
function poolFrom(res,order,extra=22){const p=new Set(Object.keys(res));let k=0;for(const l of order){if(k>=extra)break;if(!p.has(l)){p.add(l);k++}}return p}
const NAMES={UTG:'Début de table',HJ:'Milieu (HJ)',CO:'Cut-off (CO)',BTN:'Bouton (BTN)',SB:'Petite blinde (SB)',BB:'Grosse blinde (BB)'};
const push=(o)=>OUT.push(o);
for(const t of ['9','6'])for(const sk of ['100','40']){
 const TT=T[sk];
 // défense BB
 for(const v of ['UTG','HJ','CO','BTN','SB']){const [a,b,c]=TT.bb[v],f=f9(t,sk,v);const r=build({v:a*f,b:b*f,c:c*f});push({id:`bb|${sk}|${t}|BB|${v}`,type:'bb',sk,t,hero:'BB',vil:[v],r:enc(r),pool:enc(Object.fromEntries([...poolFrom(r,CALLORD,28)].map(l=>[l,'x'])))})}
 // SB 3-bet ou coucher
 for(const v of ['UTG','HJ','CO','BTN']){const [a,b]=TT.sb[v],f=f9(t,sk,v);const r=build({v:a*f,b:b*f});push({id:`sb|${sk}|${t}|SB|${v}`,type:'sb',sk,t,hero:'SB',vil:[v],r:enc(r),pool:enc(Object.fromEntries([...poolFrom(r,CALLORD,18)].map(l=>[l,'x'])))})}
 // en position
 for(const k in TT.ip){const [h,v]=k.split('|'),[a,b,c]=TT.ip[k],f=f9(t,sk,v);const r=build({v:a*f,b:b*f,c:c*f});push({id:`ip|${sk}|${t}|${h}|${v}`,type:'ip',sk,t,hero:h,vil:[v],r:enc(r),pool:enc(Object.fromEntries([...poolFrom(r,CALLORD,22)].map(l=>[l,'x'])))})}
 // ouvreur face à un 3-bet
 for(const v of ['UTG','HJ','CO','BTN','SB']){const [a,b,c]=TT.v3[v],O=openSet(t,sk,v);
   const r=build({v:a,b,c,pool:O,corder:CALL3ORD});for(const h of ['AA','KK','AKs'])if(O.has(h))r[h]='v';
   push({id:`v3|${sk}|${t}|${v}`,type:'v3',sk,t,hero:v,vil:[v==='SB'?'BB':v==='BTN'?'SB':'BTN'],r:enc(r),pool:enc(Object.fromEntries([...O].map(l=>[l,'x'])))})}
 // face à un 4-bet (tu as 3-bet)
 {const jam=sk==='100'?['AA','KK','AKs']:['AA','KK','QQ','JJ','AKs','AKo'];const call=sk==='100'?['QQ','AKo','JJ']:['TT','99','AQs','AQo'];
  const r={};jam.forEach(l=>r[l]='v');call.forEach(l=>r[l]='c');
  // pool = mains qu'on 3-bet (BTN vs CO, jouées)
  const src=OUT.find(o=>o.id===`ip|${sk}|${t}|BTN|CO`);const pool={};labs.forEach((l,i)=>{if(src.r[i]==='v'||src.r[i]==='b')pool[l]='x'});
  push({id:`v4|${sk}|${t}|BTN`,type:'v4',sk,t,hero:'BTN',vil:['CO'],r:enc(r),pool:enc(pool)})}
 // squeeze
 for(const h in TT.sq){const [a,b,c]=TT.sq[h],[o,cc]=SQV[h],f=f9(t,sk,o);const r=build({v:a*f,b:b*f,c:c*f});push({id:`sq|${sk}|${t}|${h}|${o}+${cc}`,type:'sq',sk,t,hero:h,vil:[o,cc],r:enc(r),pool:enc(Object.fromEntries([...poolFrom(r,CALLORD,22)].map(l=>[l,'x'])))})}
}
fs.writeFileSync('stage1.json',JSON.stringify(OUT));
console.log('stage1',OUT.length);
// affichage rapide
const show=o=>{const r={};o.r.split('').forEach((c,i)=>{if(c!=='f')r[labs[i]]=c});return `${o.id} v${pct(r,'v')} b${pct(r,'b')} c${pct(r,'c')}`};
OUT.filter(o=>o.t==='6'&&o.sk==='100').forEach(o=>console.log(show(o)));
module.exports={OUT,labs,E,W,n,comb,OPS,S0,L2I,enc,pct,OPN,openSet,SEAT_ORDER,NAMES};

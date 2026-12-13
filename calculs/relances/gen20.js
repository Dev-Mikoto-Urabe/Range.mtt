const G=require('./genvs.js');const fs=require('fs');
const {OUT,labs,E,W,n,comb,OPS,enc,pct,OPN,openSet}=G;
const S=20,D=2.5,RB=0.55;const BL={SB:.5,BB:1,BTN:0,CO:0,HJ:0,UTG:0};
const SEQ=['UTG','HJ','CO','BTN','SB','BB'];
function resteal(O,hero,opener,r=2.2){
  const b=BL[hero],ob=opener==='SB'?0.5:0;const Oi=labs.map(l=>O.has(l)?1:0);
  const dead=D-b-ob;const potCall=2*S+dead;
  const eqO=new Float64Array(n);
  for(let h=0;h<n;h++){let a=0,w=0;for(let g=0;g<n;g++){if(!Oi[g])continue;a+=W[h*n+g]*E[h*n+g];w+=W[h*n+g]}eqO[h]=w?a/w:0.5}
  const potSee=2*r+dead-0; // pot si hero paie simplement (BB) : r + r + dead
  const evCall=new Float64Array(n).fill(-1e9);
  if(hero==='BB')for(let h=0;h<n;h++)evCall[h]=RB*eqO[h]*(2*r+D-1-ob)-r+0; // net : investit r au total (blinde incluse)
  let P=new Float64Array(n).fill(1),C=new Float64Array(n).fill(0.3);
  const T=600;let Pavg=new Float64Array(n),Cavg=new Float64Array(n),KAvg=new Float64Array(n);
  for(let t=0;t<T;t++){
    const BRc=new Float64Array(n);
    for(let g=0;g<n;g++){if(!Oi[g])continue;let a=0,w=0;for(let h=0;h<n;h++){a+=P[h]*W[g*n+h]*E[g*n+h];w+=P[h]*W[g*n+h]}const e=w?a/w:0.5;BRc[g]=(e*potCall-S>-r)?1:0}
    const BRp=new Float64Array(n),BRk=new Float64Array(n);
    for(let h=0;h<n;h++){let cw=0,tw=0,ew=0;for(let g=0;g<n;g++){if(!Oi[g])continue;const w=W[h*n+g];tw+=w;cw+=w*C[g];ew+=w*C[g]*E[h*n+g]}
      const f=tw?1-cw/tw:1,e=cw>0?ew/cw:0.5;
      const evJam=f*(D+r-b)+(1-f)*(e*potCall-S);
      const best=Math.max(-b,evCall[h]);
      if(evJam>best)BRp[h]=1;else if(evCall[h]>-b)BRk[h]=1}
    const a=1/(t+2);for(let h=0;h<n;h++){P[h]+=(BRp[h]-P[h])*a;C[h]+=(BRc[h]-C[h])*a;KAvg[h]+=(BRk[h]-KAvg[h])*a}
  }
  return {P,C,K:KAvg,Oi}}
const res20=[];
const pairs=[];for(const h of ['BB','SB','BTN','CO','HJ'])for(const v of SEQ.slice(0,SEQ.indexOf(h)))if(v!=='BB')pairs.push([h,v]);
for(const t of ['9','6']){
 for(const [h,v] of pairs){
  const O=openSet(t,'40',v);const {P,C,K,Oi}=resteal(O,h,v);
  const jam={},call={};labs.forEach((l,i)=>{if(P[i]>=0.5)jam[l]='v';else if(K[i]>=0.5)jam[l]='c'});
  // pool = mains raisables : ensemble de mains proches de la frontière
  const pool={};labs.forEach((l,i)=>{if(jam[l])pool[l]='x'});
  const rest=labs.map((l,i)=>[l,i]).filter(([l,i])=>!jam[l]).sort((a,b)=>b[0]===a[0]?0:(0)).map(([l,i])=>l);
  OUT.push({id:`rs|20|${t}|${h}|${v}`,type:'rs',sk:'20',t,hero:h,vil:[v],r:enc(jam),pool:null,_p:P,_k:K});
  // call de l'ouvreur face au tapis de hero
  const oc={};labs.forEach((l,i)=>{if(Oi[i]&&C[i]>=0.5)oc[l]='c'});
  OUT.push({id:`vj|20|${t}|${v}|${h}`,type:'vj',sk:'20',t,hero:v,vil:[h],r:enc(oc),pool:enc(Object.fromEntries([...O].map(l=>[l,'x'])))})
 }}
// pools pour rs : mains jouables + 22 meilleures suivantes selon une valeur simple
const S0=G.S0,L2I=G.L2I;
for(const o of OUT.filter(x=>x.type==='rs')){const rk=labs.map((l,i)=>[l,i]).filter(([l,i])=>o.r[i]==='f').sort((a,b)=>o._p[b[1]]-o._p[a[1]]||S0[b[1]]-S0[a[1]]);const pool={};labs.forEach((l,i)=>{if(o.r[i]!=='f')pool[l]='x'});rk.slice(0,24).forEach(([l])=>pool[l]='x');o.pool=enc(pool);delete o._p;delete o._k}
// payer un tapis (10 et 20 bb)
for(const t of ['9','6'])for(const sk of ['20','10']){
 const Sx=+sk;
 for(const v of ['UTG','HJ','CO','BTN','SB']){
  const posId=OPN[v][t];const info=OPS[t][sk][posId];if(!info)continue;
  const P=labs.map(l=>info.open.includes(l)?1:info.lim.includes(l)?0.5:0);
  for(const h of ['SB','BB']){if(SEQ.indexOf(h)<=SEQ.indexOf(v))continue;
   const b=BL[h],pb=v==='SB'?0.5:0,pot=2*Sx+D-b-pb;const call={};
   for(let g=0;g<n;g++){let a=0,w=0;for(let p=0;p<n;p++){a+=P[p]*W[g*n+p]*E[g*n+p];w+=P[p]*W[g*n+p]}const e=w?a/w:0.5;if(e*pot-Sx>-b)call[labs[g]]='c'}
   const tp={};for(let g=0;g<n;g++)tp[labs[g]]='x';
   OUT.push({id:`sh|${sk}|${t}|${h}|${v}`,type:'sh',sk,t,hero:h,vil:[v],r:enc(call),pool:enc(call.__x||tp)});
  }}}
// pools affinés pour sh : mains jouables + 24 plus proches
for(const o of OUT.filter(x=>x.type==='sh')){
  const call=o.r.split('').map(c=>c!=='f');const sc=labs.map((l,i)=>[l,i]);
  // ordre force simple
  sc.sort((a,b)=>G.S0[b[1]]-G.S0[a[1]]);
  const pool={};let miss=0;
  sc.forEach(([l,i])=>{if(call[i])pool[l]='x'});
  sc.filter(([l,i])=>!call[i]).slice(0,26).forEach(([l])=>pool[l]='x');
  o.pool=enc(pool)}
fs.writeFileSync('stage2.json',JSON.stringify(OUT));
console.log('total',OUT.length);
const show=o=>{const r={};o.r.split('').forEach((c,i)=>{if(c!=='f')r[labs[i]]=c});return `${o.id} v${pct(r,'v')} c${pct(r,'c')}`};
OUT.filter(o=>o.t==='6'&&['rs','vj','sh'].includes(o.type)).forEach(o=>console.log(show(o)));

const {labs,S}=require('./vsdata.json');const L={};labs.forEach((l,i)=>L[l]=i);
const comb=l=>l.length===2?6:l[2]==='s'?4:12;
const bad=[];const act=(s,l)=>s.r[L[l]];
for(const s of S){
 // pool non vide, hands du pool contiennent toutes les mains jouées
 for(let i=0;i<169;i++)if(s.r[i]!=='f'&&s.p[i]!=='1')bad.push(s.id+' main jouée hors pool '+labs[i]);
 const pn=[...s.p].filter(c=>c==='1').length;if(pn<8)bad.push(s.id+' pool trop petit '+pn);
 if(!/^[vbcf]{169}$/.test(s.r))bad.push(s.id+' format');
 if(['bb','sb','ip','sq','v3','v4','rs'].includes(s.ty)){for(const h of ['AA','KK'])if(s.p[L[h]]==='1'&&act(s,h)!=='v')bad.push(s.id+' '+h+' pas relancé: '+act(s,h))}
 if(['sh','vj'].includes(s.ty)){for(const h of ['AA','KK','QQ','AKs'])if(s.p[L[h]]==='1'&&act(s,h)!=='c')bad.push(s.id+' '+h+' pas payé: '+act(s,h))}
 if(s.p[L['72o']]==='1'&&act(s,'72o')!=='f'&&!['rs','sh'].includes(s.ty))bad.push(s.id+' 72o joué');
 // monotonie : paire supérieure jamais plus passive
 const rank={f:0,c:1,b:2,v:3};
 for(const base of ['bb','sb','ip','sq']){}
}
// monotonie entre ouvreurs : plus l'ouvreur est tardif, plus la défense BB est large
const tot=s=>{let n=0;for(let i=0;i<169;i++)if(s.r[i]!=='f')n+=comb(labs[i]);return n};
for(const t of ['9','6'])for(const k of ['100','40']){const o=['UTG','HJ','CO','BTN'].map(v=>tot(S.find(s=>s.id===`bb|${k}|${t}|BB|${v}`)));if(!(o[0]<o[1]&&o[1]<o[2]&&o[2]<o[3]))bad.push('bb non monotone '+t+k+o)}
// 9 joueurs plus serré que 6 pour le début de table
for(const k of ['100','40']){const a=tot(S.find(s=>s.id===`bb|${k}|9|BB|UTG`)),b=tot(S.find(s=>s.id===`bb|${k}|6|BB|UTG`));if(!(a<b))bad.push('9>=6 '+k)}
// 20bb : jam monotone selon l'ouvreur
for(const t of ['9','6']){const o=['UTG','HJ','CO','BTN'].map(v=>tot(S.find(s=>s.id===`rs|20|${t}|SB|${v}`)||{r:'f'.repeat(169)}));if(o[0]>o[1]||o[1]>o[2]||o[2]>o[3])bad.push('rs sb non monotone '+t+o)}
// paiement de tapis : plus le pousseur est tardif, plus on paie large
for(const t of ['9','6'])for(const k of ['20','10']){const o=['UTG','HJ','CO','BTN','SB'].map(v=>S.find(s=>s.id===`sh|${k}|${t}|BB|${v}`)).map(s=>s?tot(s):0);for(let i=1;i<o.length;i++)if(o[i]<o[i-1])bad.push('sh non monotone '+t+k+o)}
console.log('scénarios',S.length,'anomalies',bad.length);bad.slice(0,30).forEach(x=>console.log(' ',x));

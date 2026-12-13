const {labs,E,W}=JSON.parse(require('fs').readFileSync('mat.json'));
const nash=JSON.parse(require('fs').readFileSync('nash.json'));
const n=169, comb=l=>l.length===2?6:l[2]==='s'?4:12;
const out={};
for(const S of [10,15,20]){out[S]={};
 for(const p of ['UTG','UTG+1','LJ','HJ','CO','BTN','SB']){
  const w=nash[S][p].w;const P=labs.map(l=>w[l]||0);
  const arr=[];let tot=0;labs.forEach((l,h)=>tot+=P[h]*comb(l));
  for(let g=0;g<n;g++){let num=0,den=0;for(let h=0;h<n;h++){if(!P[h])continue;const ww=P[h]*W[g*n+h];num+=ww*E[g*n+h];den+=ww}arr.push(den>0?Math.round(num/den*1000)/10:50)}
  out[S][p]={pct:Math.round(tot/1326*1000)/10,eq:arr};
 }}
require('fs').writeFileSync('eqr.json',JSON.stringify(out));
const g=l=>labs.indexOf(l);
for(const S of [10,15,20])for(const p of ['UTG','BTN','SB'])console.log(S,p,out[S][p].pct,'A9o',out[S][p].eq[g('A9o')],'KJo',out[S][p].eq[g('KJo')],'QQ',out[S][p].eq[g('QQ')],'72o',out[S][p].eq[g('72o')]);
console.log(JSON.stringify(out).length);

const {labs,E,W}=JSON.parse(require('fs').readFileSync('mat.json'));
const n=169,D=2.5;
const comb=l=>l.length===2?6:l[2]==='s'?4:12;
const SEATS=['UTG','UTG+1','UTG+2','LJ','HJ','CO','BTN','SB','BB'];
const BL={SB:0.5,BB:1};
function solve(S,p){
  const pi=SEATS.indexOf(p),callers=SEATS.slice(pi+1),bp=BL[p]||0;
  let P=new Float64Array(n).fill(1),Cw=callers.map(()=>new Float64Array(n).fill(0.1));
  const T=600;
  for(let t=0;t<T;t++){
    // callers best response to P
    const brC=callers.map((c,ci)=>{const b=BL[c]||0,need=(S-b)/(2*S+D-b),o=new Float64Array(n);
      for(let g=0;g<n;g++){let num=0,den=0;for(let h=0;h<n;h++){const w=P[h]*W[g*n+h];num+=w*E[g*n+h];den+=w}o[g]=den>0&&num/den>need?1:0}return o});
    // pusher best response to C
    const brP=new Float64Array(n);
    for(let h=0;h<n;h++){let pf=1,ev=0;
      for(let ci=0;ci<callers.length;ci++){const b=BL[callers[ci]]||0;let cw=0,ew=0;for(let g=0;g<n;g++){const w=Cw[ci][g]*W[h*n+g];cw+=w;ew+=w*E[h*n+g]}
        const c=cw/(comb(labs[h])*1225);const e=cw>0?ew/cw:0;ev+=pf*c*(e*(2*S+D-b)-(S-bp));pf*=(1-c)}
      ev+=pf*D;brP[h]=ev>0?1:0}
    const a=1/(t+2);for(let h=0;h<n;h++)P[h]+=(brP[h]-P[h])*a;Cw.forEach((cw,ci)=>{for(let g=0;g<n;g++)cw[g]+=(brC[ci][g]-cw[g])*a});
  }
  const push=labs.filter((l,h)=>P[h]>=0.5);const pct=push.reduce((s,l)=>s+comb(l),0)/1326*100;
  const mixed=labs.filter((l,h)=>P[h]>0.2&&P[h]<0.8);
  const w={};labs.forEach((l,h)=>{if(P[h]>=0.05)w[l]=Math.round(P[h]*100)/100});return {push,pct:Math.round(pct*10)/10,mixed,w};
}
const out={};
for(const S of [10,15,20]){out[S]={};for(const p of ['UTG','UTG+1','LJ','HJ','CO','BTN','SB']){const r=solve(S,p);out[S][p]=r;console.log(S,p,r.pct+'%')}}
require('fs').writeFileSync('nash.json',JSON.stringify(out));

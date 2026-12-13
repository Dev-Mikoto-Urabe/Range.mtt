const R='AKQJT98765432';
// card: rank 0..12 (2..A) , suit 0..3 ; id = rank*4+suit
function ev(cs){const cnt=new Array(13).fill(0),sm=[0,0,0,0],sc=[0,0,0,0];let rm=0;
 for(const c of cs){const r=c>>2,s=c&3;cnt[r]++;sm[s]|=1<<r;sc[s]++;rm|=1<<r}
 const st=m=>{if((m&0x100F)===0x100F)return 3;for(let h=12;h>=4;h--){const w=0x1F<<(h-4);if((m&w)===w)return h}return -1};
 for(let s=0;s<4;s++)if(sc[s]>=5){const h=st(sm[s]);if(h>=0)return 8<<20|h;}
 let q=-1,t=[],p=[],sg=[];for(let r=12;r>=0;r--){if(cnt[r]===4)q=r;else if(cnt[r]===3)t.push(r);else if(cnt[r]===2)p.push(r);else if(cnt[r]===1)sg.push(r)}
 const k=(a,n)=>{let v=0;for(let i=0;i<n;i++)v=v*13+(a[i]??0);return v};
 if(q>=0){const rest=[...t,...p,...sg].sort((a,b)=>b-a);return 7<<20|q*13+rest[0]}
 if(t.length&&(t.length>1||p.length)){const pr=t.length>1?Math.max(t[1],p[0]??-1):p[0];return 6<<20|t[0]*13+pr}
 for(let s=0;s<4;s++)if(sc[s]>=5){let m=sm[s],a=[];for(let r=12;r>=0&&a.length<5;r--)if(m>>r&1)a.push(r);return 5<<20|k(a,5)}
 const h=st(rm);if(h>=0)return 4<<20|h;
 if(t.length){const rest=[...p,...sg].sort((a,b)=>b-a);return 3<<20|t[0]*169+k(rest,2)}
 if(p.length>=2){const rest=[...p.slice(2),...sg].sort((a,b)=>b-a);return 2<<20|p[0]*169+p[1]*13+rest[0]}
 if(p.length===1)return 1<<20|p[0]*2197+k(sg,3);
 return k(sg,5);
}
const ri=c=>12-R.indexOf(c);
function combosOf(l){const a=ri(l[0]),b=ri(l[1]),o=[];for(let s=0;s<4;s++)for(let u=0;u<4;u++){if(l.length===2){if(s<u)o.push([a*4+s,b*4+u])}else if(l[2]==='s'){if(s===u)o.push([a*4+s,b*4+u])}else if(s!==u)o.push([a*4+s,b*4+u])}return o}
const labs=[];for(let i=0;i<13;i++)for(let j=0;j<13;j++)labs.push(i===j?R[i]+R[i]:i<j?R[i]+R[j]+'s':R[j]+R[i]+'o');
function expand(t){t=t.trim();const o=[];let m;const ix=c=>R.indexOf(c);
 if(m=t.match(/^([AKQJT2-9])\1(\+)?$/)){if(m[2])for(let i=ix(m[1]);i>=0;i--)o.push(R[i]+R[i]);else o.push(m[1]+m[1]);return o}
 if(m=t.match(/^([AKQJT2-9])([AKQJT2-9])([so])(\+)?$/)){const h=ix(m[1]),k=ix(m[2]);if(m[4])for(let i=k;i>h;i--)o.push(m[1]+R[i]+m[3]);else o.push(t);return o}}
const GOOD='77+, A9s+, KTs+, QJs, AJo+, KQo'.split(',').flatMap(expand);
const goodC=GOOD.flatMap(combosOf);
let seed=12345;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function sim(l,vill,N){const hs=combosOf(l);let w=0;for(let n=0;n<N;n++){const h=hs[Math.floor(rnd()*hs.length)];const used=new Set(h);let v;
 if(vill){do{v=vill[Math.floor(rnd()*vill.length)]}while(used.has(v[0])||used.has(v[1]))}else{v=[];while(v.length<2){const c=Math.floor(rnd()*52);if(!used.has(c)&&!v.includes(c))v.push(c)}}
 v.forEach(c=>used.add(c));const b=[];while(b.length<5){const c=Math.floor(rnd()*52);if(!used.has(c)){used.add(c);b.push(c)}}
 const a=ev([...h,...b]),d=ev([...v,...b]);w+=a>d?1:a===d?0.5:0}return w/N}
// flop stats exact for one representative combo
function flop(l){const h=combosOf(l)[0];const deck=[];for(let c=0;c<52;c++)if(!h.includes(c))deck.push(c);let n=0,pairp=0,set=0,fd=0,fl=0;
 const hr=h.map(c=>c>>2),hs=h.map(c=>c&3);
 for(let i=0;i<50;i++)for(let j=i+1;j<50;j++)for(let k=j+1;k<50;k++){const f=[deck[i],deck[j],deck[k]];n++;const fr=f.map(c=>c>>2);
  if(hr[0]===hr[1]){if(fr.includes(hr[0]))set++}else{if(fr.includes(hr[0])||fr.includes(hr[1]))pairp++}
  if(hs[0]===hs[1]){const m=f.filter(c=>(c&3)===hs[0]).length;if(m===3)fl++;else if(m===2)fd++}}
 return {pair:pairp/n,set:set/n,fd:fd/n,fl:fl/n}}

// equity d'une main contre k adversaires tires au hasard (tous au tapis, jusqu'a la river) ; egalite = part du pot
function simN(l,k,N){const hs=combosOf(l);let w=0;
 for(let n=0;n<N;n++){const h=hs[Math.floor(rnd()*hs.length)];const used=new Set(h);const vs=[];
  for(let j=0;j<k;j++){const v=[];while(v.length<2){const c=Math.floor(rnd()*52);if(!used.has(c)){used.add(c);v.push(c)}}vs.push(v)}
  const b=[];while(b.length<5){const c=Math.floor(rnd()*52);if(!used.has(c)){used.add(c);b.push(c)}}
  const a=ev([...h,...b]);let best=a,cnt=1,lose=false;
  for(const v of vs){const d=ev([...v,...b]);if(d>a){lose=true;break}if(d===a)cnt++}
  if(!lose)w+=1/cnt}
 return w/N}
const NS=+process.argv[2]||30000,out={};
for(const k of [1,5,8]){out[k]=labs.map(l=>Math.round(simN(l,k,NS)*1000)/10);console.error('k',k,'done')}
console.log(JSON.stringify(out));

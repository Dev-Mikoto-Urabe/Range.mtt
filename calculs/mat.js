// 169x169 equity matrix by Monte Carlo with exact card removal
const R='AKQJT98765432';
function ev(cs,cnt,sm,sc){cnt.fill(0);sm.fill(0);sc.fill(0);let rm=0;
 for(let i=0;i<7;i++){const c=cs[i],r=c>>2,s=c&3;cnt[r]++;sm[s]|=1<<r;sc[s]++;rm|=1<<r}
 const st=m=>{if((m&0x100F)===0x100F&&!(m&0x1E00&&0)) { } for(let h=12;h>=4;h--){const w=0x1F<<(h-4);if((m&w)===w)return h}if((m&0x100F)===0x100F)return 3;return -1};
 for(let s=0;s<4;s++)if(sc[s]>=5){const h=st(sm[s]);if(h>=0)return 8<<20|h;}
 let q=-1,t0=-1,t1=-1,p0=-1,p1=-1,p2=-1;const sg=[];
 for(let r=12;r>=0;r--){const c=cnt[r];if(c===4)q=r;else if(c===3){if(t0<0)t0=r;else if(t1<0)t1=r}else if(c===2){if(p0<0)p0=r;else if(p1<0)p1=r;else if(p2<0)p2=r}else if(c===1)sg.push(r)}
 if(q>=0){let k=-1;for(let r=12;r>=0;r--)if(r!==q&&cnt[r]>0){k=r;break}return 7<<20|q*13+k}
 if(t0>=0&&(t1>=0||p0>=0)){const pr=Math.max(t1,p0);return 6<<20|t0*13+pr}
 for(let s=0;s<4;s++)if(sc[s]>=5){let m=sm[s],v=0,n=0;for(let r=12;r>=0&&n<5;r--)if(m>>r&1){v=v*13+r;n++}return 5<<20|v}
 const h=st(rm);if(h>=0)return 4<<20|h;
 if(t0>=0){return 3<<20|t0*169+sg[0]*13+sg[1]}
 if(p1>=0){const k=Math.max(p2,sg[0]??-1);return 2<<20|p0*169+p1*13+k}
 if(p0>=0)return 1<<20|p0*2197+sg[0]*169+sg[1]*13+sg[2];
 return sg[0]*28561+sg[1]*2197+sg[2]*169+sg[3]*13+sg[4];
}
const ri=c=>12-R.indexOf(c);
const labs=[];for(let i=0;i<13;i++)for(let j=0;j<13;j++)labs.push(i===j?R[i]+R[i]:i<j?R[i]+R[j]+'s':R[j]+R[i]+'o');
function combosOf(l){const a=ri(l[0]),b=ri(l[1]),o=[];for(let s=0;s<4;s++)for(let u=0;u<4;u++){if(l.length===2){if(s<u)o.push([a*4+s,b*4+u])}else if(l[2]==='s'){if(s===u)o.push([a*4+s,b*4+u])}else if(s!==u)o.push([a*4+s,b*4+u])}return o}
const C=labs.map(combosOf);
let seed=987654;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const N=+process.argv[2]||1500;
const n=169,E=new Float32Array(n*n),W=new Uint16Array(n*n);
const cnt=new Int32Array(13),sm=new Int32Array(4),sc=new Int32Array(4),a7=new Int32Array(7),b7=new Int32Array(7);const used=new Uint8Array(52);
const t0=Date.now();
for(let x=0;x<n;x++)for(let y=x;y<n;y++){
 const pairs=[];for(const p of C[x])for(const q of C[y])if(p[0]!==q[0]&&p[0]!==q[1]&&p[1]!==q[0]&&p[1]!==q[1])pairs.push([p,q]);
 W[x*n+y]=W[y*n+x]=pairs.length;if(!pairs.length){E[x*n+y]=E[y*n+x]=0.5;continue}
 let w=0;for(let k=0;k<N;k++){const [p,q]=pairs[Math.floor(rnd()*pairs.length)];used.fill(0);used[p[0]]=used[p[1]]=used[q[0]]=used[q[1]]=1;
  a7[0]=p[0];a7[1]=p[1];b7[0]=q[0];b7[1]=q[1];let m=2;while(m<7){const c=Math.floor(rnd()*52);if(!used[c]){used[c]=1;a7[m]=b7[m]=c;m++}}
  const A=ev(a7,cnt,sm,sc),B=ev(b7,cnt,sm,sc);w+=A>B?1:A===B?0.5:0}
 E[x*n+y]=w/N;E[x*n+y+0]=w/N;E[y*n+x]=1-w/N;}
console.error('sec',(Date.now()-t0)/1000);
require('fs').writeFileSync('mat.json',JSON.stringify({labs,E:Array.from(E,v=>Math.round(v*10000)/10000),W:Array.from(W)}));
const g=(a,b)=>E[labs.indexOf(a)*n+labs.indexOf(b)];
console.log('AA vs KK',g('AA','KK').toFixed(3),'AKo vs 22',g('AKo','22').toFixed(3),'AKs vs QQ',g('AKs','QQ').toFixed(3),'72o vs AA',g('72o','AA').toFixed(3),'QQ vs AKo',g('QQ','AKo').toFixed(3));

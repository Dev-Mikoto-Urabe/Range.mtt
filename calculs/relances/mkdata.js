const O=require('./stage2.json'),labs=require('./mat.json').labs;
const out=O.map(o=>({id:o.id,ty:o.type,sk:o.sk,t:o.t,h:o.hero,v:o.vil,r:o.r,p:o.pool.split('').map(c=>c==='f'?'0':'1').join('')}));
require('fs').writeFileSync('vsdata.json',JSON.stringify({labs,S:out}));console.log(out.length);

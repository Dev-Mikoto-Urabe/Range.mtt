const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const pg=await br.newPage();await pg.route(/github/,r=>r.abort());
await pg.goto('file:///home/claude/range.mtt/index.html');
const out=await pg.evaluate(()=>{const M=window.RMDATA,res={};
 for(const t of ['9','6']){M.useTable(t);res[t]={};for(const sk of ['100','50','40','20','10']){const S=M.D[sk];res[t][sk]={};S.pos.forEach((p,k)=>{const s=M.state(sk,k);res[t][sk][p.id]={open:Object.keys(s.cls).filter(l=>['in','prem','new'].includes(s.cls[l])),lim:Object.keys(s.cls).filter(l=>s.cls[l]==='lim'),pct:s.pct}})}}
 M.useTable('9');return res});
require('fs').writeFileSync('opensets.json',JSON.stringify(out));
for(const t in out)for(const sk in out[t])console.log(t,sk,Object.entries(out[t][sk]).map(([k,v])=>k+':'+v.pct).join(' '));
await br.close()})();

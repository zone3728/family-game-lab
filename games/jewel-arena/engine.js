/* Jewel Arena original match-3 engine, v0.3 */
(function(root){
'use strict';
const N=8,C=6,range=n=>Array.from({length:n},(_,i)=>i),inside=(x,y)=>x>=0&&x<N&&y>=0&&y<N,idx=(x,y)=>y*N+x,xy=i=>[i%N,Math.floor(i/N)],adj=(a,b)=>Math.abs(a%N-b%N)+Math.abs(Math.floor(a/N)-Math.floor(b/N))===1;
function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function jewel(color,special=''){return {color,special}}
function scan(b){const matches=[];for(let y=0;y<N;y++){for(let x=0;x<N;){let j=x+1,c=b[idx(x,y)]?.color;while(j<N&&c!=null&&c>=0&&b[idx(j,y)]?.color===c)j++;if(c!=null&&c>=0&&j-x>=3)matches.push({type:'h',cells:range(j-x).map(k=>idx(x+k,y))});x=j}}
for(let x=0;x<N;x++){for(let y=0;y<N;){let j=y+1,c=b[idx(x,y)]?.color;while(j<N&&c!=null&&c>=0&&b[idx(x,j)]?.color===c)j++;if(c!=null&&c>=0&&j-y>=3)matches.push({type:'v',cells:range(j-y).map(k=>idx(x,y+k))});y=j}}
for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){const a=[idx(x,y),idx(x+1,y),idx(x,y+1),idx(x+1,y+1)],c=b[a[0]]?.color;if(c!=null&&c>=0&&a.every(i=>b[i]?.color===c))matches.push({type:'square',cells:a})}return matches}
function groups(b){const g=[];for(const m of scan(b)){let set=new Set(m.cells),runs=[m];for(let i=g.length-1;i>=0;i--)if([...g[i].cells].some(c=>set.has(c))){for(const c of g[i].cells)set.add(c);runs.push(...g[i].runs);g.splice(i,1)}g.push({cells:set,runs})}return g}
function swap(b,a,c){[b[a],b[c]]=[b[c],b[a]]}
function movable(b,i,terrain=[]){return !!b[i]&&b[i].color>=-1&&!b[i].treasure&&terrain[i]?.kind!=='lock'&&terrain[i]?.kind!=='crate'&&terrain[i]?.kind!=='brick'}
function valid(b,a,c,terrain=[]){if(!adj(a,c)||!movable(b,a,terrain)||!movable(b,c,terrain))return false;if(b[a].special||b[c].special)return true;swap(b,a,c);const ok=scan(b).some(m=>m.cells.includes(a)||m.cells.includes(c));swap(b,a,c);return ok}
function hint(b,terrain=[]){for(let i=0;i<N*N;i++){if(movable(b,i,terrain)&&b[i]?.special)return [i];for(const j of [i%N<N-1?i+1:-1,i+N<N*N?i+N:-1])if(j>=0&&valid(b,i,j,terrain))return [i,j]}return null}
function fresh(random){for(let tries=0;tries<100;tries++){const b=[];for(let i=0;i<N*N;i++){const [x,y]=xy(i);let avail=range(C).filter(c=>!(x>=2&&b[i-1]?.color===c&&b[i-2]?.color===c)&&!(y>=2&&b[i-N]?.color===c&&b[i-2*N]?.color===c)&&!(x>=1&&y>=1&&b[i-1]?.color===c&&b[i-N]?.color===c&&b[i-N-1]?.color===c));b.push(jewel(avail[Math.floor(random()*avail.length)]))}if(hint(b))return b}throw Error('Board generation failed')}
function plan(b,preferred=[],forced=[],goalColors=[],terrain=[]){const clear=new Set(),spawn=new Map(),queue=[],triggered=new Set(),virtual=new Map();let combo='';const add=i=>{if(i>=0&&i<N*N&&b[i]&&!b[i].treasure&&!clear.has(i)){clear.add(i);if(b[i].special||virtual.has(i))queue.push(i)}};
for(const g of groups(b)){for(const i of g.cells)add(i);const h=g.runs.filter(r=>r.type==='h'),v=g.runs.filter(r=>r.type==='v');let type='',long=g.runs.find(r=>r.type!=='square'&&r.cells.length>=5);if(long)type='rainbow';else if(h.some(a=>v.some(c=>a.cells.some(i=>c.cells.includes(i)))))type='bomb';else{const four=g.runs.find(r=>r.type!=='square'&&r.cells.length>=4);if(four)type=four.type==='h'?'rocketH':'rocketV';else if(g.runs.some(r=>r.type==='square'))type='propeller'}if(type){const candidates=[...preferred,...g.cells].filter(i=>g.cells.has(i)&&b[i]&&!b[i].special&&terrain[i]?.kind!=='lock');const at=candidates[0];if(at!=null){spawn.set(at,jewel(type==='rainbow'?-1:b[at].color,type));clear.delete(at)}}}
const colorOverride=new Map();for(const f of forced){if(typeof f==='number')add(f);else{add(f.i);if(f.color>=0)colorOverride.set(f.i,f.color)}}
const line=(at,h,wide=0)=>{const[x,y]=xy(at);for(let d=-wide;d<=wide;d++)for(let k=0;k<N;k++){const xx=h?k:x+d,yy=h?y+d:k;if(inside(xx,yy))add(idx(xx,yy))}};
const area=(at,r)=>{const[x,y]=xy(at);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(inside(x+dx,y+dy))add(idx(x+dx,y+dy))};
const cross=at=>{const[x,y]=xy(at);for(const[dx,dy]of [[0,-1],[0,1],[-1,0],[1,0]])if(inside(x+dx,y+dy))add(idx(x+dx,y+dy))};
const targets=()=>range(N*N).filter(k=>b[k]&&!b[k].treasure&&!clear.has(k)).sort((a,c)=>Number(!!terrain[c])-Number(!!terrain[a])||Number(goalColors.includes(b[c].color))-Number(goalColors.includes(b[a].color))||Number(!!b[c].special)-Number(!!b[a].special)||a-c);
const colorChoice=()=>{const counts=range(C).map(c=>b.filter(q=>q?.color===c).length);return counts.indexOf(Math.max(...counts))};
const effect=(at,type,color)=>{if(type==='rocketH')line(at,true);else if(type==='rocketV')line(at,false);else if(type==='bomb')area(at,2);else if(type==='propeller'){cross(at);const t=targets()[0];if(t!=null)add(t)}else if(type==='rainbow'){const c=color>=0?color:colorChoice();for(let k=0;k<N*N;k++)if(b[k]?.color===c)add(k)}};
const pair=forced.map(f=>typeof f==='number'?f:f.i);
if(pair.length===2&&adj(pair[0],pair[1])&&pair.every(i=>b[i]?.special)){
 const [a,c]=pair,at=preferred[0]??c,types=pair.map(i=>b[i].special),isRocket=t=>t==='rocketH'||t==='rocketV';
 for(const i of pair){add(i);triggered.add(i)}
 if(types.every(t=>t==='rainbow')){combo='rainbowRainbow';for(let i=0;i<N*N;i++)add(i)}
 else if(types.includes('rainbow')){combo='rainbowSpecial';const p=pair.find(i=>b[i].special!=='rainbow'),type=b[p].special,col=b[p].color>=0?b[p].color:colorChoice();for(let i=0;i<N*N;i++)if(b[i]?.color===col){if(!b[i].special){virtual.set(i,isRocket(type)?((i%2)?'rocketH':'rocketV'):type);if(clear.has(i))queue.push(i)}add(i)}effect(p,type,col)}
 else if(types.every(isRocket)){combo='rocketRocket';line(at,true);line(at,false)}
 else if(types.every(t=>t==='bomb')){combo='bombBomb';area(at,3)}
 else if(types.includes('bomb')&&types.some(isRocket)){combo='rocketBomb';line(at,true,1);line(at,false,1)}
 else if(types.every(t=>t==='propeller')){combo='propellerPropeller';cross(at);for(let k=0;k<3;k++){const t=targets()[0];if(t==null)break;add(t);cross(t)}}
 else if(types.includes('propeller')){combo='propellerSpecial';cross(at);const t=targets()[0];if(t!=null){add(t);const type=types.find(t=>t!=='propeller');effect(t,type,b[t].color)}}
}
while(queue.length){const i=queue.shift();if(triggered.has(i))continue;const p=b[i],type=virtual.get(i)||p?.special;if(!type)continue;triggered.add(i);effect(i,type,colorOverride.get(i)??-1)}

for(const i of spawn.keys())if(clear.has(i))spawn.delete(i);return {clear:[...clear],spawn:[...spawn],triggered:[...triggered],combo}}
function collapse(b,random){const distances={};for(let x=0;x<N;x++){let w=N-1;for(let y=N-1;y>=0;y--)if(b[idx(x,y)]){const at=idx(x,w),from=idx(x,y);b[at]=b[from];if(w!==y)distances[at]=w-y;w--}for(let y=w;y>=0;y--){const i=idx(x,y);b[i]=jewel(Math.floor(random()*C));distances[i]=w+1}}return distances}
root.JewelEngine=Object.freeze({N,C,idx,xy,adj,rng,jewel,scan,groups,swap,movable,valid,hint,fresh,plan,collapse});
})(typeof window!=='undefined'?window:globalThis);
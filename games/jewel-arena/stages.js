/* JEWEL ARENA stage layouts and terrain, v0.3 */
(function(root){
'use strict';
const E=root.JewelEngine,N=E.N,S=N*N;
const kinds=Object.freeze({ice:{name:'얼음',icon:'❄'},crate:{name:'나무 상자',icon:'▦'},lock:{name:'잠금',icon:'🔒'},brick:{name:'벽돌',icon:'▤'},grass:{name:'잔디',icon:'♣'},treasure:{name:'보물',icon:'◆'}});
const solid=k=>k==='crate'||k==='brick';
const anchored=(terrain,i)=>solid(terrain[i]?.kind)||terrain[i]?.kind==='lock';
const rock=()=>({color:-2,special:'',solid:true});
const treasure=()=>({color:-3,special:'',treasure:true});
function neighbors(i){const[x,y]=E.xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>E.idx(a,b))}
const themes=['보석 정원','얼음 호수','나무 창고','잠긴 성문','벽돌 요새','잔디 정원','보물 동굴','복합 미궁'];
function stageInfo(n){n=Math.max(1,Math.min(30,Number(n)||1));const first=(n-1)%6,second=(first+2+Math.floor(n/6)%3)%6,total=12+Math.floor((n-1)/3)*3;
let layout={},theme=themes[0],goals=n===1?[{color:first,left:18}]:[{color:first,left:total},{color:second,left:total-3}],moves=Math.max(19,27-Math.floor((n-1)/5)),treasures=[];
const put=(kind,positions,hp=1)=>{for(const i of positions)if(i>=0&&i<S&&!layout[i])layout[i]={kind,hp};};
if(n>=4){const phase=Math.floor((n-4)/4),step=(n-4)%4,variant=step>=2;
moves=29+Math.min(8,phase+step);goals=[{color:first,left:12+Math.floor(n/5)*2}];
if(phase===0){theme=themes[1];put('ice',[18,21,26,29,34,37,42,45].slice(0,4+step),variant?2:1)}
else if(phase===1){theme=themes[2];put('crate',[18,21,34,37,42,45].slice(0,3+step),1);if(variant)put('ice',[19,28,35],1)}
else if(phase===2){theme=themes[3];put('lock',[18,20,29,35,42,44].slice(0,3+step));if(variant)put('crate',[25,38]);}
else if(phase===3){theme=themes[4];put('brick',[19,28,35,44].slice(0,2+step),2);put('crate',[25,38].slice(0,1+Number(variant)));if(variant)put('ice',[18,45],1);}
else if(phase===4){theme=themes[5];put('grass',[17,18,19,20,25,26,27,28,33,34,35,36].slice(0,6+step*2));if(variant)put('brick',[21,42],2);}
else if(phase===5){theme=themes[6];treasures=[10,13].slice(0,step===0?1:2);put('ice',[26,29,42,45].slice(0,2+step),1);if(variant)put('crate',[27,36]);}
else{theme=themes[7];put('ice',[18,45],2);put('crate',[25,38]);put('lock',[20,43]);put('brick',[28,35],2);put('grass',[49,50,53,54]);treasures=step>0?[10,13]:[11];moves=40;goals=[];}
for(const k of Object.keys(kinds)){const count=Object.values(layout).filter(o=>o.kind===k).length;if(count)goals.push({kind:k,left:count});}if(treasures.length)goals.push({kind:'treasure',left:treasures.length});}
return {n,theme,moves,goals,layout,treasures};}
function build(info,random){const terrain=Array.from({length:S},(_,i)=>info.layout[i]?{...info.layout[i]}:null);for(let tries=0;tries<100;tries++){const b=E.fresh(random);for(let i=0;i<S;i++)if(solid(terrain[i]?.kind))b[i]=rock();for(const i of info.treasures)b[i]=treasure();if(!E.scan(b).length&&E.hint(b,terrain))return{board:b,terrain};}throw Error('Stage generation failed')}
function damage(b,terrain,plan){const clear=new Set(plan.clear),spawns=plan.spawn.map(x=>x[0]),impacts=new Set([...plan.clear,...spawns]),hits=new Set(),removed={};for(const i of impacts){if(terrain[i])hits.add(i);if(b[i]&&!b[i].solid&&!b[i].treasure)for(const j of neighbors(i))if(solid(terrain[j]?.kind))hits.add(j);}
for(const i of hits){const t=terrain[i];if(!t)continue;t.hp--;if(t.hp<=0){removed[t.kind]=(removed[t.kind]||0)+1;terrain[i]=null;if(solid(t.kind))clear.add(i)}else if(solid(t.kind))clear.delete(i);}
for(const i of [...clear])if(b[i]?.treasure||solid(terrain[i]?.kind))clear.delete(i);
return{clear:[...clear],removed,hits:[...hits]};}
function fall(b,terrain,random){let collected=0;const distances={};
function segment(x,top,bottom){let w=bottom;for(let y=bottom;y>=top;y--){const from=E.idx(x,y),p=b[from];if(p){const at=E.idx(x,w);b[at]=p;if(w!==y)distances[at]=w-y;w--;}}for(let y=w;y>=top;y--){const at=E.idx(x,y);b[at]=E.jewel(Math.floor(random()*E.C));distances[at]=w-top+1;}}
for(let x=0;x<N;x++){let top=0;for(let y=0;y<=N;y++)if(y===N||anchored(terrain,E.idx(x,y))){if(y>top)segment(x,top,y-1);top=y+1;}
let count=0;while(b[E.idx(x,N-1)]?.treasure&&count<N){b[E.idx(x,N-1)]=null;collected++;count++;let start=N-1;while(start>0&&!anchored(terrain,E.idx(x,start-1)))start--;segment(x,start,N-1);}}
return{distances,collected};}
function shuffle(b,terrain,random){const fixed=b.map((p,i)=>anchored(terrain,i)||p?.treasure?p:null);for(let t=0;t<250;t++){const candidate=fixed.slice();for(let i=0;i<S;i++){if(candidate[i])continue;const[x,y]=E.xy(i),allowed=Array.from({length:E.C},(_,c)=>c).filter(c=>!(x>=2&&candidate[i-1]?.color===c&&candidate[i-2]?.color===c)&&!(y>=2&&candidate[i-N]?.color===c&&candidate[i-2*N]?.color===c)&&!(x>=1&&y>=1&&candidate[i-1]?.color===c&&candidate[i-N]?.color===c&&candidate[i-N-1]?.color===c));candidate[i]=E.jewel(allowed[Math.floor(random()*allowed.length)]);}
if(!E.scan(candidate).length&&E.hint(candidate,terrain)){for(let i=0;i<S;i++)b[i]=candidate[i];return true;}}return false;}
root.JewelStages=Object.freeze({kinds,stageInfo,build,damage,fall,shuffle,anchored});
})(typeof window!=='undefined'?window:globalThis);
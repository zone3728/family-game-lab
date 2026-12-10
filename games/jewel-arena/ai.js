/* Deterministic independent AI puzzle board */
(function(root){
'use strict';const E=root.JewelEngine;
const levels={aiEasy:{delay:2600,depth:1},aiNormal:{delay:1700,depth:8},aiHard:{delay:1050,depth:100}};
function candidates(b){const out=[];for(let i=0;i<64;i++){if(b[i]?.special)out.push([i]);for(const j of [i%8<7?i+1:-1,i+8<64?i+8:-1])if(j>=0&&E.valid(b,i,j))out.push([i,j]);}return out}
function planMove(b,m){const [a,c]=m,copy=b.map(p=>({...p}));let f=[];if(c==null)f=[a];else{E.swap(copy,a,c);if(copy[a].special)f.push({i:a,color:copy[c].color});if(copy[c].special)f.push({i:c,color:copy[a].color})}return{board:copy,plan:E.plan(copy,c==null?[a]:[c,a],f)}}
function value(p,step=1){return p.clear.length*10*step+p.spawn.length*50+p.triggered.length*60+(p.combo?150:0)}
function create(mode,seed){const random=E.rng(seed);return{mode,random,choose:E.rng(seed^0x91a7a2),board:E.fresh(random),score:0,moves:0,combo:0,delay:levels[mode].delay,next:0}}
function tick(ai){let list=candidates(ai.board);if(!list.length){ai.board=E.fresh(ai.random);list=candidates(ai.board)}const depth=levels[ai.mode].depth;for(let i=list.length-1;i>0;i--){const j=Math.floor(ai.choose()*(i+1));[list[i],list[j]]=[list[j],list[i]]}const chosen=list.slice(0,depth).map(m=>planMove(ai.board,m)).sort((a,b)=>(value(b.plan)+b.plan.spawn.length*90)-(value(a.plan)+a.plan.spawn.length*90))[0];if(!chosen)return;ai.board=chosen.board;let p=chosen.plan,step=0;while(p.clear.length||p.spawn.length){step++;ai.score+=value(p,step);p.clear.forEach(i=>ai.board[i]=null);p.spawn.forEach(([i,j])=>ai.board[i]=j);E.collapse(ai.board,ai.random);if(step>=100){ai.board=E.fresh(ai.random);break}p=E.plan(ai.board)}ai.moves++;ai.combo=Math.max(ai.combo,step);if(!E.hint(ai.board))ai.board=E.fresh(ai.random)}
root.JewelAI=Object.freeze({levels,create,tick});
})(window);
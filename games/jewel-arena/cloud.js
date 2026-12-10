/* Jewel Arena shared family cloud API */
(()=>{
'use strict';
async function rpc(name,args={}){const {url,key}=FamilyAuth.config,token=await FamilyAuth.token();const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args),cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(8000):undefined});const data=await res.json().catch(()=>null);if(!res.ok)throw Error(data?.message||'서버 연결 오류');return data}
window.JewelCloud=Object.freeze({rpc,submit:args=>rpc('jewel_submit',args),rank:(mode,stage,period)=>rpc('jewel_rank',{p_mode:mode,p_stage:stage,p_period:period}),progress:()=>rpc('jewel_progress')});
})();